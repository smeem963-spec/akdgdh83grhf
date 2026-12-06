# Project architecture

This is an independent Arabic RTL recreation of the public Mayasr storefront. Preserve reference layout, content, imagery, spacing, colors, navigation and interactions. The only requested typography change is Cairo → locally hosted Tajawal. Do not redesign the site or introduce payment/card UI.

## Runtime

- Node.js 24, Express on **Netlify Server**, entrypoint `netlify/server/index.mjs`; no SPA catch-all rewrite or static root index.
- `public/`: images, fonts, reference interaction code, and the independent storefront controllers. `store.css` provides Tajawal; `catalog.css` supplies the requested category breakpoints.
- `content/pages/*.html.br`: immutable public HTML presentation snapshots, keyed by `content/routes.json`. Compressed resources are presentation content, never customer storage.
- `content/snapshots.mjs`, `catalog.mjs`, `categories.mjs`: generated immutable modules imported by the server so deployments include all resources. Run `node scripts/package-content.mjs` after editing snapshots/catalog. `scripts/index-catalog.mjs` indexes category membership from snapshots. `scripts/use-manual-addresses.mjs` records the approved map/manual address adaptation already applied; do not rerun blindly.
- `scripts/import-reference.mjs`: one-time public import utility, not an application endpoint. It reads `/tmp/mayasr-reference.html`; do not run it as part of a deploy or refresh automatically. `scripts/finalize-presentation.mjs` records the typography/persistence transformations already applied; do not rerun blindly because it prepends scripts.
- `db/schema.ts`: Drizzle source of truth. `db/index.mjs`: native Netlify Database adapter. Generate migrations using `npx drizzle-kit generate --name descriptive_snake_case` and let Netlify apply them. Both Drizzle packages require the `beta` tag.
- `public/js/main.js`: reference UI interactions. `persistence.js`: synchronous rendering facade over server-hydrated preferences; all durable writes go to Netlify Database. `store.js`: independent checkout/error controller. `auth.js`: headless Netlify Identity flows. `identity.js`: locally vendored browser ESM distribution of `@netlify/identity` (MIT notices retained).

## Data and security conventions

Persist customer data only in Netlify Database. Never add localStorage or local JSON storage for application state. Immutable catalog/presentation resources are deployed source assets. Anonymous cookie IDs map to private owner UUIDs in `store_visitor_sessions`; never use an unverified cookie directly as a customer owner ID. Authenticated sessions are issued only after Identity verifies a user. Guest carts/preferences/orders are associated with the authenticated account on sign-in. HTML-escape customer content and serialize hydrated JSON safely. Never log secrets, credentials, identity numbers, or customer form bodies.

Prices and totals are derived server-side from the imported catalog. Orders are idempotent and explicitly awaiting payment connection. No gateway is connected; do not create test payments or store card data. Store only the last four identity digits. Changes to an order's status must reflect real actions.

## Known integration boundary

The user explicitly deferred email OTP integration until later. Keep its presentation and explicit unavailable response; do not connect an email service, simulate an OTP, or claim delivery. Password login, signup and password recovery use Netlify Identity, which has been activated. The user chose map selection and manual address entry instead of a national-address subscription. Map search and reverse geocoding call the reference's existing OpenStreetMap/Photon paths directly, without a national-address API or lookup delay. Keep the short address as optional manual input; do not automatically look it up.

## Verification

This environment forbids running build, start, type-check or test commands. Verify edits by reading them; the platform performs automatic build validation. Browser interaction, viewport and payment assertions must not be reported as tested unless actually verified in an authorized environment.
