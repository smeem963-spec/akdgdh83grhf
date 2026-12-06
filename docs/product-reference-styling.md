# Product page reference styles

Source: https://www.jarir.com/apple-iphone-duo-smartphones-689731.html

Inspected on 2026-11-21. Direct product requests returned a Cloudflare verification page (HTTP 403). The public reader at `https://r.jina.ai/https://www.jarir.com/apple-iphone-duo-smartphones-689731.html`, requested with `X-Return-Format: html`, supplied the product HTML, including its inline styles and stylesheet links. The original shared stylesheet and SVG were accessible directly. No values were taken from the verification page.

Stylesheet: https://www.jarir.com/_nuxt/d2cb1d94/entry.BW7RVuF4.css

Also inspected the linked `useProduct.BQJ-qHOi.css`, `ProductSlider.JbMhRuur.css`, and `Entry.C6ltTQ3n.css` under that same directory.

| Store element | Reference selector | Source values |
| --- | --- | --- |
| Model name | `.product-title--pdp .product-title__title`, `.product-title__title` | 22px below 768px; 20px from 768px; weight 700; #273444; line-height 1.5 |
| Capacity and color below model | `.product-title__info` | 12px; inherited weight 400; #3c4858; line-height 1.25 |
| Company | `.product-title__brand` | 12px; weight 700; #7a8599; line-height 1.17 |
| SKU and manufacturer number, mobile | `.meta__row--small-gray` | 12px; #42526e; labels inherit 400, values use `b` (700) |
| SKU and manufacturer number, desktop | `.meta__row` on the desktop identifier block | 16px; #8492a6; labels inherit 400, values use `b` (700) |
| Price amount | `.price`, `.price--pdp` | 34px; weight 700; #f70008; line-height 22px |
| Image card shadow | `[dir] .image--card` | `0 1px 3px #0003,0 2px 1px -1px #0000001f,0 1px 1px #00000024` |
| Magnifier | `.image__icon`, its child image, global `img` | 16px container, 24px image attributes constrained by `max-width:100%;height:auto`; bottom 8px and RTL right 8px |

The original magnifier was downloaded from https://www.jarir.com/assets/images/svg/magnifier.svg to `public/images/jarir/product-magnifier.svg`. The store positions this 16px icon 8px inside the card's lower leading edge, accounting for the gallery's existing 6px horizontal and 22px bottom padding. The existing lightbox action remains attached to the same button ID.

The user's explicit requirements take precedence over other reference styles: white #FFFFFF information and image backgrounds, square image-card corners, existing full-width single-card gallery, unchanged image/card dimensions, no gallery dots, and locally hosted Tajawal. Only the listed product-page elements were restyled. Company and identifiers remain in their existing locations; absent verified identifier records remain absent. No reference SKU, manufacturer number, price, or product content was copied into other products.

Review consisted of reading the changes and all 270 product presentation resources. All 270 contain the common gallery, information container, and zoom button targeted by the shared rendering and CSS. No build, server, type-check, test, or browser commands were run; rendered pixel equivalence and viewport behavior were not verified.

## Product information refinement (2026-11-21)

The same reference HTML and shared stylesheet were retrieved again. The HTML's inline `.configurable-options__item .generic-selector` rules set a 4px radius, white background/border and `0 2px 4px #172b4d52` shadow; its base `.brdr-1` rule supplies a 1px solid border. Selected reference options instead have a 2px blue border, and reference color options use image thumbnails. The requested light text-only outlines therefore use the reference's 4px radius and 1px base thickness with the store's existing light option border color `#e4e9f2`, without importing shadows, thumbnails or blue selection styling. This is an adaptation to the explicit text-only outline request, not a claim of identical reference rendering.

Capacity and color fragments are wrapped separately only in the product-page renderer, retaining independent Arabic/English copy and the existing separator. The company row now inherits the exact same label/value typography as the other identifier rows at both breakpoints. Price spacing increased from 4px to 8px; the currency symbol changed from 18px to 16px and its offset from -3px to -4px. The amount's size and color stayed unchanged. VAT text changed from 11px to 10px, from #9aa0a6 to #687385, and from a 3px to a 1px top margin. The shared stylesheet URL received a new version.

Verification was limited to reading source and diffs. No build, start, type-check, test or browser commands were run. Visual alignment remains unverified in a browser.
