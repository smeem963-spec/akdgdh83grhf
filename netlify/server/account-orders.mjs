import { subpage } from './account-page.mjs';
import { profileHeaderBackIcon } from './customer-checkout-header.mjs';
import { orderItems,orderStates,ordersUrl } from './order-state.mjs';

const tabs=[['all','جميع الطلبات','All orders'],['pending','الطلبات الجارية','Ongoing orders'],['completed','الطلبات المكتملة','Completed orders'],['failed','الطلبات الفاشلة','Failed orders']];
const statuses={
 [orderStates.pending]:['pending','بانتظار الدفع','Awaiting payment'],
 [orderStates.completed]:['completed','مكتمل','Completed'],
 [orderStates.failed]:['failed','فاشل','Failed'],
};
const invoiceUnavailable=['الفاتورة غير متوفرة حالياً','The invoice is currently unavailable'];
const icon=content=>`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${content}</svg>`;
const chevron=icon('<path d="m15 18-6-6 6-6"/>');
const download=icon('<path stroke-width="2" d="M12 3.5v11m-4.8-4.8 4.8 4.8 4.8-4.8M4 14.5V17a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2.5"/>');
const customer=icon('<path stroke="#ed1c25" d="M3 15.5a10 10 0 1 1 18 0"/><circle cx="12" cy="11" r="3.8"/><path d="M5.5 21a8.4 8.4 0 0 1 13 0"/>');
const phone=icon('<rect x="5" y="2.5" width="14" height="19" rx="1.7"/><path d="M11.5 18h1"/>');
const delivery=icon('<path d="M2 17V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v9m0-6h2a5.5 5.5 0 0 1 5.5 5.5V17a1 1 0 0 1-1 1H18m-9 0h4"/><circle cx="5.5" cy="18" r="2.7"/><circle cx="15.5" cy="18" r="2.7"/>');
const amount=new Intl.NumberFormat('en-US',{useGrouping:false,maximumFractionDigits:2});

function maskedPhone(value){
 const lastFour=String(value??'').replace(/\D/g,'').match(/^(?:966|0)5\d{4}(\d{4})$/)?.[1];
 return lastFour?`+966 *****${lastFour}`:'—';
}

function productParts(name){
 const match=name.match(/^(.*?)[\s،,]+([0-9٠-٩]+\s*(?:جيجا(?:\s*بايت)?|تيرا(?:\s*بايت)?|GB|TB))([\s،,].*)?$/i);
 return match?[match[1],match[2],(match[3]||'').replace(/^[\s،,]+/,'')]:[name];
}

export function renderAccountOrders($,{list,detail,profile,tab,language,esc,productById,bilingualCatalog,fromProfile}){
 const copy=(ar,en)=>`<span data-copy-ar="${esc(ar)}" data-copy-en="${esc(en)}">${esc(ar)}</span>`;
 const money=halalas=>`<bdi class="orders-money" dir="ltr"><img src="/images/Saudi_Riyal_Symbol.svg" width="10" height="10" alt="ريال"><span>${amount.format(halalas/100)}</span></bdi>`;
 const heading=detail?['تفاصيل الطلب','Order details']:['طلباتي','My orders'];
 const back=ordersUrl({tab,fromProfile,language});
 const orderHref=id=>`/order.php?${new URLSearchParams({id,...(tab!=='all'&&{tab}),...(fromProfile&&{back:'/profile.php'}),lang:language})}`;
 const orderMeta=(order,tag)=>{
  const [kind,ar,en]=statuses[order.status];
  return `${order.demo?`<p class="orders-demo-label">${copy('تجريبي','Demo')}</p>`:''}<div class="orders-meta"><${tag}>${copy('رقم الطلب','Order number')} <bdi class="orders-number">#${esc(order.id.slice(0,8))}</bdi></${tag}><span class="orders-status is-${kind}">${copy(ar,en)}</span></div>`;
 };
 const items=order=>`<ul class="orders-items">${orderItems(order).map(item=>{
  const product=productById.get(Number(item.id));
  const [name,capacity,color]=productParts(String(item.name??''));
  const translation=item.name===product?.name?bilingualCatalog[item.id]:null;
  const englishSpecs=translation?.details?.en?.split(' · ')||[];
  const image=product?.image?'/'+product.image.replace(/^\/+/, ''):'/images/category-placeholder.svg';
  return `<li class="orders-item"><img class="orders-image" src="${esc(image)}" width="76" height="76" alt="" loading="lazy" decoding="async"><div class="orders-item-copy">
   <h3>${copy(name,translation?.model?.en||name)}</h3>
   ${capacity||color?`<p class="orders-specs">${capacity?`<span>${copy(capacity.replace(/\s*بايت$/,''),englishSpecs[0]||capacity)}</span>`:''}${color?`<span>${capacity?'<span class="orders-spec-divider" aria-hidden="true">|</span>':''}${copy(color,englishSpecs[1]||color)}</span>`:''}</p>`:''}
   <div class="orders-item-values"><span class="orders-price">${money(Math.round(Number(item.price)*100))}</span><span class="orders-quantity">${copy('الكمية:','Qty:')} <bdi>${esc(item.quantity)}</bdi></span></div>
  </div></li>`;
 }).join('')}</ul>`;
 const listCard=order=>`<article class="orders-panel orders-card">${orderMeta(order,'h2')}${items(order)}<a class="orders-button orders-outline" href="${esc(orderHref(order.id))}">${copy('عرض التفاصيل','View details')}${chevron}</a></article>`;
 const paymentRow=(ar,en,value,highlight=false)=>`<div class="orders-payment-row${highlight?' orders-payment-total':''}"><dt>${copy(ar,en)}</dt><dd>${value}</dd></div>`;
 function detailCard(order){
  const installments=order.payMode==='installments';
  const monthly=installments&&order.months>0?(order.total-order.downPayment)/order.months:null;
  const api=`/api/orders/${order.id}`;
  return `<section class="orders-panel orders-contact" aria-label="${language==='en'?'Customer and delivery information':'معلومات العميل والتوصيل'}">
   <div class="orders-contact-row orders-customer">${customer}<div><h2><bdi data-customer-content>${esc(profile?.name||'—')}</bdi></h2><p class="orders-contact-phone">${phone}<bdi dir="ltr" data-customer-content>${esc(maskedPhone(profile?.phone))}</bdi></p></div></div>
   <div class="orders-contact-row orders-delivery">${delivery}<div><h2>${copy('التوصيل إلى العنوان','Delivery to address')}</h2><p><bdi data-customer-content>${esc(order.address)}</bdi></p></div></div>
  </section>
  <section class="orders-section" aria-labelledby="orders-summary"><h2 id="orders-summary">${copy('ملخص الطلب','Order summary')}</h2><div class="orders-panel orders-detail-summary">${orderMeta(order,'p')}${items(order)}</div></section>
  <section class="orders-section" aria-labelledby="orders-payment"><h2 id="orders-payment">${copy('تفاصيل الدفع','Payment details')}</h2><dl class="orders-panel orders-payment">
  ${paymentRow('طريقة الدفع','Payment method',installments?copy('تقسيط','Installments'):copy('الدفع الكامل','Full payment'))}
  ${paymentRow('المبلغ الإجمالي','Total amount',money(order.total),true)}
  ${installments?`${paymentRow('الدفعة الأولى','Down payment',money(order.downPayment))}${paymentRow('القسط الشهري','Monthly installment',monthly===null?'—':money(monthly))}${paymentRow('مدة التقسيط','Installment term',`<span class="orders-installment-term"><bdi>${order.months}</bdi> ${copy('شهر','months')}</span>`)}`:''}
  </dl></section>
  <div class="orders-actions"><button class="orders-button orders-invoice" type="button" data-orders-invoice="${order.demo?'':`${api}/invoice`}" data-unavailable-ar="${invoiceUnavailable[0]}" data-unavailable-en="${invoiceUnavailable[1]}">${download}${copy('تحميل الفاتورة PDF','Download invoice PDF')}</button>
  <button class="orders-button orders-primary" type="button" data-orders-reorder="${api}/reorder">${copy('إعادة الطلب','Reorder')}</button></div>`;
 }
 const filters=`<nav class="orders-tabs" aria-label="${language==='en'?'Filter orders':'تصنيف الطلبات'}">${tabs.map(([key,ar,en])=>`<a href="${esc(ordersUrl({tab:key,fromProfile,language}))}"${tab===key?' aria-current="page"':''}>${copy(ar,en)}</a>`).join('')}</nav>`;
 const content=detail?(list[0]?detailCard(list[0]):`<p class="orders-empty orders-panel">${copy('الطلب غير موجود','Order not found')}</p>`):`${filters}<div class="orders-list">${list.map(listCard).join('')||`<p class="orders-empty orders-panel">${tab==='all'?copy('لا توجد طلبات حتى الآن','No orders yet'):copy('لا توجد طلبات في هذا التبويب','No orders in this tab')}</p>`}</div>`;
 $('body').addClass('orders-page');
 if(detail)$('body').addClass('orders-detail-page');
 $('.cart-page').first().replaceWith('<main class="account-order-page" aria-labelledby="orders-title"></main>');
 subpage($,'.account-order-page',heading,detail?esc(back):fromProfile?'/profile.php':'/account.php',content);
 const header=$('.account-titlebar').addClass('profile-subpage-header orders-header');
 header.find('h1').attr('id','orders-title');
 header.find('.account-back').addClass('profile-header-back').html(profileHeaderBackIcon);
 $('title').text(`${heading[language==='en'?1:0]} | ${language==='en'?'Barq':'برق'}`);
 $('head').append('<link rel="stylesheet" href="/store-orders.css"><script defer src="/js/store-orders.js"></script>');
}
