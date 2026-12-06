(() => {
 const form=document.querySelector('.account-support-form');
 if(!form)return;
 const button=form.querySelector('button');
 const status=form.querySelector('.account-support-status');

 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(button.disabled)return;
  const fields=new URLSearchParams(new FormData(form));
  if(!fields.get('message').trim()){
   window.storeNotice.show('noteRequired','error');
   return;
  }
  if(!fields.get('name').trim()||fields.get('message').trim().length<5){
   window.storeNotice.show('required','error');
   return;
  }

  button.disabled=true;
  try{
   const invalid=await window.storeProgress.request(form.action,{method:'POST',headers:{Accept:'application/json'},body:fields},async response=>{
    if(response.status===400)return true;
    if(!response.ok||(await response.json()).success!==true)throw new Error();
    return false;
   });
   if(invalid){
    window.storeNotice.show('required','error');
    return;
   }
   form.reset();
   window.storeNotice.show('feedbackSaved');
  }catch(error){
   window.storeNotice.error('feedbackFailed',error);
  }finally{
   status.textContent='';button.disabled=false;
  }
 });
 button.disabled=false;
})();
