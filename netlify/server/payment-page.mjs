import { customerCheckoutHeader, customerCheckoutHeaderStyles } from './customer-checkout-header.mjs';
import { externalFontHead } from './font-head.mjs';

const amountFormat = new Intl.NumberFormat('en-SA', { numberingSystem: 'latn', useGrouping: false, maximumFractionDigits: 2 });
const amount = halalas => `<i class="currency-symbol" role="img" aria-label="ريال سعودي">ر.س</i><span>${amountFormat.format(halalas / 100)}</span>`;
const demoOrder = { total: 604000, payMode: 'installments', downPayment: 100000 };
const demoFields = {
  'cardholder-name': 'الإسم على البطاقة',
  'card-number': 'أدخل رقم البطاقة',
  'card-expiry': 'MM/YY',
  'card-cvv': 'رمز الأمان',
};

function orderSummary(order) {
  const demo = !order;
  order ??= demoOrder;
  const installments = order.payMode === 'installments';
  return `<section class="checkout-card payment-summary" aria-label="${demo ? 'ملخص مبلغ تجريبي' : 'ملخص الطلب'}">
      <dl>
        <div><dt>السعر الإجمالي</dt><dd class="money" dir="ltr">${amount(order.total)}</dd></div>
        <div class="payment-due"><dt>الدفعة المقدمة</dt><dd class="money" dir="ltr">${amount(installments ? order.downPayment : order.total)}</dd></div>
      </dl>
    </section>`;
}

function paymentField(field, label, direction = 'rtl') {
  return `<div class="field">
    <div class="payment-field-slot" data-payment-field="${field}">
      <label class="payment-field-label" for="${field}">${label}</label>
      <div class="payment-field-body" dir="${direction}">
        <div class="payment-field-mount" data-payment-mount="${field}">
          <input type="text" id="${field}" placeholder="${demoFields[field]}" readonly autocomplete="off" aria-describedby="payment-preview ${field}-error">
        </div>
      </div>
      ${field === 'card-number' ? '<span class="payment-card-brand" id="card-brand-logo" aria-hidden="true" hidden></span>' : ''}
    </div>
    <p class="payment-field-error" id="${field}-error" hidden></p>
  </div>`;
}

export default function paymentPage(order) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-visual">
  <title>الدفع</title>
  ${externalFontHead}
  <link rel="stylesheet" href="/payment/base.css">
  ${customerCheckoutHeaderStyles}
  <link rel="stylesheet" href="/customer-checkout/field-focus.css">
  <link rel="stylesheet" href="/payment/style.css">
  <script type="module" src="/payment/app.js"></script>
</head>
<body>
  ${customerCheckoutHeader('/checkout.php')}
  <main class="payment-page">
    <h1 class="payment-header"><img src="/payment/wallet-reference.webp" width="21" height="21" alt=""><span>الدفع</span></h1>
    <p class="payment-preview" id="payment-preview">واجهة دفع تجريبية – للاختبار فقط</p>

    ${orderSummary(order)}
    <fieldset class="checkout-card payment-methods" id="payment-methods" aria-label="طرق الدفع" aria-controls="card-panel" disabled>
      <div class="payment-method-grid">
        <label class="payment-method">
          <input type="radio" name="payment-method" value="mada" autocomplete="off" aria-label="مدى">
          <span><img src="/payment/logos/mada.svg" alt=""></span>
        </label>
        <label class="payment-method">
          <input type="radio" name="payment-method" value="visa" autocomplete="off" aria-label="Visa" lang="en">
          <span><img src="/payment/logos/visa.svg" alt=""></span>
        </label>
        <label class="payment-method">
          <input type="radio" name="payment-method" value="mastercard" autocomplete="off" aria-label="Mastercard" lang="en">
          <span><img src="/payment/logos/mastercard.svg" alt=""></span>
        </label>
      </div>
    </fieldset>

    <section class="checkout-card" id="card-panel" aria-label="حقول البطاقة">
      <div class="fields">
        ${paymentField('cardholder-name', 'اسم حامل البطاقة')}
        ${paymentField('card-number', 'رقم البطاقة', 'ltr')}
        <p class="sr-only" id="card-brand-status" role="status"></p>
        <div class="payment-field-pair">
          ${paymentField('card-expiry', 'تاريخ انتهاء البطاقة', 'ltr')}
          ${paymentField('card-cvv', 'رمز الأمان <bdi dir="ltr">(CVV)</bdi>', 'ltr')}
        </div>
      </div>

      <button class="complete" id="complete" type="button" aria-describedby="payment-preview" disabled>
        تأكيد الشراء
      </button>
      <p class="payment-notice" id="payment-result" role="status" aria-atomic="true"></p>
    </section>
  </main>
</body>
</html>`;
}
