# Footer reference measurements — 21 November 2026

The following public responses were read directly, without a browser or a rendered-page measurement:

- https://jarir.com/ — Arabic home page, including server-rendered footer HTML and inline component CSS.
- https://www.jarir.com/sa-en — English home page, including the footer.
- https://www.jarir.com/_nuxt/d2cb1d94/entry.BW7RVuF4.css — shared layout, container and font rules.
- https://www.jarir.com/_nuxt/d2cb1d94/Banners.DFlLWg0h.css — protection banner layout.
- https://www.jarir.com/_nuxt/d2cb1d94/C5TLGD5h.js — entry bundle inspected; footer scroll handler was not found in this bundle. The existing store scroll handler was retained.
- https://wps-media.jarir.com/wp-content/uploads/2026/03/Apple.png — downloaded and visually inspected as an image, not as a rendered web page.
- https://www.jarir.com/assets/images/svg/social/facebook.svg — original social asset inspected; store assets and order were retained.

The initial www home-page request and some alternate paths returned verification pages. `/customer-care/contact-us` and `/about-jarir/company-profile` returned HTTP 403; `/sa-ar/`, `/contacts`, and `/warranty` returned HTTP 404. The successful home pages supplied the actual footer rather than an inferred design.

## Values from the reference CSS

All values below are CSS pixels. Desktop starts at 768px unless stated otherwise.

| Element / reference selector | Mobile | Desktop |
| --- | --- | --- |
| `.page__container` | Max width 1200, inline padding 16 | Same; inline padding 0 at 1200+ |
| `.banner44ColV2-section` | Padding 16, title/content gap 8 | Padding 24 vertically, 16 horizontally |
| `.banner__title` | 18 / 24 line height, weight 800 | 28 / 36, weight 800 |
| `.banner__sub-title` | 12, weight 500, inherited heading line height 1em | 14, weight 500 |
| Title/subtitle group | Gap 2 | Gap 2 |
| `.banner44ColV2` | Four equal columns, gap 16, width 100% | Width 800, gap 16 |
| Card image corners | Radius 16 | Radius 16 |
| `.footer__payment-bg` | Background #eef0f4, padding 24 vertically | Padding 32 vertically |
| `.footer-back-to-top__mobile` | Padding 8 × 16, margin -16 auto 8, radius 24, gap 4 | Hidden |
| Back-to-top label | 12 / 16, weight 900, letter spacing .14 | Visually hidden in the store's single accessible button |
| Back-to-top chevron | 16 × 16 | 24 × 24 |
| `.footer-back-to-top__desktop` | Hidden | 40 × 40, padding 8, radius 72, background #3d4654, top -20 |
| `.footer__social-heading` | 12 / 16, weight 800, #4e4e53, letter spacing .14 | 12 / 16, weight 600, #1b1d20, letter spacing -.2 |
| `.footer__social-link-list--v2` | Centered, gap 8, minimum height 40 | Start aligned, gap 16, minimum height 44 |
| Social tile / icon | 40 × 40 / 24 × 24, radius 8 | 44 × 44 / 24 × 24, radius 8 |
| `.footer__engage-social` | Gap 8, bottom padding 16, bottom border 1px #ced1d8 | Max width 584, no bottom border |
| `.footer__nav` | Background #3d4654, padding 8 × 10 | Padding 16 × 10 |
| `.footer__nav-link` | 11 / 20, weight 800, nowrap | 14 / 20, weight 800 |
| Nav separators | Literal vertical bar, 11 / 20, margin 0 8 | Margin 0 16 |
| `.footer__copyright` | Background #232326 | Reference background #353b41; store keeps requested matte black #232326 |
| Copyright paragraph | 8 / 11, weight 500, padding 10 | 16 / 24, weight 500, padding 16 × 8 |

The mobile button's 32px height follows from its 16px line box and 8px top/bottom padding. Its width is intrinsic to the translated label, a 16px chevron, 4px gap and 32px total horizontal padding. It is not assigned an invented fixed width. Nav height is 36px on a single mobile line and 52px on a single desktop line. Additional wrapped lines naturally increase that height by 20px each.

The reference uses locally served Tajawal for live footer text; the store retains its existing local Tajawal faces. Font assets and `@font-face` declarations were inspected without replacing the store's font distribution.

## Content adaptations and limits

Only footer markup/styles and the footer stylesheet cache version changed. The store retains all prior copy, legal numbers, social assets/order, destinations and unavailable-account behavior. Newsletter and app-download sections from Jarir were not added. Consequently the complete light section has content-dependent height, rather than an asserted matching fixed height for Jarir's additional content. Copyright copy now flows as one paragraph, as in the reference, with both existing translated text fragments retained.

The reference protection cards are complete raster images, including their labels. The Apple card's intrinsic image is 253 × 198. The store uses that aspect ratio, reference grid, gaps, section padding, heading sizes and corner radius with its existing independent SVG artwork. Arabic and English labels now appear together within each card; AppleCare+ appears once. The authorized protection translation is “Authorized Warranty Protection”. Live label sizes and the 28% artwork width are adaptations for bilingual copy, not measurements of embedded raster text. Cards can grow vertically for longer copy instead of clipping or overlapping it.

## Current follow-up

Both supplied mobile screenshots were inspected. The protection area, engagement area, navigation and copyright remain separate full-width sections, with respective backgrounds #f3f2f8, #eef0f4, #3d4654 and #232326. The shared footer wrapper has no background; an 8px white divider separates protection from engagement, following the visible separation in the screenshots. This divider is an adaptation from the supplied image, not a claimed rendered measurement.

The two public CSS URLs above were fetched again successfully during this follow-up. The banner stylesheet reconfirmed four columns, 16px gaps, 800px desktop width and 16px card corners. The Arabic and English home-page responses instead returned verification pages, so fresh inline footer CSS could not be extracted; the prior documented footer measurements were retained. No app-download or subscription sections were added.

Both imported floating WhatsApp buttons and their empty floating wrapper were removed during HTML presentation on all routes before scripts run. The static WhatsApp social tile remains in its requested position. The old inline floating controller exits when its button is absent.

No browser tool or browser executable was available. No build, start, type-check or test command was run. Review consisted of reading successful public HTML/CSS/JS, inspecting the downloaded card image, and reading the final diff and localization flow. Neither a rendered mobile/desktop comparison nor interactive verification on a device was performed. Final visual acceptance remains unverified; source CSS measurements do not prove rendered equivalence.

## Correction after the card sizing change

The protection grid returned to the pre-change 16px gaps, 800px maximum width and 253:198 card aspect ratio. The imposed 128px/160px minimum heights and fixed icon/text grid tracks were removed. Section padding returned to 16px on mobile and 24px on desktop, with the original 8px white divider below. Bilingual labels retained the latest approved wording, regular weight and centered alignment, using compact responsive sizes to fit the reference proportions.

The curved section edges and top border were removed. A separate decorative SVG line now appears above the rectangular protection section; it does not surround the section. The back-to-top and navigation labels changed from local Tajawal Light (300) to Regular (400), retaining their existing font sizes and spacing. The arrow, button background and social tile dimensions were preserved. X received a square-viewBox vector logotype. Footer asset versions were updated.

Verification was limited to reading the source and diff against the prior implementation. No build, start, type-check, tests or browser verification ran. The historical reference measurements above remain source measurements, rather than proof of rendered equivalence.

## Latest footer refinement

The social, navigation and legal areas now share the existing social background (#eef0f4), with dark navigation and legal text for readability. The protection section retained its background, grid, card dimensions, padding and corners. The decorative arc was removed and the existing back-to-top button moved above protection; its white styling, mobile padding and desktop 40px circle were retained, with Medium (500) label weight.

All four protection labels now reserve identical first- and second-language rows, including an empty second row for AppleCare+, so each icon and corresponding text baseline aligns across the cards. Square image boxes retain their shared 28% width and 1:1 ratio. Both label rows use the real local Medium (500) face. The protection heading decreased to 17px on mobile and 26px on desktop, with a calmer gray; its subtitle decreased to 11px and 13px respectively.

Review was limited to reading the edited source and diff. Build, start, type-check, test and browser checks were not run.
