# Favorites release consistency audit

The customer reported the old favorites button and page in multiple Android browsers. The discrepancy was not reproduced in this run. No screenshot or video from that affected session was available in the current continuation, and no physical Android device or interactive browser was available.

## Established findings

Read-only requests to the customer domain on 22 November 2026 returned the same presentation release for desktop and Android User-Agent headers. Favorites in Arabic and English contained `data-favorites-design="jarir-reference-v3"`. Favorites links extracted from home, favorites, cart and search targeted `/favorites.php` (the login redirect also referenced this route). The legacy favorites navigation class did not appear in these responses. This is a response-level observation, not a visual or tap-through check. See `http-observations.json`.

The four published favorites/navigation CSS and JavaScript files matched workspace bytes. HTML was private/no-store, and the observed assets required revalidation. The source router excludes favorites from its per-tab HTML cache and fetches fresh HTML before committing navigation. It reloads the whole document if the release or script URLs change. BFCache restoration also requests reconciliation. No Service Worker registration was found in the inspected application sources; registrations on a customer's device were not accessible.

A concrete release-coherence defect was found: the published HTML used the hardcoded fallback `20261122-favorites-navigation-4` rather than a unique deployment identity. Separate deployments could retain identical asset URLs and evade the router's release comparison. This does not establish that caching caused the customer's exact symptom, especially given the multiple-browser report.

## Targeted correction

The platform build now generates an imported release module from a sorted SHA-256 digest of public presentation assets, server presentation sources and immutable content. The generator excludes its own output, reads no environment values, and handles no customer state. A change to those inputs changes the shared stylesheet/script query version and root release marker automatically. Existing router behavior then requires a fresh document across releases. This removes reliance on runtime deployment environment variables or manually bumped fallback numbers. Identical presentation inputs deliberately retain the same fingerprint.

Mutable root and translated CSS paths explicitly require revalidation. Content-hashed presentation CSS retains its existing immutable policy. No favorites layout, icon artwork, product interaction, database migration or payment code was changed.

## Verification boundary and deployment

Changes were reviewed by reading sources and diffs. No build, start, type-check or test command was run under repository constraints. The configured platform build generates the release module before packaging the server; no independent production deploy was performed in this run. All recorded HTTP observations predate automatic deployment of this change and must not be treated as proof of this correction reaching production.

After platform deployment, the production root and favorites responses need to contain the same `presentation-…` marker and matching asset query versions. Customer-visible verification still requires opening favorites from each visible entry point on desktop and a physical Android device, comparing populated and empty favorites plus the bottom button with the customer's intended reference and supplied recording. If the visual discrepancy remains with the new marker, investigate the actual affected URL, loaded sheets and screenshot rather than attributing it to cache without evidence. The issue remains open.
