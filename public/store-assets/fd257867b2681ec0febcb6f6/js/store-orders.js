(() => {
 const copy=(ar,en)=>document.documentElement.lang==='en'?en:ar;
 const invoice=document.querySelector('[data-orders-invoice]');
 const reorder=document.querySelector('[data-orders-reorder]');
 const notice=(message,type='notice')=>window.storeNotice.account(message,type);

 invoice?.addEventListener('click',async()=>{
  const unavailable=()=>notice(copy(invoice.dataset.unavailableAr,invoice.dataset.unavailableEn));
  if(!invoice.dataset.ordersInvoice)return unavailable();
  invoice.disabled=true;
  try{
   const response=await fetch(invoice.dataset.ordersInvoice,{headers:{Accept:'application/pdf'}});
   if(!response.ok||!response.headers.get('content-type')?.startsWith('application/pdf')){
    unavailable();
    return;
   }
   const url=URL.createObjectURL(await response.blob());
   const link=document.createElement('a');
   link.href=url;link.download='invoice.pdf';
   document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch{
   unavailable();
  }finally{
   invoice.disabled=false;
  }
 });

 reorder?.addEventListener('click',async()=>{
  reorder.disabled=true;
  let partial=false;
  try{
   await window.storeCartSuccess.run(async beforeCartSync=>{
    const response=await fetch(reorder.dataset.ordersReorder,{method:'POST',headers:{Accept:'application/json'},beforeCartSync});
    if(!response.ok)throw Object.assign(Error('reorder'),{status:response.status});
    const cart=await response.json();
    partial=cart.partial;
    return cart;
   },()=>reorder,{afterContinue:()=>{
    if(partial)notice(copy('تمت إضافة المنتجات المتاحة. لم تُضف بعض المنتجات أو الكميات.','Available items were added. Some items or quantities could not be added.'));
   }});
  }catch(error){
   if(error.status===409)notice(copy('لا توجد منتجات يمكن إضافتها إلى السلة حالياً','No items can be added to your cart right now'));
   else notice(copy('تعذرت إعادة الطلب حالياً','Could not reorder right now'),'error');
  }finally{
   reorder.disabled=false;
  }
 });
})();
