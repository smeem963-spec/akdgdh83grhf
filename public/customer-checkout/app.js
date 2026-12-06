'use strict';
const $ = id => document.getElementById(id);
const form = $('customer-form');
// Display price; the server independently determines all stored amounts.
const checkout = JSON.parse(document.getElementById('checkout-data').textContent);
const devicePriceHalalas = checkout.total;
const digits = value => value.replace(/[٠-٩]/g, n => String('٠١٢٣٤٥٦٧٨٩'.indexOf(n))).replace(/[۰-۹]/g, n => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(n)));
const money = amount => new Intl.NumberFormat('ar-SA', { numberingSystem: 'latn', useGrouping: false, maximumFractionDigits: 2 }).format(amount / 100);
function setMoney(element, amount) {
  const symbol = document.createElement('i');
  symbol.className = 'currency-symbol';
  symbol.setAttribute('role', 'img');
  symbol.setAttribute('aria-label', 'ريال سعودي');
  symbol.textContent = 'ر.س';
  const amountGroup = document.createElement('span');
  amountGroup.className = 'money';
  const digits = document.createElement('bdi');
  digits.textContent = money(amount);
  amountGroup.append(digits, symbol);
  element.replaceChildren(amountGroup);
}
const selected = name => form.querySelector(`input[name="${name}"]:checked`)?.value;
const draftFields = ['full-name', 'address', 'phone'];
const draftChoices = ['pay-mode', 'deposit', 'months'];
function draftBody() {
  return JSON.stringify(Object.fromEntries([
    ...draftFields.map(id => [id, $(id).value]),
    ...draftChoices.map(name => [name, selected(name)]),
  ]));
}
let savedDraft = draftBody(), draftWrites = Promise.resolve(), draftTimer, returningToCart = false;
function saveDraft({block=false}={}) {
  clearTimeout(draftTimer);
  const body = draftBody();
  const writing = draftWrites.then(async () => {
    if (body === savedDraft) return;
    await window.storeProgress.request('/api/checkout-draft', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body, keepalive: true, signal: AbortSignal.timeout?.(10000),
    }, response=>{if(!response.ok)throw Error('draft');}, {block});
    savedDraft = body;
  });
  draftWrites = writing.catch(() => {});
  return writing;
}
function scheduleDraft() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => { void saveDraft().catch(() => {}); }, 300);
}
const backToCart = document.querySelector('.customer-checkout-back');
backToCart.addEventListener('click', async event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (returningToCart) return;
  returningToCart = true;
  try {
    let current;
    do {
      current = draftBody();
      await saveDraft({block:true});
    } while (current !== draftBody());
    location.assign(backToCart.href);
  } catch (error) {
    window.storeNotice.error('draftFailed',error);
  } finally {
    returningToCart = false;
  }
});
const isInstallments = () => selected('pay-mode') === 'installments';
function plan() {
  const deposit = Math.min(Number(selected('deposit')) * 100, devicePriceHalalas);
  const months = Number(selected('months'));
  const balance = devicePriceHalalas - deposit;
  const installment = Math.floor(balance / months);
  return { deposit, months, balance, installment, last: balance - installment * (months - 1) };
}
function appendRow(label, date, amount) {
  const row = document.createElement('tr');
  [label, date, amount].forEach((value, index) => {
    const cell = document.createElement(index === 0 ? 'th' : 'td');
    if (index === 0) cell.scope = 'row';
    if (index === 2) setMoney(cell, value);
    else cell.textContent = value;
    row.append(cell);
  });
  $('schedule-rows').append(row);
}
const dateLabel = date => `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
function updatePlan() {
  const p = plan();
  const installments = isInstallments();
  $('installments-panel').hidden = !installments;
  $('full-payment').hidden = installments;
  $('summary-term-row').hidden = !installments;
  $('summary-mode').textContent = installments ? 'بالأقساط' : 'الدفع كاملاً';
  $('summary-term').textContent = `${p.months} شهرًا`;
  $('due-label').textContent = installments ? 'الدفعة الأولى' : 'قيمة الطلب كاملة';
  ['summary-due', 'mobile-due'].forEach(id => { setMoney($(id), installments ? p.deposit : devicePriceHalalas); });
  setMoney($('monthly-amount'), p.installment);
  $('plan-caption').textContent = `${p.months} شهرًا · بدون فوائد`;
  $('schedule-rows').replaceChildren();
  const now = new Date();
  appendRow('الدفعة المقدمة', dateLabel(now), p.deposit);
  for (let index = 1; index <= p.months; index++) {
    // Keep each due date in its intended month, including months shorter than today.
    const date = new Date(now.getFullYear(), now.getMonth() + index + 1, 0);
    date.setDate(Math.min(now.getDate(), date.getDate()));
    appendRow(`القسط ${index}`, dateLabel(date), index === p.months ? p.last : p.installment);
  }
}
const scheduleWrap = $('schedule-wrap');
const scheduleFrame = scheduleWrap.parentElement;
function updateScheduleScrollbar() {
  const { clientHeight, scrollHeight, scrollTop } = scheduleWrap;
  const scrollRange = scrollHeight - clientHeight;
  const trackHeight = Math.max(0, clientHeight - 20);
  const thumbHeight = scrollRange > 0
    ? Math.min(trackHeight, Math.max(20, trackHeight * clientHeight / scrollHeight))
    : 0;
  const progress = scrollRange > 0 ? Math.min(1, Math.max(0, scrollTop / scrollRange)) : 0;
  scheduleFrame.style.setProperty('--scroll-track-visibility', scrollRange > 0 ? 'visible' : 'hidden');
  scheduleFrame.style.setProperty('--scroll-up-visibility', scrollRange > 0 && scrollTop > 1 ? 'visible' : 'hidden');
  scheduleFrame.style.setProperty('--scroll-down-visibility', scrollRange > 0 && scrollTop < scrollRange - 1 ? 'visible' : 'hidden');
  scheduleFrame.style.setProperty('--scroll-thumb-height', `${thumbHeight}px`);
  scheduleFrame.style.setProperty('--scroll-thumb-offset', `${progress * (trackHeight - thumbHeight)}px`);
}
scheduleWrap.addEventListener('scroll', updateScheduleScrollbar, { passive: true });
const scheduleResizeObserver = new ResizeObserver(updateScheduleScrollbar);
scheduleResizeObserver.observe(scheduleWrap);
scheduleResizeObserver.observe(scheduleWrap.querySelector('table'));
$('show-schedule').addEventListener('click', () => {
  $('schedule-dialog').showModal();
  updateScheduleScrollbar();
});
form.addEventListener('change', event => {
  if (draftChoices.includes(event.target.name)) scheduleDraft();
  if (event.target.type === 'radio') updatePlan();
});
function fieldError(id, text) {
  $(id).setAttribute('aria-invalid', String(Boolean(text)));
  $(`${id}-error`).textContent = text;
}
function validationError(id) {
  const value = $(id).value.trim();
  if (id === 'full-name') return value.length >= 3 && value.split(/\s+/).length >= 2 ? '' : 'أدخل الاسم الكامل.';
  if (id === 'address') return value.length > 0 ? '' : 'أدخل العنوان الوطني.';
  if (id === 'phone') return /^(?:05\d{8}|(?:\+?966|00966)5\d{8})$/.test(digits(value).replace(/[\s()-]/g, '')) ? '' : 'أدخل رقم جوال سعودي صحيحًا، مثل 05xxxxxxxx.';
  return /^[12]\d{9}$/.test(digits(value)) ? '' : 'أدخل هوية أو إقامة من 10 أرقام تبدأ بـ 1 أو 2.';
}
form.addEventListener('input', event => {
  const input = event.target;
  if (!input.matches('.field input')) return;
  const normalized = input.id === 'address' ? input.value : digits(input.value);
  if (normalized !== input.value) {
    const { selectionStart, selectionEnd, selectionDirection } = input;
    input.value = normalized;
    input.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
  }
  if (input.hasAttribute('aria-invalid')) fieldError(input.id, validationError(input.id));
  $('form-message').textContent = '';
  if (draftFields.includes(input.id)) scheduleDraft();
});
form.addEventListener('focusout', event => {
  if (event.target.matches('.field input')) fieldError(event.target.id, validationError(event.target.id));
});
const fieldIds = ['full-name', 'address', 'phone', 'national-id'];
let submitting = false, submissionPage = 0, navigating = false;
let navigationDeadline, releaseInlineProgress;
function finishHandoff() {
  clearTimeout(navigationDeadline);
  releaseInlineProgress?.();
  releaseInlineProgress = undefined;
}
function resetSubmission() {
  finishHandoff();
  navigating = false;
  submitting = false;
  $('complete').disabled = false;
  form.removeAttribute('aria-busy');
}
window.addEventListener('pageshow', event => {
  if (event.persisted) resetSubmission();
});
window.navigation?.addEventListener('navigateerror', () => {
  if (navigating) resetSubmission();
});
window.addEventListener('pagehide', () => {
  finishHandoff();
  submissionPage += 1;
  void saveDraft().catch(() => {});
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitting) return;
  let firstInvalid;
  fieldIds.forEach(id => {
    const error = validationError(id);
    fieldError(id, error);
    if (error && !firstInvalid) firstInvalid = $(id);
  });
  if (firstInvalid) {
    const key = firstInvalid.value.trim() ? {'phone':'phoneInvalid','national-id':'identityInvalid'}[firstInvalid.id] : null;
    window.storeNotice.show(key || 'required','error');
    firstInvalid.focus();
    return;
  }
  const paymentMode = selected('pay-mode');
  const deposit = isInstallments() ? Number(selected('deposit')) : 0;
  const months = isInstallments() ? Number(selected('months')) : 0;
  if (!['full', 'installments'].includes(paymentMode) || (paymentMode === 'installments' && (![1000, 1500, 2000].includes(deposit) || ![4, 8, 12, 16, 20, 24].includes(months)))) {
    window.storeNotice.show('paymentOptions','error');
    return;
  }
  submitting = true;
  const button = $('complete');
  button.disabled = true;
  form.setAttribute('aria-busy', 'true');
  window.storeNotice.clear();
  releaseInlineProgress = window.storeProgress.inline();
  $('form-message').textContent = '';
  const pageAtSubmit = submissionPage;
  try {
    const result = await window.storeProgress.run(async () => {
      await saveDraft().catch(() => {
        throw Object.assign(new Error('checkout-draft'),{reason:'draft_failed'});
      });
      if (pageAtSubmit !== submissionPage) return;
      return window.storeProgress.request('/place_order.php', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: $('full-name').value.trim(),
          whatsapp: '+966' + digits($('phone').value).replace(/\D/g, '').slice(-9),
          national_id: digits($('national-id').value.trim()),
          address: $('address').value,
          pay_mode: paymentMode, down_payment: deposit, installment_months: months,
          order_key: checkout.orderKey,
          expected_total: checkout.total,
        }),
      }, async response => {
        const order = await response.json();
        if (!response.ok || order.success !== true || !order.paymentUrl) throw Object.assign(new Error('order'),{reason:order.reason});
        return order;
      });
    });
    if (result && pageAtSubmit === submissionPage) {
      navigating = true;
      navigationDeadline = setTimeout(resetSubmission, 20000);
      location.assign(result.paymentUrl);
    }
  } catch (error) {
    navigating = false;
    if (pageAtSubmit === submissionPage) window.storeNotice.orderError(error);
  } finally {
    if (!navigating) resetSubmission();
  }
});
document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => $(button.dataset.close).close());
});
updatePlan();
