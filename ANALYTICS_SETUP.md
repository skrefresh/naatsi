# NAAT private analytics

## Status
The UI and server-side GA4 read-only reporting bridge are implemented. No analytics credentials or measurement tag are connected. The preview state deliberately shows dashes and an Earth without visitor markers. This is not measured traffic.

## Enable real reports
1. Connect the Google Analytics app connector to supply the public measurement ID.
2. Enable the Google Analytics Data API in the Google Cloud project associated with the service account.
3. Grant the service-account email Viewer access to the GA4 property.
4. Store `GA4_PROPERTY_ID` (numeric property ID, not the measurement ID) and `GA4_SERVICE_ACCOUNT_JSON` using the secure secret form. Never paste the private key into chat or source files.
5. Add consent-aware GA4 pageview tracking and a `naat_search` event with the category only, never raw question text. Register `question_category` as an event-scoped custom dimension. Without those events, search panels have no measurements.
6. Republish after configuration and verify reports against the GA4 property before relying on the counts.

## Administrator access
Create and confirm a real NAAT account, then authorize that exact account as `admin` through a privileged role assignment. New users do not receive administrator privileges, and user-editable profile fields cannot grant them. There are currently no confirmed administrator accounts available for authenticated end-to-end testing.

## Definitions and limitations
- Active users are GA4's rolling 30-minute report, not open tabs.
- Daily unique users follow the GA4 property's timezone.
- Historical users are the available GA4 range, not a reconstructed lifetime total.
- Globe markers represent aggregate country centroids and selected-period user counts. City reports are aggregate names only; no precise locations or personal information are displayed.
- New/returning rate uses GA4 cohort totals, which may not equal a deduplicated distinct-user ratio across cohorts.
- Category reporting requires the custom dimension. Missing category data is shown empty, not invented.
- Presence tracking and optional PostHog are not enabled.
- Existing Hostinger ZIPs are unchanged; the authenticated dashboard requires the full hosted application, not a static ZIP.