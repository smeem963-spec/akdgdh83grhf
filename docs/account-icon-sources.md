# Account icon sources

The screenshot was compared with the Android 10.1.2 package for `com.jarirbookstore.JBMarketingApp`, available through the public APKPure archive. The review covered Flutter asset and icon paths, the font manifest and notices, and the repository's earlier storefront SVG and font inventory. The candidate SVGs were rendered locally for visual comparison only.

The application candidates included `ic_new_profile_guest.svg`, `ic_order_number.svg`, `ic_new_language.svg`, and `ic_headphone.svg`, as well as the address and review glyphs. The package included notices for dependencies, such as Font Awesome, but no reuse grant was identified for the matching app SVGs themselves. No artwork, fonts, or application files from that package were added to the storefront.

The account page uses independent vectors for the guest avatar, order box, review star, bilingual tiles and support headset. The login, map pin, moon, chevrons and check use [Lucide](https://github.com/lucide-icons/lucide/tree/main/icons) paths. Lucide's ISC notice is retained in `public/customer-checkout/vendor/lucide/LICENSE` and linked from the account document. The exact app SVGs are not distributed.

## Follow-up: Android 10.1.1 and 10.0.9

The APKPure XAPK download endpoint supplied both releases of `com.jarirbookstore.JBMarketingApp` (version codes `100000468` and `100000460`). The APKCube page returned HTTP 403. Both XAPKs contained an ARM64 native split. The base APKs contained the Flutter `AssetManifest.bin`, `FontManifest.json`, `NOTICES.Z`, `assets/fonts/`, and `assets/icons/`. The icon directories were compared byte-for-byte: the only differences were two added Samsung graphics, not account assets.

| Reference asset | Intrinsic size | Values present in SVG |
| --- | --- | --- |
| `ic_new_profile_guest.svg` | 32 × 32 | `#353B41`, `#ED1C25`, 1.57349-unit stroke |
| `ic_order_number.svg` | 20 × 20 | `#353B41`, `#ED1C25`, 1.7-unit stroke |
| `ic_address_book.svg`, `ic_review_rating.svg` | 32 × 32 | `#F8FAFC` surface with 8-unit corner radius, `#353B41`, 1.7-unit stroke |
| `ic_new_language.svg` | 19 × 19 | `#353B41`, 1.33333-unit stroke |
| `ic_headphone.svg` | 20 × 20 | `#353B41`, fill-based silhouette |
| `ic_arrow_down.svg`, `ic_arrow_foward.svg` | 20 × 20; 24 × 24 | `#353B41`, 1.5- and 1.7-unit strokes |

The font manifest listed AvenirArabic weights 300, 400, 500, 600, 700 and 800, alongside Material Icons, Cupertino Icons and Font Awesome. These declarations do not identify which weight or font size the account widget used. Notices for icon libraries did not establish a reuse grant for the matching app SVGs. No Flutter resource, font, or original path data from either package was published.

The storefront kept Tajawal and used the confirmed icon colors and sizes to calibrate its independently drawn and already licensed vectors. A shared 32-pixel icon column aligned the six labels without enlarging the smaller glyphs. Intrinsic asset measurements were not treated as on-screen Flutter layout measurements: the storefront title size, text weights, card geometry, spacing and alignment were web design choices, not measurements of the running Android app.

The Android Emulator rejected the ARM64 system image on the x86_64 host. An x86_64 Android 11 image advertising ARM64 translation was tried without KVM. It became reachable through ADB, but did not finish booting in time to install and open the app. There was no connected physical device. No live account layout, mobile comparison, or browser interaction was verified.

## Account refinement: November 27, 2026

The supplied mobile images were compared with the two-version asset inventory above and the separate Jarir web storefront inventory. The web artwork does not establish an exact match or a reuse grant for the app assets. Fresh requests for both archived XAPKs returned HTTP 403, so no new package extraction was possible. The login icon’s exact app asset filename remains unverified. No original guest avatar, login, order, address, review, language, support, or arrow asset was installed. The existing artwork remained in place; only its presentation was adjusted, including the login direction and arrow styling.

The country flags in the language sheet are separate from the account icons. The unchanged Saudi and US flags are the `sa.svg` and `us.svg` entries from `lipis/flag-icons` v7.5.0 (`flags/4x3/`), with the upstream MIT license kept alongside them.

## Repeatable package audit

Run `python3 scripts/index-account-reference-assets.py --output /tmp/account-reference path/to/jarir.apk path/to/jarir.xapk` with local APKs or XAPKs. The tool reads the base and split archives without installing the app. It indexes graphics, drawable and layout XML, fonts, both manifest formats, JSON and notice paths. It records SVG dimensions, colors, stroke widths and path fingerprints, and checks an allowlist of relevant literals in `libapp.so`. The JSON scan includes Arabic and English tokens rather than just matching filenames. Open `preview.html` locally to see account candidates, all SVGs and icon-directory graphics, individual sprite symbols with a `viewBox`, simple Android vectors and font specimens. With the optional FontTools package, the gallery also enumerates Private Use Area glyphs from each available cmap. Resource-dependent vectors and some sprite parts require their original resource context. Keep both generated files outside the storefront repository.

The two Flutter XAPK download URLs for 10.1.1 and 10.0.9 again returned HTTP 403, and the previously downloaded archives were not present. The Aptoide public archive supplied Android 7.9.0. The tool found 1,614 graphics, 359 Vector Drawables, 334 other drawable XML resources and 12 font files in that APK. No `assets/flutter_assets` entries or SVG files were present. Account and order artwork appeared as density-specific PNGs. The language menu vector had a 19 × 19 viewport, the login vector 18 × 18, the support menu vector 10 × 20 and the order arrow 16 × 16. Those findings did not establish an exact visual match or reusable provenance for the current Flutter account icons. No assets from the APK were added to the storefront.

## Recovered Flutter packages

An alternative APKPure download domain (`d.apkpure.net`) supplied 10.0.9 (100000460), 10.1.1 (100000468) and 10.1.2 (100000475). The downloaded 10.0.9 variant contained an ARMv7 split; both later downloads included ARM64. The icon directory contained 247, 249 and 249 resources, including 226, 228 and 228 SVGs, respectively. Only two unrelated Samsung SVGs were added between the first two packages. All shared icon resources were byte-identical across the three versions. A focused browser-rendered contact sheet was inspected against the existing evidence, alongside the full local gallery. Confirmed source files and visually distinct alternatives are separated below.

| Role | Original Flutter asset evidence | Status |
| --- | --- | --- |
| Guest avatar | `ic_new_profile_guest.svg` (32 × 32, 1.57349 stroke); `ic_account_button_light.svg` is a separate 42 × 42 tile | Identified original guest glyph; no reuse grant found |
| Orders | `ic_order_number.svg` (20 × 20, 1.7 stroke, red check) | Identified original glyph; no reuse grant found |
| Address | `ic_address_book.svg` (32 × 32, 1.7 stroke); `ic_address_book_empty.svg` (138 × 137) | Identified original row and empty-state artwork; no reuse grant found |
| Reviews | `ic_review_rating.svg` (32 × 32, 1.7 stroke); `ic_no_reviews.svg` (124 × 113) | Identified original row and empty-state artwork; no reuse grant found |
| Language | `ic_new_language.svg` (19 × 19, 1.33333 stroke); `ic_saudi_arabia_flag.svg` and `ic_english_flag.svg` are separate assets | Identified original row and flag candidates; no reuse grant found for those files |
| Support | `ic_headphone.svg` (20 × 20, filled); `ic_headphone_menu.png`, `ic_help_center.svg` and `ic_new_contact_us.svg` are visually distinct | Identified headset candidate; page-specific use not verified |
| Navigation | `ic_arrow_down.svg` (20 × 20, 1.5 stroke), `ic_arrow_foward.svg` (24 × 24, 1.7 stroke); `ic_arrow_back.svg` is a blue 16 × 16 graphic | Exact files identified; per-screen runtime selection and reuse unverified |
| Sign-in and appearance | `ic_log_out.svg`, `ic_new_logout.svg` and `ic_exit.svg` vary visibly. The app library contains `DarkMode` and `BottomSheet` literals | No independently verified source glyph for the guest sign-in button or both appearance options |

`FontManifest.json` listed Material Icons, Cupertino Icons and three Font Awesome families, in addition to text fonts. The gzip-compressed `NOTICES.Z` included open-source notices for dependencies, not a confirmed grant for the account artwork. A comparison of normalized SVG path fingerprints against the preserved public Jarir web archive found no matches. Requests for ten corresponding icon filenames on the site's SVG path returned HTTP 403. These results identified original files but did not justify copying them into the storefront. No packages, extracted artwork or reference contact sheets were deployed.

The Flutter AOT libraries contained literals for `MyOrders`, `OrderDetails`, `OrderStatus`, `AddAddress`, `EditAddress`, `MyReviews`, `HelpCenter` and `ContactUs`. A literal identifies a candidate feature, not its runtime screen geometry, credentials or behavior. No Android Emulator, ADB device, or hardware virtualization device was available in this run. Authenticated and empty-state layouts on the running Jarir app were not independently measured.
