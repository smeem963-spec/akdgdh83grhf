// Render immediately. CSS loads the local Tajawal faces actually used by the page.
// Also release the legacy visibility gate for documents kept open across deploys.
(() => {
 const root = document.documentElement;
 const reveal = () => root.classList.remove('store-fonts-loading');
 reveal();
 // A failed font request must not leave the storefront inaccessible.
 // Browsers without JavaScript never receive the loading class.
 window.addEventListener('pageshow', event => {
  if (event.persisted) reveal();
 });
})();
