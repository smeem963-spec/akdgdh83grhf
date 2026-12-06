# Product comparison reference and implementation

Chrome DevTools Protocol, with a 412 × 915 mobile viewport, received HTTP 403 and a Cloudflare challenge for both public Jarir documents, `/apple` and `/compare`. Neither document contained the comparison components. Live DOM measurements, computed styles and requests made by the feature could not be collected. The screenshots and directly accessible public resources were used together instead:

| Public resource | Evidence |
| --- | --- |
| `/_nuxt/d2cb1d94/CY8N2pCO.js` | Fixed bar markup, count, clear confirmation and link to a separate comparison view. |
| `/_nuxt/d2cb1d94/CAiNKp8w.js` | Product cards, close/remove buttons, ratings, prices, attribute rows and equal-height calculation. |
| `/_nuxt/d2cb1d94/DbT1vefB.js` | Product compare toggle and a distinct active icon. |
| `/_nuxt/d2cb1d94/DGeCZIEo.js` | Ordered, SKU-based selection synchronized via browser storage, a default limit of five, product lookup by SKU, and catalog attribute and specification-family lookups. Request paths were read from the bundle, not observed running in the browser. |
| `/_nuxt/d2cb1d94/compare.B7eBwhF8.css`, `entry.BW7RVuF4.css`, `default.V7z3JJPw.css` (same directory) | RTL spacing, mobile breakpoints, card sizes and shadows, dividers, bar spacing and Tajawal font definitions. |
| `/assets/images/svg/compare-file.svg`, `/assets/images/svg/compare-product.svg`, `/assets/images/svg/compare-product-success.svg`, `/assets/images/svg/close.svg` | Public vector shapes for comparison and close states. |

The store did not import Jarir bundles or use its APIs at runtime. The comparison uses a shared HTML table so long values enlarge the entire row, with a sticky label column and a single two-axis scroll region. It uses the same verified catalog and warranty entries as the product details and the same approved and owner-confirmed legacy reviews. A dash denotes missing recorded values; it is not a substituted specification. The server saves the ordered selection under the current visitor or customer and merges it at sign-in.

The Apple glyph reuses the store's existing Simple Icons asset. The Samsung path comes from Simple Icons 16.0.0 (CC0-1.0), with its view box fitted to the wordmark. Both trademarks belong to their respective owners.
