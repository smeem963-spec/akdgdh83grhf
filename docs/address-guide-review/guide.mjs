const methods = [
 {
  title: ['البريد السعودي (سبل) أونلاين', 'Saudi Post (SPL) Online'],
  steps: [
   [['افتح صفحة دخول سبل للأفراد، ثم اختر الدخول عبر النفاذ الوطني الموحد.', 'Open the SPL sign-in page for individuals, then choose Unified National Access (Nafath).'], ['Login-splAR.png', 648, 'شاشة دخول سبل للأفراد', 'SPL sign-in screen'], ['https://accounts.splonline.com.sa/ar/', 'صفحة تسجيل الدخول', 'Sign-in page']],
   [['بعد الدخول، اختر «العنوان الوطني» من قائمة الخدمات.', 'After signing in, select National Address from the services menu.'], ['NA-nav-splAR.png', 156, 'خيار العنوان الوطني في قائمة سبل', 'National Address option in SPL']],
   [['افتح بطاقة عنوانك المسجّل واقرأ الرمز بجانب «العنوان المختصر».', 'Open your registered address card and find the code beside Short Address.'], ['NA-splAR.png', 306, 'بطاقة سبل مع إبراز موضع الرمز المختصر', 'SPL address card with the short code highlighted']]
  ]
 },
 {
  title: ['تطبيق توكلنا خدمات', 'Tawakkalna Services'],
  steps: [
   [['افتح تطبيق توكلنا على جوالك.', 'Open the Tawakkalna app on your phone.'], null, ['https://ta.sdaia.gov.sa/index', 'موقع توكلنا', 'Tawakkalna website']],
   [['انتقل إلى تبويب «خدماتي».', 'Go to the My Services tab.'], ['Tawakalna-01-Ar.png', 1137, 'تبويب الخدمات في تطبيق توكلنا', 'Services tab in Tawakkalna']],
   [['اختر «العنوان الوطني»، ثم افتح عنوانك من القائمة. ستجد الرمز المختصر في بطاقة العنوان.', 'Select National Address, then open your address from the list to find the short code on its card.'], ['Tawakalna-02-Ar.png', 855, 'خدمة العنوان الوطني وبطاقة العنوان في توكلنا', 'National Address service and address card in Tawakkalna']]
  ]
 },
 {
  title: ['الخرائط الرقمية للبريد السعودي', 'SPL Digital Maps'],
  steps: [
   [['افتح موقع الخرائط الرقمية للعنوان الوطني.', 'Open the National Address digital maps site.'], null, ['https://maps.splonline.com.sa/', 'خرائط سبل', 'SPL Maps']],
   [['ابحث عن موقعك أو قرّب الخريطة حتى يظهر المبنى.', 'Search for your location or zoom in until the building is visible.'], ['SPL-Map-01-AR.png', 633, 'خريطة سبل قبل تحديد المبنى', 'SPL map before selecting a building']],
   [['حدّد المبنى واقرأ العنوان المختصر من لوحة معلومات الموقع.', 'Select the building and read the short address in its location details.'], ['SPL-Map-02-AR.png', 633, 'لوحة معلومات المبنى في خريطة سبل', 'Building details in SPL Maps']]
  ]
 }
];

export function renderGuideReview(copy) {
 const renderImage = ([file, height, ...alt]) => `<img class="address-guide-review-image" src="images/${file}" width="576" height="${height}" alt="${copy(...alt)}" decoding="async">`;
 const renderStep = ([text, image, link]) => `<li>
  <p>${copy(...text)}${link ? ` <a href="${link[0]}" target="_blank" rel="noopener noreferrer">${copy(...link.slice(1))}</a>` : ''}</p>
  ${image ? renderImage(image) : ''}
 </li>`;

 return `<p>${copy('يتكوّن العنوان الوطني المختصر من أربعة أحرف تليها أربعة أرقام. يمكنك العثور على الرمز بإحدى الطرق التالية:', 'A Short National Address has four letters followed by four digits. Use any of the following methods to find yours:')}</p>
 ${methods.map(({title, steps}) => `<section class="address-guide-method">
  <h3>${copy(...title)}</h3>
  <ol>${steps.map(renderStep).join('')}</ol>
 </section>`).join('')}
 <p class="address-guide-note">${copy('ملاحظة: إذا احتجت إلى رقم المبنى، ابحث قرب المدخل عن لوحة العنوان الوطني. الرقم عليها مكوّن من أربعة أرقام، وهو مختلف عن الرمز المختصر.', 'Note: To find your building number, look for the National Address plaque near the entrance. Its four-digit number is different from the short code.')}</p>`;
}
