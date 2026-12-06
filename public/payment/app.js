const methods = [...document.querySelectorAll('#payment-methods input[type="radio"]')];
const badge = document.querySelector('#card-brand-logo');
const status = document.querySelector('#card-brand-status');
let displayedMethod;

export function setPaymentBrand(brand) {
  const method = methods.find((option) => option.value === brand);
  for (const option of methods) option.checked = option === method;
  if (method === displayedMethod) return;

  displayedMethod = method;
  badge.replaceChildren();
  badge.hidden = !method;
  if (method) badge.append(method.nextElementSibling.querySelector('img').cloneNode());
  status.textContent = method ? `نوع البطاقة: ${method.getAttribute('aria-label')}` : '';
}

setPaymentBrand(null);

const confirmation = document.querySelector('#complete');
const result = document.querySelector('#payment-result');
confirmation.addEventListener('click', () => {
  result.textContent = 'هذه عملية تجريبية فقط. لم تُنفّذ أي دفعة.';
});
confirmation.disabled = false;

window.addEventListener('pagehide', () => {
  result.textContent = '';
});

const checkoutBack = document.querySelector('.customer-checkout-back');
if (checkoutBack && document.referrer === checkoutBack.href && history.length > 1) {
  checkoutBack.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.back();
  });
}
