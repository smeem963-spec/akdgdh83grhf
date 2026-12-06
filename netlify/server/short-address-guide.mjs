const splLogin='https://accounts.splonline.com.sa/ar/';
const splAddress='https://splonline.com.sa/ar/national-address-1/';
const tawakkalna='https://ta.sdaia.gov.sa/index';
const splMaps='https://maps.splonline.com.sa/';

const shapes={
 pin:'<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
 grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
 home:'<path d="m3 11 9-7 9 7M5 10v10h14V10m-9 10v-5h4v5"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
 box:'<path d="M4 7l8-4 8 4v10l-8 4-8-4zm0 0 8 4 8-4m-8 4v10"/>',
 card:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h4m-4 4h7"/>'
};
const pictogram=name=>`<svg class="address-guide-icon" viewBox="0 0 24 24" aria-hidden="true">${shapes[name]}</svg>`;

export function renderShortAddressGuide(copy,close){
 const link=(url,ar,en)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${copy(ar,en)}</a>`;
 const figure=(modifier,ar,en,body)=>`<figure class="address-guide-figure ${modifier}"><div aria-hidden="true">${body}</div><figcaption class="address-dialog-sr">${copy(ar,en)}</figcaption></figure>`;
 const item=(name,ar,en,emphasis=false)=>`<span class="address-guide-item${emphasis?' address-guide-emphasis':''}">${pictogram(name)}${copy(ar,en)}</span>`;
 const row=(ar,en,code)=>`<span class="address-guide-demo-row">${copy(ar,en)}<bdi>${code}</bdi></span>`;
 const card=()=>`<div class="address-guide-demo-card"><div class="address-guide-demo-title">${pictogram('card')}${copy('بطاقة العنوان الوطني','National Address card')}</div><div class="address-guide-code-row">${copy('العنوان المختصر','Short address')}<bdi>DEMO0000</bdi></div>${row('رقم المبنى','Building number','0000')}${row('الرمز البريدي','Postal code','00000')}${row('الرقم الإضافي','Additional number','0000')}</div>`;
 const map=(mode)=>`<div class="address-guide-map"><svg viewBox="${mode==='search'?'0 0 320 124':'54 42 200 77.5'}" aria-hidden="true">
   <rect width="320" height="124" fill="#f0efdf"/><path d="M0 78 58 42l37 24-47 58H0zm229-78h91v42l-54 14z" fill="#e2e9d1"/>
   <g fill="#e5ddcb" stroke="#faf9ef" stroke-width="2"><path d="M5 7h43v29H5zm49 0h49v29H54zm57 0h35v29h-35zm42 0h40v29h-40zm47 0h32v29h-32zM8 43h35v22H8zm44 0h50v22H52zm58 0h36v22h-36zm44 0h39v22h-39zm47 0h32v22h-32zM71 78h32v40H71zm40 0h35v40h-35zm43 0h39v40h-39zm47 0h32v40h-32zm40 0h28v40h-28zm37 0h36v40h-36z"/></g>
   <path d="M0 72h320M150 0v124m87-124v124" fill="none" stroke="#fff" stroke-width="6"/>
   ${mode==='search'?'':`<rect x="157" y="83" width="34" height="31" rx="2" fill="#b2dce5" stroke="#507f9d" stroke-width="1.5"/>${mode==='detail'?'<path d="M184 90c0 7-10 15-10 15s-10-8-10-15a10 10 0 0 1 20 0Z" fill="#cf2531" stroke="#fff" stroke-width="1.5"/><circle cx="174" cy="90" r="3" fill="#fff"/>':''}`}
  </svg><span class="address-guide-map-zoom">+<span>−</span></span>${mode==='detail'?`<span class="address-guide-map-details">${copy('العنوان المختصر','Short address')} <bdi>DEMO0000</bdi></span>`:''}</div>`;
 const mapScreen=(mode)=>`<div class="address-guide-demo-title">${pictogram('pin')}${copy('خرائط العنوان الوطني','National Address Maps')}</div>${item('search','ابحث عن المدينة أو الحي','Search for a city or district',mode==='search')}${map(mode)}`;
 const method=(number,ar,en,description,steps)=>`<section class="address-guide-method"><p class="address-guide-method-number">${copy(`الطريقة ${number[0]}`,`Method ${number[1]}`)}</p><h3>${copy(ar,en)}</h3><p>${description}</p><ol>${steps.map(([text,image])=>`<li><p>${text}</p>${image}</li>`).join('')}</ol></section>`;

 return `<dialog class="address-dialog address-guide" id="short-address-guide" aria-labelledby="short-address-guide-title">
  <header class="address-guide-header"><div class="address-guide-handle" aria-hidden="true"></div><div class="address-dialog-header"><h2 id="short-address-guide-title" tabindex="-1">${copy('دليل العنوان الوطني المختصر','Short National Address guide')}</h2>${close}</div></header>
  <div class="address-guide-scroll" tabindex="0" role="region" aria-labelledby="short-address-guide-title">
   ${method(['الأولى',1],'البريد السعودي (سبل) أونلاين','Saudi Post (SPL) Online',copy('الطريقة المباشرة لمعرفة تفاصيل عنوانك الوطني الكامل.','Find the full details of your registered National Address.'),[
    [`${copy('من صفحة سبل للأفراد، اختر تسجيل الدخول بالنفاذ الوطني الموحد (نفاذ).','On the SPL individuals sign-in page, choose Unified National Access (Nafath).')} ${link(splLogin,'تسجيل الدخول الرسمي','Official sign-in')}`,figure('address-guide-spl','صفحة دخول سبل مع تمييز خيار نفاذ','SPL sign-in with Nafath highlighted',`<div class="address-guide-demo-title"><bdi>SPL</bdi>${copy('تسجيل الدخول للأفراد','Individuals sign-in')}</div>${item('lock','الدخول عبر النفاذ الوطني الموحد','Sign in with Nafath',true)}`)],
    [copy('في تطبيق سبل، افتح «القائمة» ثم اختر «العنوان الوطني».','In the SPL app, open the menu and select National Address.'),figure('address-guide-spl','قائمة تطبيق سبل مع تمييز العنوان الوطني','SPL app menu with National Address highlighted',`<div class="address-guide-demo-title"><bdi>SPL</bdi>${copy('القائمة','Menu')}</div>${item('pin','العنوان الوطني','National Address',true)}${item('box','تتبّع الشحنات','Track shipments')}`)],
    [copy('افتح بطاقة عنوانك المسجّل. يظهر الرمز بجانب «العنوان المختصر».','Open your registered address card. Look for the Short Address label.'),figure('address-guide-spl','بطاقة سبل توضح مكان الرمز المختصر','SPL card showing the short code',card())]
   ])}
   ${method(['الثانية',2],'تطبيق توكلنا خدمات','Tawakkalna Services app',copy('طريقة سهلة للوصول إلى الوثائق الرسمية.','Access your official records in the app.'),[
    [`${copy('افتح تطبيق توكلنا على هاتفك.','Open Tawakkalna on your phone.')} ${link(tawakkalna,'الموقع الرسمي لتوكلنا','Official Tawakkalna website')}`,figure('address-guide-tw','مثال الشاشة الرئيسية لتوكلنا','Illustrative Tawakkalna home screen',`<div class="address-guide-demo-title">${pictogram('grid')}${copy('توكلنا','Tawakkalna')}</div><div class="address-guide-demo-banner">${copy('أهلاً بك','Welcome')}</div><div class="address-guide-demo-nav">${item('home','الرئيسية','Home')}${item('grid','الخدمات','Services',true)}${item('person','حسابي','My account')}</div>`)],
    [copy('انتقل إلى «الخدمات» وابحث عن «العنوان الوطني». يمكنك أيضاً فتح «العنوان الوطني» من صفحة «معلوماتي».','Open Services and search for National Address. You can also open National Address from My Information.'),figure('address-guide-tw','بحث الخدمات في توكلنا عن العنوان الوطني','Finding National Address in Tawakkalna Services',`<div class="address-guide-demo-title">${pictogram('grid')}${copy('الخدمات','Services')}</div>${item('search','ابحث في الخدمات','Search services')}${item('pin','العنوان الوطني','National Address',true)}`)],
    [copy('اختر «العنوان الوطني» وافتح البطاقة لعرض الرمز المختصر المكوّن من أربع أحرف وأربعة أرقام.','Select National Address and open the card to see the four-letter, four-digit code.'),figure('address-guide-tw','بطاقة توكلنا مع تمييز الرمز المختصر','Tawakkalna address card with the code highlighted',card())]
   ])}
   ${method(['الثالثة',3],'الخرائط الرقمية للبريد السعودي','Saudi Post digital maps',copy('يمكنك البحث عن العنوان المختصر للمبنى باستخدام الخرائط الرقمية.','Use the digital map to look up the building’s Short Address.'),[
    [`${link(splMaps,'افتح خرائط العناوين الوطنية','Open National Address Maps')}. ${copy('إذا تعذّر فتحها، يمكنك استخدام','If the map is unavailable, use')} ${link(splAddress,'صفحة العنوان الوطني الرسمية','the official National Address page')}.`,figure('address-guide-locator','واجهة الخرائط وشريط البحث','Map page and search bar',mapScreen('search'))],
    [copy('ابحث عن موقعك أو قرّب الخريطة حتى يظهر مبناك.','Search for your location or zoom in until you find your building.'),figure('address-guide-locator','الخريطة بعد التقريب إلى المبنى','Map zoomed to a building',mapScreen('zoom'))],
    [copy('اضغط على المبنى وابحث عن «العنوان المختصر» في صندوق التفاصيل.','Select the building and look for Short Address in the details panel.'),figure('address-guide-locator','المبنى المحدد وصندوق تفاصيل العنوان','Selected building and Short Address details',mapScreen('detail'))]
   ])}
   <p class="address-guide-note">${copy('ملاحظة: يمكنك أيضاً البحث عن لوحة العنوان الوطني بالقرب من مدخل المبنى لمعرفة بيانات عنوانك.','Tip: Look for the National Address plate near the building entrance.')}</p>
  </div></dialog>`;
}
