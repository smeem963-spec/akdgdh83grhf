export function requireStoreAdmin(path,shell){
 const login=`<a href="/login.php?redirect=${encodeURIComponent(path)}">تسجيل الدخول</a>`;
 return async(req,res,next)=>{
  res.set('Cache-Control','private, no-store');
  res.set('X-Frame-Options','DENY');
  const token=(req.headers.cookie||'').split(';').map(part=>part.trim()).find(part=>part.startsWith('nf_jwt='))?.slice(7);
  if(!token)return res.status(401).type('html').send(shell(`<p>يرجى تسجيل الدخول بحساب الإدارة.</p>${login}`));
  try{
   const origin=process.env.DEPLOY_PRIME_URL||process.env.URL||'https://identical-store-copy.netlify.app';
   const response=await fetch(new URL('/.netlify/identity/user',origin),{headers:{Authorization:'Bearer '+decodeURIComponent(token)},signal:AbortSignal.timeout(10000)});
   if(!response.ok)return res.status(401).type('html').send(shell(`<p>انتهت جلسة الدخول.</p>${login}`));
   const user=await response.json();
   if(!/^[0-9a-f-]{36}$/i.test(user.id)||!Array.isArray(user.app_metadata?.roles)||!user.app_metadata.roles.includes('admin'))return res.status(403).type('html').send(shell('<p>هذه اللوحة مخصصة لحساب يحمل صلاحية admin في Netlify Identity.</p>'));
   req.storeAdmin=user.id;
   next();
  }catch{res.status(503).type('html').send(shell('<p>تعذر التحقق من صلاحيات الإدارة. حاول مجددًا.</p>'));}
 };
}
