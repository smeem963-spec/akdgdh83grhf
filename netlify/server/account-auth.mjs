import { eq } from 'drizzle-orm';
import { setTimeout as delay } from 'node:timers/promises';
import { db } from '../../db/index.mjs';
import { accountContacts } from '../../db/schema.ts';
import { signupPasswordValid } from '../signup-password.mjs';
import { beginRegistrationDemo, demoEmail, demoPhone, registrationDemoEnabled, registrationDemoId, updateRegistrationDemo } from './registration-demo.mjs';

export const emailAddress=value=>typeof value==='string'&&value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value.trim())?value.trim().toLowerCase():'';
export const mobileNumber=value=>{
 if(typeof value!=='string'||value.length>32)return '';
 const mobile=value.trim().replace(/[٠-٩۰-۹]/g,digit=>String(digit.codePointAt(0)%16)).replace(/[\s-]/g,'');
 const match=/^(?:\+966|00966|966|0)?(5[0-9]{8})$/.exec(mobile);
 return match?`+966${match[1]}`:'';
};
const verificationPaths=['/api/auth/register/verify','/api/auth/register/resend'];
const passwordPaths=['/api/auth/password','/api/auth/password/phone'];
const authPaths=['/api/auth/register',...verificationPaths,...passwordPaths,'/api/auth/recovery','/api/auth/recovery/reset','/api/auth/otp/request','/api/auth/otp/verify'];
const result=(res,status,reason)=>res.status(status).json({reason});
const missing=value=>typeof value!=='string'||!value.trim();
const jsonOptions=body=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
export const resetPasswordValid=value=>value.length>=8&&value.length<=1024&&/[A-Z]/.test(value)&&/[a-z]/.test(value)&&/[0-9]/.test(value)&&/[^\p{L}\p{N}\s]/u.test(value);
const validTokens=tokens=>typeof tokens?.access_token==='string'&&!!tokens.access_token&&typeof tokens.refresh_token==='string'&&!!tokens.refresh_token;
const setIdentityCookies=(res,tokens)=>{
 const options={secure:true,sameSite:'lax',path:'/'};
 res.cookie('nf_jwt',tokens.access_token,options);
 res.cookie('nf_refresh',tokens.refresh_token,options);
};

export async function identityRequest(path,options){
 const endpoint=new URL('/.netlify/identity/'+path,process.env.URL||'https://identical-store-copy.netlify.app');
 endpoint.protocol='https:';
 return fetch(endpoint,{signal:AbortSignal.timeout(8000),...options,redirect:'error'});
}

export function registerAccountAuth(app,createStoreSession){
 app.post(authPaths,(req,res,next)=>{
  if(!authPaths.includes(req.path))return res.sendStatus(404);
  if(!req.is('application/json'))return res.sendStatus(415);
  if(!req.get('origin'))return res.sendStatus(403);
  next();
 });
 app.post('/api/auth/register',async(req,res)=>{
  const {email:inputEmail,phone:inputPhone,password,confirmation,first_name,last_name}=req.body||{};
  const email=emailAddress(inputEmail),phone=mobileNumber(inputPhone);
  const names=[first_name,last_name].map(name=>typeof name==='string'?name.trim():'');
  const invalid=reason=>res.status(422).json({reason});
  if(names.some(name=>!name||name.length>80))return invalid('invalid-name');
  if([inputEmail,inputPhone].some(missing)||[password,confirmation].some(value=>typeof value!=='string'||value===''))return invalid('registration-required');
  if(!email)return invalid('invalid-email');
  if(!phone)return invalid('invalid-phone');
  if(confirmation!==password)return invalid('password-mismatch');
  if(!signupPasswordValid(password))return invalid('password-rules');
  if(!registrationDemoEnabled)return result(res,503,'delivery-unavailable');
  if(email!==demoEmail||phone!==demoPhone)return res.status(422).json({reason:'fixture-only'});
  if(req.accountUser)return res.status(409).json({reason:'sign-out-first'});
  const id=registrationDemoId(req);
  if(!id)return res.status(403).json({reason:'preview-cookie-needed'});
  return res.status(201).json(await beginRegistrationDemo(id));
 });
 app.post(verificationPaths,async(req,res)=>{
  if(!registrationDemoEnabled)return res.sendStatus(404);
  if(!req.get('origin')||req.accountUser)return res.sendStatus(403);
  const id=registrationDemoId(req);
  if(!id)return res.status(410).json({reason:'restart'});
  const action=req.path.endsWith('/resend')?'resend':'verify';
  const code=req.body?.code;
  if(action==='verify'&&(typeof code!=='string'||!/^\d{4}$/.test(code)))return result(res,422,'code-incomplete');
  const {status,body}=await updateRegistrationDemo(id,action,code);
  return res.status(status).json(body);
 });

 app.post(passwordPaths,async(req,res)=>{
  const {identifier,password}=req.body||{};
  if(missing(identifier))return result(res,422,'identifier-required');
  if(typeof password!=='string'||!password)return result(res,422,'password-required');
  const isEmail=req.path!==passwordPaths[1]&&identifier.includes('@');
  const phone=isEmail?'':mobileNumber(identifier);
  const email=isEmail?emailAddress(identifier):'';
  if(!phone&&!email)return result(res,422,isEmail?'invalid-email':'invalid-phone');
  if(password.length>1024)return result(res,401,'invalid-credentials');
  const started=Date.now();
  const deny=async internalReason=>{
   await delay(Math.max(0,(phone?2250:500)-(Date.now()-started)));
   return result(res,401,internalReason==='verified-unconfirmed'?'email-unconfirmed':'invalid-credentials');
  };
  const [account]=phone?await db.select().from(accountContacts).where(eq(accountContacts.phone,phone)):[];
  if(phone&&!account?.userId)return deny('unregistered-phone');
  const response=await identityRequest('token',{
   method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
   body:new URLSearchParams({grant_type:'password',username:account?.email??email,password}),signal:AbortSignal.timeout(phone?2000:8000)
  }).catch(()=>null);
  if(!response)return phone?deny('identity-unavailable'):result(res,503,'sign-in-failed');
  if(!response.ok){
   if(!phone&&response.status>=500)return result(res,503,'sign-in-failed');
   const error=await response.json().catch(()=>null);
   const unconfirmed=error?.error_code==='email_not_confirmed'||error?.error_description==='Email not confirmed';
   const rejection=unconfirmed?'unconfirmed':error?.error_code==='user_not_found'?'unregistered-email':error?.error_code==='invalid_password'?'wrong-password':'invalid-or-unknown';
   return deny(rejection);
  }
  const tokens=await response.json();
  if(!validTokens(tokens))return result(res,503,'sign-in-failed');
  const verified=await identityRequest('user',{headers:{Authorization:`Bearer ${tokens.access_token}`}});
  if(!verified.ok)return result(res,503,'sign-in-failed');
  const user=await verified.json();
  if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(user.id||'')||(account&&user.id!==account.userId)||emailAddress(user.email)!==(account?.email??email))return deny('identity-mismatch');
  if(!(user.email_confirmed_at||user.confirmed_at))return deny('verified-unconfirmed');
  await createStoreSession(req,res,user);
  setIdentityCookies(res,tokens);
  return res.json({success:true});
 });

 app.post('/api/auth/recovery',async(req,res)=>{
  if(missing(req.body?.email))return result(res,422,'email-required');
  const email=emailAddress(req.body.email);
  if(!email)return result(res,422,'invalid-email');
  try{
   const settings=await identityRequest('settings');
   if(!settings.ok||(await settings.json()).external?.email!==true)return result(res,503,'recovery-unavailable');
  }catch{return result(res,503,'recovery-unavailable');}
  const started=Date.now();
  const upstream=await identityRequest('recover',{...jsonOptions({email}),signal:AbortSignal.timeout(4250)}).catch(()=>null);
  await upstream?.body?.cancel().catch(()=>{});
  await delay(Math.max(0,4500-(Date.now()-started)));
  return result(res,202,'recovery-neutral');
 });

 app.post('/api/auth/recovery/reset',async(req,res)=>{
  const {token,password,confirmation}=req.body||{};
  if(missing(token)||token.length>512)return result(res,422,'reset-invalid');
  if(typeof password!=='string'||!password)return result(res,422,'new-password-required');
  if(password!==confirmation)return result(res,422,'password-mismatch');
  if(!resetPasswordValid(password))return result(res,422,'password-rules');
  const verified=await identityRequest('verify',jsonOptions({type:'recovery',token}));
  if(!verified.ok){
   if(verified.status===429)return result(res,429,'rate-limited');
   if([400,401,403,404,422].includes(verified.status)){
    const error=await verified.json().catch(()=>null);
    const expired=['recovery_token_expired','token_expired'].includes(error?.error_code)||/^(?:recovery )?token (?:has )?expired\.?$/i.test(error?.msg??error?.message??'');
    return result(res,422,expired?'reset-expired':'reset-invalid');
   }
   return result(res,503,'password-save-failed');
  }
  const tokens=await verified.json();
  if(!validTokens(tokens))return result(res,503,'password-save-failed');
  const updated=await identityRequest('user',{
   ...jsonOptions({password}),method:'PUT',headers:{'Content-Type':'application/json',Authorization:`Bearer ${tokens.access_token}`}
  });
  if(!updated.ok){
   if(updated.status===429)return result(res,429,'rate-limited');
   const error=await updated.json().catch(()=>null);
   return result(res,updated.status<500?422:503,error?.error_code==='weak_password'?'password-rules':'password-save-failed');
  }
  setIdentityCookies(res,tokens);
  return result(res,200,'password-saved');
 });

 app.post(['/api/auth/otp/request','/api/auth/otp/verify'],(req,res)=>{
  if(missing(req.body?.email))return result(res,422,'email-required');
  if(!emailAddress(req.body.email))return result(res,422,'invalid-email');
  return result(res,503,'verification-unavailable');
 });
}
