OzAir Flight Tools v0.32.35 DEV-05 — iPad navigation redirect correction (development test).
Based on DEV-04. No changes to application JavaScript, saved trips, calculations,
itinerary import, Flight Data Card, or PWA installation identity.

An installed iPad reported "Response served by service worker has redirections".
The live Cloudflare Pages site redirects /index.html (including query variants) to /.
DEV-04 forwarded the followed, redirected Response to the navigation handler.
DEV-05 fetches the canonical root directly with redirect:error, validates the HTML,
returns a fresh response without redirect history, and sanitizes cached HTML.
The prior timeout, offline recovery, exact-build installation validation and
cache retention safeguards remain in place.

Verified with actual local HTTP 308 redirects: DEV-04 returned a redirected Response;
DEV-05 returned clean HTML for root, index and query variants; rejected an unexpected
redirect and used the verified cache; sanitized redirected cache entries offline.
All previous startup fault harness tests passed and application script bodies are
identical to DEV-04. Actual iPad/installed-PWA verification remains necessary.
No user trip data or source PDFs are included in this package.

Do not clear website data or uninstall the existing app.
If the old installed PWA cannot start online, try launching in Airplane Mode with
Wi-Fi disabled, then restore Wi-Fi while open to allow an update check.
Verify Development v0.32.35 DEV-05 on the Home Menu and confirm saved trip information,
online/offline launches and restart before approving a pilot release.
