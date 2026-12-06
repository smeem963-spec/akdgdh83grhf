import { storeBrand } from './store-brand.mjs';
import { customerCheckoutHeaderStyles } from './customer-checkout-header.mjs';
import { storeSocial } from './store-footer.mjs';
import { renderShortAddressGuide } from './short-address-guide.mjs';
import { profileAssets, profileCard, profileEntry, profilePageIcon } from './account-profile-page.mjs';
const glyphs={
 avatar:'<circle cx="12" cy="11.5" r="4.15"/><path d="M5.5 21.8a8.5 8.5 0 0 1 13 0"/><path class="account-avatar-arc" d="M2.65 16.1a10.25 10.25 0 1 1 18.7 0"/>',
 login:'<path d="m10 17 5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>',
 address:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
 headset:'<path d="M3 14v-3a9 9 0 0 1 18 0v5a5 5 0 0 1-5 5h-3"/><rect x="3" y="12" width="4" height="6" rx="2"/><rect x="17" y="12" width="4" height="6" rx="2"/>',
 phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.8-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-7.9A2 2 0 0 1 5.7 3h3a2 2 0 0 1 2 1.7l.7 3a2 2 0 0 1-.5 2.1l-1.3 1.3a14 14 0 0 0 5.3 5.3l1.3-1.3a2 2 0 0 1 2.1-.5l3 .7a2 2 0 0 1 1.7 2z" transform="translate(-1 -1)"/>',
 mail:'<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
 supportWallet:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
 shieldCheck:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
 refreshCcw:'<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16M16 16h5v5"/>',
 messageSquareHeart:'<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M7.5 9.5c0 .687.265 1.383.697 1.844l3.009 3.264a1.14 1.14 0 0 0 .407.314 1 1 0 0 0 .783-.004 1.14 1.14 0 0 0 .398-.31l3.008-3.264A2.77 2.77 0 0 0 16.5 9.5 2.5 2.5 0 0 0 12 8a2.5 2.5 0 0 0-4.5 1.5"/>',
 heartHandshake:'<path d="M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762"/>',
 next:'<path d="m14.5 17-5-5 5-5"/>',
 down:'<path d="m6 9 6 6 6-6"/>'
};

const icon=(name,kind='icon')=>`<svg class="account-${kind}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${glyphs[name]}</svg>`;
const copy=(ar,en)=>`<span data-copy-ar="${ar}" data-copy-en="${en}">${ar}</span>`;
const addressDialogClose=()=>`<button type="button" class="address-dialog-close" data-address-dialog-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg><span class="address-dialog-sr">${copy('إغلاق','Close')}</span></button>`;
const paymentLogos=[['mada','مدى','Mada',66,22],['visa','فيزا','Visa',64,21],['mastercard','ماستركارد','Mastercard',39,24]];
const sectionIcon=(name)=>`<span class="account-icon-frame">${profilePageIcon(name,'account-section-icon')}</span>`;
const showcase=(name,glyph,ar,en,items)=>`<section class="account-showcase" aria-labelledby="account-showcase-${name}">
  <h2 id="account-showcase-${name}">${sectionIcon(glyph)}${copy(ar,en)}</h2>
  <ul class="account-showcase-${name}">${items}</ul>
 </section>`;
const showcaseLabel=(ar,en)=>`<span class="account-showcase-sr">${copy(ar,en)}</span>`;
const label=(name,ar,en)=>`${sectionIcon(name)}<span class="account-row-label">${copy(ar,en)}</span>`;
const row=(url,name,ar,en)=>`<a class="account-row" href="${url}">${label(name,ar,en)}${icon('next','arrow')}</a>`;
const title=(ar,en,back='')=>`<header class="account-titlebar">${back?`<a class="account-back" href="${back}" aria-label="رجوع">${icon('next','arrow')}</a>`:''}<h1>${copy(ar,en)}</h1></header>`;
const sheet=(id,ar,en,form)=>`<dialog class="account-language-sheet" id="account-${id}-sheet" aria-labelledby="account-${id}-title"><div class="account-language-handle" aria-hidden="true"></div><header class="account-language-head"><h2 id="account-${id}-title">${copy(ar,en)}</h2><button type="button" data-sheet-close aria-label="إغلاق" autofocus>×</button></header>${form}</dialog>`;
const error=(id,ar,en)=>`<p class="account-sheet-error" id="account-${id}-error" role="alert" hidden>${copy(ar,en)}</p>`;

function accountSurface($,subpage=false){
 $('body').addClass(subpage?'account-page account-subpage':'account-page');
 $('.site-footer-modern').remove();
 $('head').append(customerCheckoutHeaderStyles,'<link rel="stylesheet" href="/store-account.css"><script defer src="/js/store-account.js"></script>');
}

export function subpage($,selector,heading,back,html){
 const content=$(selector).first();
 accountSurface($,true);
 $('header.store-jarir-header,header.main-header,.top-bar,.address-titlebar,.account-titlebar,.account-menu-proxy').remove();
 content.addClass('account-shell account-subpage-shell').before(title(...heading,back));
 if(html!==undefined)content.html(html);
}

export function renderAccountSupport($){
 const phone='0592006560';
 const internationalPhone=`966${phone.slice(1)}`;
 const email='barq.store@gmail.com';
 const literal=value=>`<bdi dir="ltr" data-no-translate>${value}</bdi>`;
 const channels=[
  [`https://wa.me/${internationalPhone}`,'واتساب','WhatsApp',copy('تحدث مع خدمة العملاء','Chat with customer service'),'<span class="account-support-whatsapp" aria-hidden="true"></span>',true],
  [`tel:+${internationalPhone}`,'اتصال هاتفي','Phone',literal(phone),icon('phone')],
  [`mailto:${email}`,'البريد الإلكتروني','Email',literal(email),icon('mail')]
 ];
 const rowContent=(glyph,ar,en,detail)=>`<span class="account-support-icon-frame">${glyph}</span><span class="account-support-label">${copy(ar,en)}<small>${detail}</small></span>${icon('next','arrow')}`;
 const links=channels.map(([url,ar,en,detail,glyph,newTab])=>`<a class="account-card account-support-row" href="${url}"${newTab?' target="_blank" rel="noopener noreferrer"':''}>${rowContent(glyph,ar,en,detail)}</a>`).join('');
 const policies=[
  ['/trusted.php','info',`اكتشف ${storeBrand.names.ar}`,`Discover ${storeBrand.names.en}`],
  ['/payments.php','supportWallet','طرق الدفع','Payment methods'],
  ['/privacy-policy.php','shieldCheck','سياسة الخصوصية','Privacy policy'],
  ['/returns-policy.php','refreshCcw','سياسة الاسترجاع','Returns policy']
 ].map(([url,glyph,ar,en])=>`<a class="account-card account-support-tile" href="${url}">${icon(glyph)}${copy(ar,en)}</a>`).join('');
 subpage($,'.info-page',['الدعم','Support'],'/account.php',`
  <section class="account-card account-support-intro" aria-labelledby="account-support-intro">
   ${icon('headset')}
   <h2 id="account-support-intro">${copy('كيف يمكننا مساعدتك؟','How can we help?')}</h2>
   <p>${copy(`فريق ${storeBrand.names.ar} لخدمتك قبل الشراء وبعده`,`The ${storeBrand.names.en} team is here for you before and after your purchase`)}</p>
  </section>
  <section aria-labelledby="account-support-contact">
   <h2 class="account-support-section-title" id="account-support-contact">${copy('تواصل معنا','Contact us')}</h2>
   <div class="account-support-channels">${links}</div>
  </section>
  <section class="account-card account-support-hours" aria-labelledby="account-support-hours">
   <h2 id="account-support-hours">${icon('clock')}${copy('أوقات العمل','Business hours')}</h2>
   <dl>
    <div><dt>${copy('أيام العمل','Working days')}</dt><dd>${copy('الأحد – الخميس','Sunday – Thursday')}</dd></div>
    <div><dt>${copy('ساعات العمل','Working hours')}</dt><dd>${copy('9 صباحاً – 11 مساءً','9 AM – 11 PM')}</dd></div>
   </dl>
  </section>
  <nav aria-labelledby="account-support-policies">
   <h2 class="account-support-section-title" id="account-support-policies">${copy('معلومات وسياسات المتجر','Store information and policies')}</h2>
   <div class="account-support-policies">${policies}</div>
  </nav>
  <details class="account-card account-support-feedback">
   <summary class="account-support-row">${rowContent(icon('messageSquareHeart'),'شاركنا رأيك','Share your feedback',copy('اقتراحاتك تساعدنا على تطوير خدماتنا','Your suggestions help us improve our services'))}</summary>
   <form class="account-support-form" action="/contact.php" method="post">
    <label>${copy('الاسم','Name')}<input name="name" type="text" autocomplete="name" maxlength="200" required></label>
    <label>${copy('البريد الإلكتروني','Email')}<input name="email" type="email" dir="ltr" autocomplete="email" maxlength="254" required></label>
    <label>${copy('ملاحظاتك أو اقتراحاتك','Your feedback or suggestions')}<textarea name="message" dir="auto" rows="2" minlength="5" maxlength="5000" required></textarea></label>
    <button type="submit" disabled>${copy('إرسال الملاحظات','Send feedback')}</button>
    <p class="account-support-status" role="status" aria-atomic="true" data-no-translate></p>
    <noscript><p>${copy('فعّل جافاسكربت لإرسال الملاحظات أو استخدم إحدى وسائل التواصل أعلاه.','Enable JavaScript to send feedback or use one of the contact methods above.')}</p></noscript>
   </form>
  </details>
  <div class="account-support-signoff">
   ${icon('heartHandshake')}
   <p>${copy('رضاكم أولويتنا','Your satisfaction comes first')}</p>
   <p>${copy(`${storeBrand.names.ar}، معك قبل الشراء وبعده.`,`${storeBrand.names.en}, with you before and after your purchase.`)}</p>
  </div>`);
 $('body').addClass('account-support');
 $('.info-page').removeClass('info-page');
 $('head').append('<script defer src="/js/store-support.js"></script>');
}

export function renderAccountAddresses($,{name='',phone='',fromProfile=false}={}){
 subpage($,'.address-shell',['عنواني','My address'],fromProfile?'/profile.php':'/account.php');
 $('body').addClass('account-addresses');
 $('head').append('<link rel="stylesheet" href="/store-addresses.css?v=20261128-delete-button-alignment">');
 $('.account-titlebar .account-back').attr('id','account-address-back');
 $('.account-titlebar h1').append(`<span id="account-address-add-title" hidden>${copy('إضافة عنوان','Add address')}</span><span id="account-address-edit-title" hidden>${copy('تعديل العنوان','Edit address')}</span>`);
 $('.account-titlebar h1 > span').first().attr('id','account-address-list-title');
 $('#addressFormMessage').attr('role','alert');
 $('#addressForm').attr({'data-account-name':name,'data-account-phone':phone});
 $('#addressName,#addressPhone').closest('label').remove();
 $('#cancelAddressBtn').remove();
 $('#addressEmpty .address-empty-illustration').html(`<svg viewBox="0 0 112 92" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M9 38a4 4 0 0 1 3-4l25-7 36 11 25-7a4 4 0 0 1 5 4v37a4 4 0 0 1-3 4l-27 8-36-11-23 7a4 4 0 0 1-5-4z" fill="#f8f8f9" stroke="#c7cbd0" stroke-width="1.35" stroke-linejoin="round"/>
  <path d="m37 27 36 11v46L37 73z" fill="#eff0f2"/><path d="M37 27v46m36-35v46" stroke="#d2d5d9" stroke-width="1.2"/>
  <path d="m10 55 16-5 19 7 9 13 19 6 29-10M22 76V59l8-14 15-4 14 4m37-12L84 47l5 16m-51 3 7-9 17-4" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="m17 67 9-3 14 5 11-9 17-5" stroke="#727981" stroke-width="1.25" stroke-dasharray="2 3.5" stroke-linecap="round"/><circle cx="17" cy="67" r="2" fill="#727981" stroke="#fff"/>
  <path d="M69 8a18 18 0 0 1 18 18c0 11-11 24-16.5 29.3a2.1 2.1 0 0 1-3 0C62 50 51 37 51 26A18 18 0 0 1 69 8Z" fill="currentColor" stroke="#fff" stroke-width="2"/>
  <circle cx="69" cy="26" r="6.25" fill="#fff"/>
 </svg>`);
 $('#addressEmpty h2').html(copy('لم تضف عنواناً بعد','You haven’t added an address yet'));
 $('#addressEmpty p').html(copy('أضف عنوانك لتوصيل طلباتك بسهولة ودقة.','Add your address for easy, accurate delivery.'));
 $('#addAddressBtn').html(`<svg class="address-line-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>${copy('إضافة عنوان جديد','Add a new address')}`);
 $('#mapSearch').attr({placeholder:'ابحث عن موقعك','aria-label':'ابحث عن موقعك'});
 $('#mapAddressPreview').before(`<p class="address-map-hint">${icon('address')}${copy('حرّك العلامة لتحديد موقعك بدقة.','Move the pin to pinpoint your location.')}</p>`).html('<span role="status"></span>');
 const shortHint='العنوان الوطني المختصر المكون من أربع أحرف و4 أرقام';
 $('.short-address-field i').remove();
 $('.short-address-field').append(`<span class="short-address-placeholder" aria-hidden="true">${copy(shortHint,'Short national address: four letters and four digits')}</span><button type="button" class="short-address-help" id="short-address-help" aria-haspopup="dialog" aria-controls="short-address-guide" aria-labelledby="short-address-guide-title" hidden>${icon('info')}</button>`);
 const select=$('#addressLabel');
 const choices=[['المنزل','Home'],['العمل','Work'],['عنوان آخر','Other address']];
 select.closest('label').replaceWith(`<div class="address-name-field"><label for="addressLabel" id="address-label-caption">${copy('اسم العنوان','Address name')}</label><div class="address-select-field">${$.html(select)}<button type="button" id="address-label-trigger" class="address-label-trigger" aria-haspopup="dialog" aria-controls="address-label-dialog" aria-labelledby="address-label-caption address-label-value" hidden><span id="address-label-value">${copy(...choices[0])}</span></button>${icon('down')}</div></div>`);
 $('.address-shell').append(`<dialog class="address-dialog address-picker" id="address-label-dialog" aria-labelledby="address-picker-title"><header class="address-dialog-header"><h2 id="address-picker-title">${copy('اسم العنوان','Address name')}</h2>${addressDialogClose()}</header><div class="address-picker-options">${choices.map(([ar,en])=>`<button type="button" class="address-picker-option" value="${ar}">${copy(ar,en)}<span class="address-picker-radio" aria-hidden="true"></span></button>`).join('')}</div></dialog>${renderShortAddressGuide(copy,addressDialogClose())}`);
 const notes=$('#addressNotes').attr('rows','1').wrap('<span class="address-notes-field"></span>');
 notes.after($('<span class="address-notes-placeholder" aria-hidden="true"></span>').text(notes.attr('placeholder')||''));
 $('.default-address-row > span').html(copy('تعيين كعنوان افتراضي','Set as default address'));
 $('.address-save').html(copy('حفظ العنوان','Save address'));
 $('#addressDefault').removeAttr('checked');
 $('#shortNationalAddress').attr({maxlength:'8',pattern:'[A-Z]{4}[0-9]{4}',autocapitalize:'characters',spellcheck:'false',dir:'ltr',placeholder:shortHint});
 $('.address-shell').append(sheet('address-delete','حذف العنوان','Delete address',`<form class="account-language-options account-delete-options" method="dialog"><p>${copy('هل تريد حذف هذا العنوان المحفوظ؟','Do you want to delete this saved address?')}</p><button type="submit" value="cancel">${copy('إلغاء','Cancel')}</button><button type="submit" value="delete">${copy('حذف العنوان','Delete address')}</button></form>`));
 $('script:not([src])').filter((_,element)=>$(element).text().includes('function openEditor(address)')).each((_,element)=>{
  const script=$(element);
  script.text(script.text()
   .replace(/^.*\.textContent = 'جارٍ جلب العنوان\.\.\.';\n/gm,'')
   .replace('fetch(url).then(function(response){ return response.ok ? response.json() : null; })', 'window.storeProgress.request(url, {}, function(response){ if(!response.ok)throw Error("map"); return response.json(); })')
   .replace("setMapPoint(lat,lng,data.display_name || '');\n        }).catch(function(){});", "setMapPoint(lat,lng,data.display_name || '');\n        }).catch(function(error){window.storeNotice.error('dataFailed',error);});")
   .replace(/^.*(?:button\.classList\.(?:add|remove)\('is-loading'\)|preview\.textContent = 'جارٍ تحديد موقعك\.\.\.';).*\n/gm,'')
   .replace(/navigator\.geolocation\.getCurrentPosition\(found, failed, (\{[^}]*\})\);/, 'window.storeProgress.position($1, found, failed);')
   .replace('fetch(url).then(function(response){', 'window.storeProgress.request(url, {}, function(response){')
   .replace(/^.*mapSearchResults\.innerHTML = '.*map-result-loader.*\n/gm,'')
   .replace("        mapSearchResults.classList.add('is-open');\n        searchPhoton(query);", '        searchPhoton(query);')
   .replace(/    function writeAddresses\(addresses\)\{[\s\S]*?\n    \}/,`    async function writeAddresses(addresses, selectedId, failure){
        try {
            await window.storeStorage.saveAddresses(addresses, selectedId);
            window.dispatchEvent(new CustomEvent('taqadam:addresses-changed'));
            return true;
        } catch(e) {
            window.storeNotice.error(failure || 'addressFailed', e);
            return false;
        }
    }`)
   .replace(/    function setDefaultId\(id\)\{[\s\S]*?\n    \}\n/,'')
   .replace('            setDefaultId(currentDefault);','')
   .replace('>حدد العنوان</button>','>تعيين كافتراضي</button>')
   .replace("        if (address.notes) text +=", "        if (address.shortAddress) text += (text ? ' — ' : '') + address.shortAddress;\n        if (address.notes) text +=")
   .replace("field('addressDefault').checked = true;", "field('addressDefault').checked = !readAddresses().length;")
   .replace(/        \/\/ الاسم والجوال لا توفرهما الخريطة[^\n]*\n[\s\S]*?\n        \}\n/, '')
   .replace(/^.*field\('address(?:Name|Phone)'\)\.value = .*\n/gm,'')
   .replace("'حرّك العلامة أو اضغط على الخريطة لتحديد موقعك'", "''")
   .replace("        editor.hidden = false;\n        message.textContent = '';", "        editor.hidden = false;\n        window.scrollTo(0, 0);\n        message.textContent = '';")
   .replace("document.getElementById('cancelAddressBtn').addEventListener('click', closeEditor);", "editor.addEventListener('account:close-address-editor', closeEditor);")
   .replace('marker = L.marker(defaultCenter, {draggable:true}).addTo(map);', `marker = L.marker(defaultCenter, {
            draggable:true,
            icon:L.icon({iconUrl:'/images/address-map-pin.svg',iconSize:[24,32],iconAnchor:[12,31]}),
            alt:document.documentElement.lang === 'en' ? 'Selected location' : 'الموقع المحدد'
        }).addTo(map);`)
   .replace("field('addressFormatted').value = address.formatted || '';", "field('addressFormatted').value = /^[A-Z]{4}[0-9]{4}$/i.test(address.formatted || '') ? '' : (address.formatted || '');")
   .replace("field('shortNationalAddress').value = address.formatted || '';", "field('shortNationalAddress').value = address.shortAddress || (/^[A-Z]{4}[0-9]{4}$/i.test(address.formatted || '') ? address.formatted.toUpperCase() : '');")
   .replace("    if (shortNationalInput) shortNationalInput.addEventListener('input',function(){\n        this.value = this.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();\n    });",`    if (shortNationalInput) {
        function formatShortAddress(value) {
            var result = '';
            for (var character of value) {
                if (result.length === 8) break;
                if ((result.length < 4 ? /^[A-Za-z]$/ : /^[0-9]$/).test(character)) result += character.toUpperCase();
            }
            return result;
        }
        function updateShortAddress(event) {
            if (event.isComposing) return;
            var value = this.value;
            var caret = formatShortAddress(value.slice(0, this.selectionStart)).length;
            var formatted = formatShortAddress(value);
            if (value !== formatted) {
                this.value = formatted;
                this.setSelectionRange(caret, caret);
            }
        }
        shortNationalInput.addEventListener('input', updateShortAddress);
        shortNationalInput.addEventListener('compositionend', updateShortAddress);
    }`)
   .replace('        setTimeout(function(){\n            initMap();', "        setTimeout(function(){\n            if(editor.hidden || !document.querySelector('.address-panel[data-panel=map].is-active'))return;\n            initMap();")
   .replace(/            var mapWrap = document\.querySelector\('\.map-wrap'\);[\s\S]*?\n            \}/,'')
   .replace("list.addEventListener('click',function(event){","list.addEventListener('click',async function(event){")
   .replace("        if(!button||!card)return;","        if(!button||!card||window.storeStorage.hasPending())return;")
   .replace("message.textContent='يرجى إدخال الاسم الكامل.';","window.storeNotice.show('required','error');")
   .replace("message.textContent='يرجى إدخال رقم جوال سعودي صحيح.';","window.storeNotice.show('phoneInvalid','error');")
   .replace("message.textContent='يرجى إكمال المدينة والحي واسم الشارع.';","window.storeNotice.show(document.querySelector('.address-panel[data-panel=map].is-active')&&!field('addressLat').value?'locationRequired':'required','error');")
   .replace('            setDefaultId(id);\n            render();','            if(id===defaultId()||!await writeAddresses(addresses,id,"addressDefaultFailed"))return;\n            render();\n            window.storeNotice.show("addressDefault");')
   .replace("            if(!window.confirm('هل تريد حذف هذا العنوان؟'))return;", "            var confirmed = window.storeAccountConfirmAddressDelete ? await window.storeAccountConfirmAddressDelete(button) : window.confirm('هل تريد حذف هذا العنوان؟');\n            if(!confirmed || window.storeStorage.hasPending())return;")
   .replace("            writeAddresses(addresses);\n            if(defaultId()===id)setDefaultId(addresses.length?addresses[0].id:'');", "            if(!await writeAddresses(addresses, addresses.some(function(item){ return item.id===defaultId(); }) ? defaultId() : (addresses[0]?.id || ''), 'addressRemoval'))return;")
   .replace("form.addEventListener('submit',function(event){\n        event.preventDefault();", "form.addEventListener('submit',async function(event){\n        event.preventDefault();\n        if(window.storeStorage.hasPending())return;")
   .replace(/^.*(?:var (?:name|phone)=field\('address(?:Name|Phone)'\)|field\('address(?:Name|Phone)'\)\.focus\(\)).*\n/gm,'')
   .replace("        field('addressFormatted').value = shortAddr;", "        if(shortAddr && !/^[A-Z]{4}[0-9]{4}$/.test(shortAddr)){\n            document.querySelector('.address-tab[data-tab=manual]').click();\n            field('shortNationalAddress').focus();\n            window.storeNotice.show('addressInvalid','error');\n            return;\n        }")
   .replace(/preview\.textContent = '(?:تحديد الموقع غير مدعوم في هذا المتصفح|تحديد الموقع يحتاج إلى فتح الموقع عبر HTTPS الآمن\.)';/g,"window.storeNotice.show('locationFailed','error');")
   .replace('        function found(position){\n            var lat=', '        function found(position){\n            if(editor.hidden){finish();return;}\n            var lat=')
   .replace(/        function failed\(error\)\{[\s\S]*?\n        \}(?=\n        navigator\.geolocation)/,`        function failed(){
            finish();
            if(editor.hidden)return;
            preview.textContent = '';
            window.storeNotice.show('locationFailed','error');
        }`)
   .replace(/mapSearchResults\.innerHTML = '<div class="map-result"><span>لم يتم العثور على نتائج[^<]*<\/span><\/div>';/g,"closeMapSuggestions(); window.storeNotice.show('addressNotFound','error');")
   .replace("closeMapSuggestions(); window.storeNotice.show('addressNotFound','error');\n            mapSearchResults.classList.add('is-open');", "closeMapSuggestions(); window.storeNotice.show('addressNotFound','error');")
   .replace(/mapSearchResults\.innerHTML = '<div class="map-result"><span>تعذر البحث الآن[^<]*<\/span><\/div>';/g,"closeMapSuggestions(); window.storeNotice.show('addressSearchFailed','error');")
   .replace("            var features = data && Array.isArray(data.features) ? data.features : [];", "            if(editor.hidden || mapSearchInput.value.trim() !== query || !mapSearchResults.classList.contains('is-open'))return;\n            var features = data && Array.isArray(data.features) ? data.features : [];")
   .replace("            mapSearchResults.classList.add('is-open');\n            closeMapSuggestions(); window.storeNotice.show('addressSearchFailed','error');", "            if(editor.hidden || mapSearchInput.value.trim() !== query || !mapSearchResults.classList.contains('is-open'))return;\n            closeMapSuggestions(); window.storeNotice.show('addressSearchFailed','error');")
   .replace('    function fallbackReverseGeocode(lat,lng){',`    function fallbackReverseGeocode(lat,lng){
        function currentPoint(){
            return !editor.hidden && field('addressLat').value === Number(lat).toFixed(7) && field('addressLng').value === Number(lng).toFixed(7);
        }
        function lookupFailed(){
            if(!currentPoint())return;
            setMapPoint(lat,lng);
            window.storeNotice.show('addressNotFound','error');
        }`)
   .replace('            if (!data) return;\n            var address = data.address || {};', '            if(!currentPoint())return;\n            if(!data || !data.address){lookupFailed();return;}\n            var address = data.address;')
   .replace("            setMapPoint(lat,lng,data.display_name || '');\n        }).catch(function(){});", "            setMapPoint(lat,lng,data.display_name || '');\n        }).catch(lookupFailed);")
   .replace("formatted:field('addressFormatted').value.trim(),updatedAt", "shortAddress:shortAddr,formatted:field('addressFormatted').value.trim() === shortAddr ? '' : field('addressFormatted').value.trim(),updatedAt")
   .replace('id:id,label:field(\'addressLabel\').value,name:name,phone:phone,', "id:id,label:field('addressLabel').value,")
   .replace('        if(existing>=0)addresses[existing]=address;else addresses.unshift(address);', `        if(existing<0 && addresses.length>=20){window.storeNotice.show('addressLimit','error');return;}
        var contact = addresses[existing];
        var previous = addresses.find(function(item){ return item.id === defaultId(); }) || addresses[0];
        address.name = contact?.name || form.dataset.accountName || previous?.name || '';
        address.phone = contact?.phone || form.dataset.accountPhone || previous?.phone || '';
        if(existing>=0)addresses[existing]=address;else addresses.unshift(address);`)
   .replace("        writeAddresses(addresses);\n        if(field('addressDefault').checked||!defaultId())setDefaultId(id);\n        storeCheckoutAddress(address);\n        closeEditor();", "        var chosen = field('addressDefault').checked || !addresses.some(function(item){ return item.id === defaultId(); }) ? id : defaultId();\n        var save = form.querySelector('[type=submit]');\n        save.disabled = true;\n        var saved = await writeAddresses(addresses,chosen,existing>=0?'addressUpdateFailed':'addressFailed');\n        save.disabled = false;\n        if(saved){closeEditor();window.storeNotice.show(existing>=0?'addressSaved':'addressAdded');}")
   .replace('<div class="saved-address-title">', `<div class="saved-address-title'+(address.label==='المنزل'?' saved-address-title-home':'')+'">`)
   .replace("'<p class=\"saved-address-text\">'+escapeHtml(address.formatted || fullAddress(address) || 'عنوان محدد من الخريطة')+'</p>'+", "'<p class=\"saved-address-text\">'+escapeHtml(address.formatted || fullAddress(address) || 'عنوان محدد من الخريطة')+'</p>'+\n                (address.shortAddress ? '<p class=\"saved-address-text\"><bdi>'+escapeHtml(address.shortAddress)+'</bdi></p>' : '')+"));
 });
}

export function renderAccountPage($,options){
 const {englishReady,language,accountUser,demoSession,profile,esc}=options;
 const languageChoice=(value,text,flag)=>`<button type="submit" name="language" value="${value}" ${value===language?'aria-current="true"':''}><span lang="${value}" data-no-translate>${text}</span><img src="/images/account-flags/${flag}.svg" width="32" height="24" alt=""></button>`;
 const english=language==='en';
 const signOut=copy('تسجيل الخروج','Sign out');
 accountSurface($);
 $('body').addClass('account-overview');
 $('head').append('<link rel="license" href="/customer-checkout/vendor/lucide/LICENSE">');
 $('head').append('<link rel="license" href="/vendor/feather-icons/LICENSE">');
 $('.account-titlebar').replaceWith(title('الحساب','Account'));
 if(profile){
  profileAssets($);
  $('.account-shell').attr('data-profile-private','');
 }
 $('.account-shell').html(`${profile?profileCard(profile,esc):`<section class="account-welcome">
  <div class="account-welcome-head">${icon('avatar','avatar')}<div><h2${accountUser?.name?' data-customer-content dir="auto"':''}>${demoSession?copy('الحساب التجريبي','Demo account'):accountUser?.name?esc(accountUser.name):copy('مرحباً','Welcome')}</h2><p${accountUser?' hidden':''}>${demoSession?copy('تم تأكيد البريد في بيئة الاختبار فقط','Email verified in the test environment only'):copy('تسجيل دخول أو إنشاء حساب','Sign in or create an account')}</p></div></div>
  ${demoSession?`<form id="account-demo-sign-out" method="post" action="/account/demo-sign-out?lang=${language}" hidden></form><button type="submit" form="account-demo-sign-out" class="account-login-btn">${icon('login')}<span class="account-login-label">${signOut}</span></button>`:`<a class="account-login-btn" href="${accountUser?'#':'/login.php'}">${icon('login')}<span class="account-login-label">${accountUser?signOut:copy('سجّل الدخول / إنشاء حساب','Sign in / Create an account')}</span></a>`}
 </section>`}
 <nav class="account-rows" aria-label="${language==='en'?'Account options':'خيارات الحساب'}">
  ${profile?profileEntry():''}
  ${row('/orders.php','orders','طلباتي','My orders')}
  ${row('/addresses.php','address','عنواني','My address')}
  ${englishReady?`<button class="account-row" id="account-language-open" type="button" aria-haspopup="dialog" aria-controls="account-language-sheet">${label('language','اللغة','Language')}<span class="account-language-value" lang="${language}" data-no-translate>${english?'English':'العربية'}</span>${icon('down','arrow account-language-arrow')}</button>`:''}
  ${row('/contact.php','support','الدعم','Support')}
 </nav>
 ${showcase('wallet','payment','طرق الدفع','Payment methods',paymentLogos.map(([asset,ar,en,width,height])=>`<li class="account-showcase-tile"><img src="/payment/logos/${asset}.svg" alt="" width="${width}" height="${height}">${showcaseLabel(ar,en)}</li>`).join(''))}
 ${showcase('mobile','mobile','تابعنا للبقاء على اطلاع','Follow us to stay up to date',storeSocial.map(([asset,label,url])=>{
  const content=`<img src="/images/footer/${asset}.svg?v=20261121-footer-5" alt="" width="24" height="24">${url?showcaseLabel(label,label):showcaseLabel(`${label} — رابط الحساب غير متوفر حاليًا`,`${label} — account link currently unavailable`)}`;
  return `<li>${url?`<a class="account-showcase-tile" href="${url}" target="_blank" rel="noopener noreferrer">${content}</a>`:`<span class="account-showcase-tile">${content}</span>`}</li>`;
 }).join(''))}
 ${englishReady?sheet('language','اختر اللغة','Choose language',`<form class="account-language-options" method="post" action="/language"><input type="hidden" name="return" value="/account.php">${languageChoice('ar','العربية','sa')}${languageChoice('en','English','us')}${error('language','تعذّر حفظ اللغة. حاول مرة أخرى.','Could not save your language. Please try again.')}</form>`):''}
 `);
}
