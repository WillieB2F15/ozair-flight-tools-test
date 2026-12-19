OzAir Flight Tools v0.32.35 DEV-04 — itinerary import correction (development test).
Based on the iPad-validated DEV-03 startup recovery build. Not an operational-release approval.

Fixed: JetInsight summary rows with Pax: TBD were silently omitted because passenger count
had to be numeric. Passenger count is now ignored when matching airport/date pairs.
Recognized summary/detail leg headers are counted and an incomplete itinerary blocks import.
Wrapped summary rows are recovered individually if possible.
No changes to calculation or storage logic, Flight Data Card, manifest identity or startup recovery logic.

Validation: Used the exact PDF.js 3.11.174 reader and the two supplied JetInsight crew itineraries
(GHUYNG and 7IIG7U) and five supplied FltPlan PDFs. DEV-03 reproduced 4 legs. DEV-04 produced
5 legs and 5 uniquely matched logs, including PDK-XNA and UTC date rollover. Tested numeric,
TBD, blank, fractional, and unknown passenger counts, wrapped rows, and missing declared legs.
All inline scripts and service worker parse successfully.
Real installed-device import test remains required.

Use a development/test deployment; do not release to pilots without approval.
Do not clear site data or uninstall existing apps. Verify imported legs and fuel values against
source documents. No user trip data or source PDFs are included in this package.
