import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { db } from '../../db/index.mjs';
import { accountContacts, accountProfiles, accountSessions, walletEntries } from '../../db/schema.ts';
import { emailAddress, identityRequest, mobileNumber } from './account-auth.mjs';
import { signupPasswordValid } from '../signup-password.mjs';

export const profilePaths=['profile.php','edit-profile.php','change-password.php','account-balance.php','reviews.php'];

export async function syncAccountContact(user){
 const email=emailAddress(user.email);
 if(!email)return;
 try{
  await db.update(accountContacts).set({email}).where(and(eq(accountContacts.userId,user.id),ne(accountContacts.email,email)));
 }catch(error){
  if(error.code!=='23505'&&error.cause?.code!=='23505')throw error;
 }
}

async function verifiedIdentity(req,token){
 if(!token)return null;
 const response=await identityRequest('user',{signal:AbortSignal.timeout(4000),headers:{Authorization:`Bearer ${token}`}});
 if(!response.ok){await response.body?.cancel();return null;}
 const user=await response.json();
 return user.id===req.accountUser.id&&(user.email_confirmed_at||user.confirmed_at)&&emailAddress(user.email)?user:null;
}

export async function readAccountProfile(req,token){
 const {id,name}=req.accountUser;
 const [[profile],[contact],user]=await Promise.all([
  db.select().from(accountProfiles).where(eq(accountProfiles.userId,id)),
  db.select().from(accountContacts).where(eq(accountContacts.userId,id)),
  verifiedIdentity(req,token).catch(()=>null),
 ]);
 const metadata=user?.user_metadata;
 const fullName=typeof metadata?.full_name==='string'?metadata.full_name.trim():name.includes('@')?'':name;
 const [first='',...rest]=fullName.split(/\s+/);
 const firstName=profile?.firstName??(typeof metadata?.first_name==='string'?metadata.first_name:first);
 const lastName=profile?.lastName??(typeof metadata?.last_name==='string'?metadata.last_name:rest.join(' '));
 return {firstName,lastName,name:[firstName,lastName].filter(Boolean).join(' '),email:user?.email??contact?.email??'',phone:contact?.phone??'',canEdit:Boolean(user)};
}

export async function readWallet(userId){
 const entries=await db.select({
  kind:walletEntries.kind,amount:walletEntries.amount,createdAt:walletEntries.createdAt,
  balance:sql`sum(case when ${walletEntries.kind} = 'topup' then ${walletEntries.amount} else -${walletEntries.amount} end) over ()`.mapWith(Number),
 }).from(walletEntries).where(eq(walletEntries.userId,userId)).orderBy(desc(walletEntries.createdAt),desc(walletEntries.id)).limit(50);
 return {balance:entries[0]?.balance??0,entries};
}

const result=(res,status,reason)=>res.status(status).json({reason});
const cleanName=value=>typeof value==='string'&&value.length<=80&&/^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(value.trim())?value.trim().replace(/ +/g,' '):'';

async function passwordProof(req,res,user,password){
 if(typeof password!=='string'||!password||password.length>1024){result(res,422,'current-password');return '';}
 const response=await identityRequest('token',{
  method:'POST',signal:AbortSignal.timeout(4000),headers:{'Content-Type':'application/x-www-form-urlencoded'},
  body:new URLSearchParams({grant_type:'password',username:user.email,password}),
 });
 const proof=await response.json().catch(()=>null);
 if(response.status===429){result(res,429,'rate-limited');return '';}
 if(response.status>=500){result(res,503,'identity-unavailable');return '';}
 if(!response.ok||typeof proof?.access_token!=='string'){
  result(res,403,'current-password');return '';
 }
 const verified=await verifiedIdentity(req,proof.access_token);
 if(!verified||emailAddress(verified.email)!==emailAddress(user.email)){result(res,403,'current-password');return '';}
 return proof.access_token;
}

async function updateIdentity(token,body){
 return identityRequest('user',{
  method:'PUT',signal:AbortSignal.timeout(5500),headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(body),
 });
}

export function registerAccountProfile(app,identityAccessToken){
 const paths=['/api/auth/profile','/api/auth/change-password','/api/account/wallet/top-up'];
 app.post(paths,(req,res,next)=>{
  if(!paths.includes(req.path))return res.sendStatus(404);
  if(!req.get('origin')||req.get('sec-fetch-site')==='cross-site')return result(res,403,'request-failed');
  if(!req.accountUser)return result(res,401,'session-expired');
  if(!req.is('application/json'))return result(res,415,'request-failed');
  next();
 });

 app.post('/api/auth/profile',async(req,res)=>{
  const {first_name,last_name,email:inputEmail,phone:inputPhone,current_password}=req.body||{};
  const firstName=cleanName(first_name),lastName=cleanName(last_name),email=emailAddress(inputEmail);
  if(!firstName||!lastName)return result(res,422,'invalid-name');
  if(!email)return result(res,422,'invalid-email');
  const user=await verifiedIdentity(req,identityAccessToken(req));
  if(!user)return result(res,401,'session-expired');
  const [contact]=await db.select().from(accountContacts).where(eq(accountContacts.userId,user.id));
  if(inputPhone!=null&&inputPhone!==''){
   const phone=mobileNumber(inputPhone);
   if(!phone)return result(res,422,'invalid-phone');
   if(phone!==contact?.phone)return result(res,503,'phone-verification-unavailable');
  }
  const emailChanged=email!==emailAddress(user.email);
  if(emailChanged){
   const token=await passwordProof(req,res,user,current_password);
   if(!token)return;
   const [conflict]=await db.select({userId:accountContacts.userId}).from(accountContacts).where(eq(accountContacts.email,email));
   if(conflict&&conflict.userId!==user.id)return result(res,409,'email-in-use');
   const response=await updateIdentity(token,{email});
   if(!response.ok){
    const error=await response.json().catch(()=>null);
    if(response.status===429)return result(res,429,'rate-limited');
    if(response.status===422&&/already registered|duplicate/i.test(error?.msg??error?.message??''))return result(res,409,'email-in-use');
    return result(res,503,'email-change-unavailable');
   }
   const pending=await response.json();
   if(pending.id!==user.id||emailAddress(pending.email)!==emailAddress(user.email))return result(res,503,'email-change-unavailable');
  }
  await db.transaction(async tx=>{
   await tx.insert(accountProfiles).values({userId:user.id,firstName,lastName}).onConflictDoUpdate({target:accountProfiles.userId,set:{firstName,lastName}});
   await tx.update(accountSessions).set({name:`${firstName} ${lastName}`}).where(eq(accountSessions.userId,user.id));
  });
  return res.status(emailChanged?202:200).json({reason:emailChanged?'email-change-pending':'profile-saved',firstName});
 });

 app.post('/api/auth/change-password',async(req,res)=>{
  const {current_password,password,confirmation}=req.body||{};
  if(!signupPasswordValid(password))return result(res,422,'password-rules');
  if(password!==confirmation)return result(res,422,'password-mismatch');
  if(password===current_password)return result(res,422,'password-unchanged');
  const user=await verifiedIdentity(req,identityAccessToken(req));
  if(!user)return result(res,401,'session-expired');
  const token=await passwordProof(req,res,user,current_password);
  if(!token)return;
  const response=await updateIdentity(token,{password});
  await response.body?.cancel();
  if(!response.ok)return result(res,response.status===429?429:503,response.status===429?'rate-limited':'password-save-failed');
  return result(res,200,'password-saved');
 });

 app.post('/api/account/wallet/top-up',(req,res)=>{
  const amount=req.body?.amount;
  if(typeof amount!=='string'||!/^\d{1,7}(?:\.\d{1,2})?$/.test(amount)||Number(amount)<=0)return result(res,422,'invalid-amount');
  return result(res,503,'wallet-unavailable');
 });
}
