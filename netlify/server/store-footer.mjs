// Shared footer presentation; copy participates in the existing reversible language runtime.
import { storeBrand } from './store-brand.mjs';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=(ar,en,tag='span',attrs='')=>`<${tag} data-copy-ar="${escape(ar)}" data-copy-en="${escape(en)}" ${attrs}>${escape(ar)}</${tag}>`;
const services=[
 ['authorized-protection','حماية الأجهزة','Device Protection'],
 ['applecare','أبل كير','AppleCare+'],
 ['extended-warranty','تمديد الضمان','Extended Warranty'],
 ['apple-service','مركز صيانة أبل','Apple Service Center']
];
const social=[['facebook','Facebook'],['instagram','Instagram'],['x','X'],['tiktok','TikTok'],['snapchat','Snapchat'],['whatsapp','WhatsApp','https://wa.me/966592006560']];
export { social as storeSocial };
export function renderStoreFooter($,path){
 const previous=$('footer.site-footer-modern');
 if(path==='/cart.php'){
  previous.remove();
  return;
 }
 // Standalone search has the same storefront chrome, but no imported footer.
 if(!previous.length&&!['/search','/search.php'].includes(path))return;
 const {ar:brandAr,en:brandEn}=storeBrand.names;
 const html=`<footer class="mayasra-footer">
 <div class="mf-top"><div class="mf-container">
   <div class="mf-backtop-wrap"><button type="button" class="mf-backtop" onclick="window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})">
    ${copy('العودة إلى أعلى الصفحة','Back to top')}<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M3.5 10.25L8 5.75l4.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
   </button></div>
 </div></div>
 <section class="mf-protection" aria-labelledby="mf-protection-title">
  <div class="mf-container">
   ${copy('الضمان والحماية','Warranty & Protection','h2','id="mf-protection-title"')}
   ${copy('حماية موثوقة لكل عملية شراء','Trusted protection for every purchase','p','class="mf-description"')}
   <div class="mf-services">${services.map(([asset,ar,en])=>`<div class="mf-service"><img src="/images/footer/${asset}.svg?v=20261121-footer-5" alt="" width="120" height="120" loading="lazy"><div class="mf-service-label">${copy(ar,en,'h3')}<p lang="en" dir="ltr">${escape(en)}</p></div></div>`).join('')}</div>
  </div>
 </section>
 <div class="mf-connect">
  <div class="mf-container">
   <section class="mf-social-section" aria-labelledby="mf-social-title">
    ${copy('تابعنا للبقاء على اطلاع','Follow us to stay up to date','h2','id="mf-social-title"')}
    <ul class="mf-social-list">${social.map(([asset,label,url])=>`<li>${url?`<a class="mf-social" href="${url}" target="_blank" rel="noopener noreferrer">`:'<span class="mf-social mf-social-pending">'}<img src="/images/footer/${asset}.svg?v=20261121-footer-5" alt="" width="24" height="24" loading="lazy">${copy(url?label:`${label} — رابط الحساب غير متوفر حاليًا`,url?label:`${label} — account link currently unavailable`,'span','class="mf-sr"')}${url?'</a>':'</span>'}</li>`).join('')}</ul>
   </section>
  </div>
 </div>
 <nav class="mf-links" aria-labelledby="mf-links-title">
   ${copy('روابط المتجر','Store links','h2','class="mf-sr" id="mf-links-title"')}
   <div class="mf-container">${[
    ['/trusted.php',`اكتشف ${brandAr}`,`Discover ${brandEn}`],
    ['/privacy-policy.php','سياسة الخصوصية','Privacy Policy'],
    ['/returns-policy.php','سياسة الاسترجاع','Returns Policy'],
    ['/payments.php','طرق الدفع','Payment Methods']
   ].map(([href,ar,en])=>`<a href="${href}">${copy(ar,en)}</a>`).join('')}</div>
 </nav>
 <div class="mf-legal"><div class="mf-container">
  <p>${copy(`جميع الحقوق محفوظة لمتجر ${brandAr} 2026. س.ت. 1010032264. أونلاين`,`All rights reserved to ${brandEn} 2026. CR 1010032264. Online`)}
  ${copy('برق للتسويق','Mayasra Marketing')}
  ${copy('الرقم الضريبي 300056289500003.','VAT number 300056289500003.','span','class="mf-tax-number"')}</p>
 </div></div>
 </footer>`;
 if(previous.length){previous.first().replaceWith(html);previous.slice(1).remove();}
 else $('body').append(html);
 if(path==='/trusted.php')$('h1,h2,h3').filter((_,e)=>$(e).text().trim()===`عن ${brandAr}`).first().attr('id','mf-about-store');
 $('head').append('<link rel="stylesheet" href="/store-footer.css?v=20261128-footer-tax-line">');
}
