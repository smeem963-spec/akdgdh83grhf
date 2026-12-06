// Presentation only: the existing cart controller toggles #emptyCart after removal.
export function renderEmptyCart($) {
 $('head').append('<link rel="stylesheet" href="/empty-cart.css?v=5">');
 $('#emptyCart').addClass('ms-empty-cart').attr('aria-labelledby','emptyCartTitle').html(`
  <div class="ms-empty-cart__content">
   <svg class="ms-empty-cart__art" viewBox="0 0 160 150" fill="none" aria-hidden="true" focusable="false">
    <g class="ms-empty-cart__drawing" stroke="#b6bbc0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
     <g class="ms-empty-cart__roll">
      <g class="ms-empty-cart__parcels">
       <g transform="rotate(-9 65 61)">
        <rect x="48" y="24" width="34" height="66" rx="6" fill="#fbfcfd" stroke="#929ba3"/>
        <rect x="52" y="29" width="26" height="54" rx="3" fill="#edf1f4" stroke="#d3d9de"/>
        <path d="M61 32h8" stroke="#929ba3" stroke-width="2"/>
        <path d="m57 58 15-15m-15 25 9-9" stroke="#fff" stroke-width="2.5"/>
        <path d="M62 79h6" stroke="#b6bec5"/>
       </g>
       <g transform="rotate(10 105 56)">
        <rect x="99" y="28" width="14" height="57" rx="5" fill="#e8ecef"/>
        <rect x="92" y="40" width="28" height="31" rx="8" fill="#fafbfc" stroke="#929ba3"/>
        <rect x="96" y="44" width="20" height="23" rx="5" fill="#e8edf0" stroke="none"/>
        <path d="M106 49v7l5 3" stroke="#87939c"/>
        <circle cx="106" cy="56" r="1.5" fill="#dc171f" stroke="none"/>
        <path d="M122 51v7" stroke="#929ba3" stroke-width="2"/>
       </g>
      </g>
      <path d="M26 72h106l-8 33a9 9 0 0 1-9 7H48a8 8 0 0 1-8-6Z" fill="#f5f6f7"/>
      <path d="m43 73 10 38m14-30 5 22m17-22v22m18-22-5 22M35 91h91" stroke="#d4d8dc"/>
      <path d="m125 104 13-55q1-6 7-6h6M55 112l-2 6q-1 5 6 5h59"/>
      <path d="M145 43h7" stroke="#dc171f" stroke-width="2.8"/>
      <g class="ms-empty-cart__wheel ms-empty-cart__wheel--back">
       <circle cx="62" cy="133" r="8" fill="#eef0f2" stroke="#aab2b9"/>
       <circle cx="62" cy="133" r="2.5" fill="#dc171f" stroke="none"/>
       <path d="M62 127v1m0 10v1m-6-6h1m10 0h1" stroke="#c4cbd0"/>
      </g>
      <g class="ms-empty-cart__wheel ms-empty-cart__wheel--front">
       <circle cx="113" cy="133" r="8" fill="#eef0f2" stroke="#aab2b9"/>
       <circle cx="113" cy="133" r="2.5" fill="#dc171f" stroke="none"/>
       <path d="M113 127v1m0 10v1m-6-6h1m10 0h1" stroke="#c4cbd0"/>
      </g>
     </g>
    </g>
   </svg>
   <h2 id="emptyCartTitle" class="ms-empty-cart__title">سلة التسوق فارغة</h2>
   <p class="ms-empty-cart__description">أضف منتجًا لتبدأ.</p>
   <a class="ms-empty-cart__browse" href="/">تصفح المنتجات</a>
  </div>`);
 const cartLink=$('.home-bottom-nav__item[href="/cart.php"]');
 if(cartLink.length){
  $('.home-bottom-nav__item').removeClass('is-active').removeAttr('aria-current');
  cartLink.addClass('is-active').attr('aria-current','page');
 }
}
