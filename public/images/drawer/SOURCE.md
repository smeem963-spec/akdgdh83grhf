The original menu icons were cropped from the reference screenshot supplied by the store owner on 2026-11-20. No reference-store logo or name was copied.

The cart symbol was also cropped directly from the supplied reference screenshot, with its white background removed, for the cart row below sign-in.


The four primary menu icons now use original SVG files retrieved from Jarir's public assets on 2026-11-20, replacing the screenshot crops in the drawer:

- account.svg: https://www.jarir.com/assets/images/svg/customer-circle.svg
- cart.svg: https://www.jarir.com/assets/images/svg/cart.svg
- heart.svg: https://www.jarir.com/assets/images/svg/wishlist.svg
- support.svg: https://www.jarir.com/assets/images/svg/supporthelp.svg

The public HeaderSideMenu component in https://www.jarir.com/_nuxt/d2cb1d94/CY8N2pCO.js explicitly associates these icon IDs with Login/Register Now, Cart, Wishlist and Support respectively. This bundle was linked by the public HTML returned at https://www.jarir.com/media/logo/stores/1/logo.svg. No login or private resources were used. The downloaded SVG files are preserved unchanged. Monochrome SVGs are displayed as CSS masks using the existing drawer icon color; the account SVG retains its original two-color artwork. The active phone symbol uses `phone.svg`; the language symbol still uses `language.png`. Replaced PNG crops are no longer distributed. Jarir asset rights remain with their respective owner.
