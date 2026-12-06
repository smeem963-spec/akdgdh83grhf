import { randomUUID } from 'node:crypto';
import { and, eq, gt } from 'drizzle-orm';
import { isDeployPreview } from '../../content/presentation-release.mjs';
import { db } from '../../db/index.mjs';
import { registrationDemos } from '../../db/schema.ts';

export { isDeployPreview as registrationDemoEnabled };
export const demoEmail='test@example.com';
export const demoPhone='+966500000000';
const fixtureCodes=['2468','5831','7194'];
const maxAttempts=5;
const resendDelay=60_000;
const codeLifetime=5*60_000;
const challengeLifetime=15*60_000;
const sessionLifetime=60*60_000;
const cookieName='__Host-store_registration_demo';
const cookieOptions={httpOnly:true,secure:true,sameSite:'none',partitioned:true,path:'/'};
const cookiePattern=/(?:^|;\s*)__Host-store_registration_demo=([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(?=;|$)/;
const demoRow=id=>eq(registrationDemos.visitorId,id);
const activeSession=id=>and(demoRow(id),gt(registrationDemos.sessionExpiresAt,new Date()));
const verified={verified:true};

export function registrationDemoId(req){
 if(!isDeployPreview||req.accountUser)return undefined;
 return req.get('cookie')?.match(cookiePattern)?.[1];
}

export function prepareRegistrationDemo(req,res){
 if(isDeployPreview&&!req.accountUser&&!registrationDemoId(req))res.cookie(cookieName,randomUUID(),cookieOptions);
}

function pending(row,now){
 return {
  retryAfter:Math.max(0,Math.ceil((+row.issuedAt+resendDelay-now)/1000)),
  canResend:row.resends<fixtureCodes.length-1,
  locked:row.attempts>=maxAttempts,
  ...(row.resends>0?{fixtureCode:fixtureCodes[row.resends]}:{})
 };
}

function running(row,now){
 return row.sessionExpiresAt?+row.sessionExpiresAt>now:+row.startedAt+challengeLifetime>now;
}

export async function beginRegistrationDemo(id){
 return db.transaction(async tx=>{
  const startedAt=new Date();
  const initial={startedAt,issuedAt:startedAt,attempts:0,resends:0,sessionExpiresAt:null};
  await tx.insert(registrationDemos).values({visitorId:id,...initial}).onConflictDoNothing();
  const [row]=await tx.select().from(registrationDemos).where(demoRow(id)).for('update');
  const now=Date.now();
  if(running(row,now))return row.sessionExpiresAt?verified:pending(row,now);
  await tx.update(registrationDemos).set(initial).where(demoRow(id));
  return pending(initial,now);
 });
}

export async function updateRegistrationDemo(id,action,code){
 return db.transaction(async tx=>{
  const [row]=await tx.select().from(registrationDemos).where(demoRow(id)).for('update');
  const now=Date.now();
  const result=(status,reason)=>({status,body:{reason,...(row?pending(row,now):{})}});
  if(!row||!running(row,now))return {status:410,body:{reason:'restart'}};
  if(row.sessionExpiresAt)return {status:409,body:{reason:'completed'}};
  if(row.attempts>=maxAttempts)return result(429,'locked');
  if(action==='resend'){
   if(row.resends>=fixtureCodes.length-1)return result(429,'resend-limit');
   if(+row.issuedAt+resendDelay>now)return result(429,'cooldown');
   const update={issuedAt:new Date(now),resends:row.resends+1};
   await tx.update(registrationDemos).set(update).where(demoRow(id));
   return {status:200,body:pending({...row,...update},now)};
  }
  if(Math.min(+row.issuedAt+codeLifetime,+row.startedAt+challengeLifetime)<=now)return result(410,'expired');
  if(code!==fixtureCodes[row.resends]){
   row.attempts+=1;
   await tx.update(registrationDemos).set({attempts:row.attempts}).where(demoRow(id));
   return row.attempts>=maxAttempts?result(429,'locked'):result(422,'invalid');
  }
  await tx.update(registrationDemos).set({sessionExpiresAt:new Date(now+sessionLifetime)}).where(demoRow(id));
  return {status:200,body:verified};
 });
}

export async function hasRegistrationDemoSession(req){
 const id=registrationDemoId(req);
 if(!id)return false;
 const [row]=await db.select({visitorId:registrationDemos.visitorId}).from(registrationDemos).where(activeSession(id));
 return Boolean(row);
}

export async function signOutRegistrationDemo(req,res){
 const id=registrationDemoId(req);
 if(!id||!req.get('origin'))return res.sendStatus(404);
 await db.delete(registrationDemos).where(activeSession(id));
 res.clearCookie(cookieName,cookieOptions);
 if(req.get('accept')?.includes('application/json'))return res.json({success:true});
 return res.redirect(303,`/account.php?lang=${req.storeLanguage}`);
}
