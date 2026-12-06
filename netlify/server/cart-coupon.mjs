import { and, eq, lte, sql } from 'drizzle-orm';
import { cartCoupons, coupons } from '../../db/schema.ts';

export const activeCoupon=sql`${coupons.startsAt} <= now() AND (${coupons.expiresAt} IS NULL OR ${coupons.expiresAt} > now())`;

export async function qualifyingCoupon(connection, owner, subtotal, code) {
 const query=code
  ? connection.select({coupon:coupons}).from(coupons)
  : connection.select({coupon:coupons}).from(cartCoupons).innerJoin(coupons,eq(cartCoupons.code,coupons.code));
 const [match]=await query.where(and(
  code ? eq(coupons.code,code) : eq(cartCoupons.sessionId,owner),
  lte(coupons.minimumSubtotal,subtotal),
  activeCoupon,
 ));
 return appliedCoupon(match?.coupon,subtotal);
}

export function appliedCoupon(coupon,subtotal){
 if(!coupon||subtotal<coupon.minimumSubtotal)return null;
 const amount=coupon.kind==='percent'?Math.round(subtotal*coupon.amount/10000):coupon.amount;
 const discount=Math.min(subtotal,amount);
 return discount>0?{code:coupon.code,discount,percent:coupon.kind==='percent'?coupon.amount/100:null}:null;
}

export function renderCartCoupon(cart, language) {
 const english=language==='en', code=cart.coupon?.code||'';
 const title={ar:'هل لديك كود خصم؟',en:'Have a discount code?'};
 const placeholder={ar:'أدخل كود الخصم',en:'Enter discount code'};
 const apply={ar:'تطبيق كود الخصم',en:'Apply code'};
 const remove={ar:'إزالة كود الخصم',en:'Remove code'};
 const localized=copy=>copy[english?'en':'ar'];
 const icon=(name,size)=>`<img class="cart-coupon-${name}" src="/images/jarir/coupon-${name}.svg" width="${size}" height="${size}" alt="" aria-hidden="true">`;
 return `<section class="cart-coupon" data-no-translate>
  <button class="cart-coupon-toggle" type="button" aria-expanded="false" aria-controls="cart-coupon-panel">
   ${icon('discount',32)}<span data-title-ar="${title.ar}" data-title-en="${title.en}">${localized(title)}</span>${icon('add',21)}${icon('minus',21)}
  </button>
  <div class="cart-coupon-panel" id="cart-coupon-panel" inert>
   <div class="cart-coupon-clip">
    <form class="cart-coupon-form" data-code="${code}" data-apply-ar="${apply.ar}" data-apply-en="${apply.en}" data-remove-ar="${remove.ar}" data-remove-en="${remove.en}">
     <div class="cart-coupon-field">
      <input name="code" type="text" maxlength="64" autocomplete="off" autocapitalize="characters" enterkeyhint="go" spellcheck="false" data-placeholder-ar="${placeholder.ar}" data-placeholder-en="${placeholder.en}" aria-label="${localized(placeholder)}" placeholder="${localized(placeholder)}" value="${code}"${code?' readonly':''}>
      <button type="submit"${code?'':' disabled'}><span class="cart-coupon-button-label">${localized(code?remove:apply)}</span><span class="cart-coupon-spinner" aria-hidden="true"></span></button>
     </div>
    </form>
   </div>
  </div>
 </section>`;
}
