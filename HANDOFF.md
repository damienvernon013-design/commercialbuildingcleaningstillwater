# Handoff — commercialbuildingcleaningstillwater

## Status: READY TO LAUNCH

## What was done this session

- Removed a stray empty directory left over from a botched brace-expansion `mkdir` (literally named `{about,contact,...}`) — no content was lost, all real pages already existed under their proper paths.
- Wired up the contact form API:
  - Added `api/submit-lead.js`, a Vercel serverless function that validates form input and forwards leads to the CRM-QM `push_lead` endpoint using a server-side bearer token (`CRM_QM_API_TOKEN` env var — never exposed to the client).
  - Added `forms.js`, loaded on every page with a quote form, handling AJAX submission, UTM capture/persistence, and inline success/error messaging.
  - Updated the three quote forms (`/`, `/contact/`, `/request-a-quote/`) to submit via fetch instead of posting to a dead `/request-a-quote/thank-you/` route, and added a required ZIP field (the CRM API requires `zip`).
  - Email is not collected on any current form; `customer.email` is sent empty to the CRM. Flag this if the CRM rejects leads without an email — the form would need an email field added.
  - `industry` is hardcoded to `23` per the example in the CRM API doc, confirmed with the project owner. The `questions` array is sent empty — there's no documented question_id/answer_id mapping for this CRM account. Square footage and service-type selections are folded into `customer.notes` instead.
- Configured UTM tracking: `forms.js` captures `utm_source` (and the other `utm_*` params, stored for future use) from the landing URL into `sessionStorage` on first page load, so it survives navigation to the form page, and includes `utm_source` in the lead payload.
- Checked the whole site for placeholder/dummy content (lorem ipsum, TODO, dummy phone numbers, example.com, etc.) — none found.
- Verified `sitemap.xml` matches every actual page on disk exactly (no missing or orphaned entries).
- Confirmed no hardcoded secrets, API keys, or tokens anywhere in the committed code — the CRM bearer token lives only in the Vercel environment variable `CRM_QM_API_TOKEN`, referenced via `process.env` in `api/submit-lead.js`.
- Added `.gitignore` (excludes `.env`, `.vercel`, etc.) and `.env.example` documenting the required env var.
- Added `vercel.json` with `cleanUrls`/`trailingSlash` to match the site's existing directory-style URL structure.

## Action required before/at launch

- **Set `CRM_QM_API_TOKEN` in the Vercel project's environment variables** (Production + Preview). The token from the CRM-QM API doc was intentionally not committed anywhere in the repo — it must be added directly in the Vercel dashboard.
- No CLI verification of the Vercel deployment was done in this session (per instructions — repo is already connected to Vercel, deploys automatically on push). Recommend a manual test submission on the live form after the env var is set, to confirm a lead actually lands in the CRM.
- No automated tests exist for the CRM integration (per instructions — testing was explicitly out of scope this session).

## Not done / explicitly out of scope this session

- No test suite for `api/submit-lead.js`.
- No CRM-side verification (question_id/answer_id mapping) — if the CRM team later provides real question codes for sqft/service, `api/submit-lead.js` and the forms can be extended to populate `questions` properly instead of folding that data into `notes`.
