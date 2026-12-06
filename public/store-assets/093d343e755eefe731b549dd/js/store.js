window.storePage.register(scope => {
(() => {
 function request(url,body){return window.storeProgress.request(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},async r=>{const d=await r.json();if(!r.ok||d.success!==true)throw Object.assign(Error('order'),{reason:d.reason});return d});}
 scope.listenDocument('DOMContentLoaded',()=>{
  const form=document.getElementById('checkoutForm');
  if(form)form.addEventListener('submit',async e=>{
   e.preventDefault();e.stopImmediatePropagation();if(!form.reportValidity())return;
   const btn=form.querySelector('[type="submit"]');if(btn.disabled)return;
   const body=Object.fromEntries(new FormData(form));btn.disabled=true;
   try{const d=await request('/place_order.php',body);location.assign(d.url)}catch(error){window.storeNotice.orderError(error);btn.disabled=false;}
  },true);
  let navigationIntent=0;
  scope.listenDocument('click',async e=>{
   const intent=++navigationIntent;
   const a=e.target.closest('a');if(e.defaultPrevented||e.button!==0||e.shiftKey||e.altKey||a?.hasAttribute('download'))return;if(!a||!(window.storeStorage?.hasPending()||window.storeCart?.hasPending())||e.ctrlKey||e.metaKey||a.target==='_blank')return;
   const raw=a.getAttribute('href')||'';if(!raw||raw.startsWith('#'))return;
   const url=new URL(raw,document.baseURI);if(url.origin!==location.origin)return;
   e.preventDefault();e.stopImmediatePropagation();await Promise.all([window.storeStorage.flush(),window.storeCart?.flush()]);if(scope.active&&intent===navigationIntent)scope.navigate(url.href);
  },true);
 });
})();

});
