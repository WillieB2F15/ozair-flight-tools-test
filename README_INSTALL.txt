OzAir Flight Tools v0.32.35 DEV-03 — startup recovery candidate.
TEST ONLY. Not approved for operational deployment.

Based on DEV-02; fuel planning, revision logic, reference data, save/load, card layout and printing unchanged.
Manifest scope, start URL, icons, and storage keys unchanged. The new cache is isolated.
The service worker validates the complete current app before installation, bounds navigation waits,
rejects blank/invalid HTML, uses the verified offline shell, and displays a retry page if unavailable.
It retains earlier caches and never clears localStorage or IndexedDB.

Use a separate test deployment first. A new test origin cannot verify recovery of the existing iPad
installation's data; that requires a controlled same-origin trial after approval and backups.
Do not uninstall the existing app or clear website data. Do not replace the pilot deployment without approval.

Verification: Node service-worker harness passed 17 checks including blank/invalid/truncated responses,
HTTP 503, offline, hung network (3-second timeout), cache failure, missing cache, reconnect,
exact-release installation validation, and retention of previous cache. All application script bodies
are byte-identical to DEV-02 and parse successfully. Manifest identity fields unchanged.
These are simulated fault tests, not real iPad/WebKit tests. The observed iPad failure is not yet confirmed fixed.
