# Custom Checkout

## Customer Page

Checkout proceeds from the cart to `/checkout.php`, then directly to `/payment/?order=…`. The payment page shows the saved amounts only for a pending order owned by the current storefront session, including guest sessions. The standalone `/payment/` example without an order remains restricted to Deploy Preview administrators.

The page is marked as test-only. The card fields are read-only, the brand tiles remain status indicators, and there is no form, provider, network submission, or storage for card data. Confirmation only displays an inline notice that no payment was made; it does not change the order status.

## Local Development Only

The metadata simulator in `docs/payment-dev-adapter.mjs` is outside the public directory and is not imported by the server or storefront. Import it only in a separate local harness. It emits brand and validation metadata and simulates outcomes without inserting card data, sending requests, or changing orders.

To check the brand display on the demo page, use the browser console to import the same version of the page module and pass only a card network identifier:

```js
const { setPaymentBrand } = await import('/payment/app.js?v=8');
setPaymentBrand('mada'); // Switch to 'visa' or 'mastercard', then pass null to clear both displays.
```

## Future provider integration

- Keep demo inputs and demo confirmation out of the live flow. Mount the approved provider's Hosted Fields or secure SDK components inside the `data-payment-mount` elements. The number mount leaves room on the left for the brand badge, outside the hosted field. Configure labels, direction, focus styling, and typography through supported provider options. Do not add native inputs for live payment data or expose field values to the storefront controller.
- From the provider's brand-change event, pass only the confirmed, normalized `mada`, `visa`, or `mastercard` identifier to `setPaymentBrand`. Pass `null` if the number becomes empty or the network is unresolved. The badge and upper indicator update together. For co-badged cards, use the provider's confirmed network or approved network-selection flow; do not infer a network from a card-number prefix.
- Map provider validation metadata to the existing error slots and use safe Arabic messages. Enable live confirmation only after the provider is ready, then use the provider's secure submission flow. Never show a real success based solely on a client event or simulated result.
- On Netlify Server, bind a future payment attempt to the authorized order and use the server-calculated amount. Confirm the provider result on the server, validate webhook authenticity if used, and apply status updates idempotently. Do not log or persist card data. Keep preview and live processing isolated.
- The current payment-page policy blocks network connections and form submissions. When the provider is selected, allow only its documented origins and directives for SDK scripts, hosted frames, and network calls. Keep `form-action 'none'` unless the provider's required flow needs a narrowly scoped exception.
