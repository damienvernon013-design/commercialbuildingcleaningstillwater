# commercialbuildingcleaningstillwater

Static HTML/CSS marketing microsite for Stillwater Building Cleaning, deployed on Vercel with one serverless function for lead capture.

## Structure

- Plain HTML pages, one `index.html` per route, shared `styles.css` at root.
- `forms.js` (loaded on every page with a quote form) handles UTM capture and AJAX form submission.
- `api/submit-lead.js` — Vercel serverless function (Node runtime) that proxies form submissions to the CRM-QM PushLead API. This is the only backend code in the project.
- No build step, no framework, no package.json. Deploys as static output + one API route.

## Lead flow

1. User submits the quote form on `/`, `/contact/`, or `/request-a-quote/` (class `quote-request-form`).
2. `forms.js` intercepts submit, posts JSON to `/api/submit-lead`.
3. `api/submit-lead.js` validates input, builds the CRM-QM `push_lead` payload, and forwards it server-side with the bearer token from `CRM_QM_API_TOKEN`.
4. CRM industry code is hardcoded to `23` (confirmed with project owner — matches CRM-QM account vertical). The `questions` array is intentionally sent empty; sqft/service selections go into `customer.notes` instead, since there is no documented question_id/answer_id mapping for this CRM account.
5. Email is not currently collected on any form; `customer.email` is sent as an empty string.

## Environment variables (set in Vercel project settings, not committed)

- `CRM_QM_API_TOKEN` — Bearer token for the CRM-QM API. See `.env.example`.

## Conventions

- All pages share the same header/nav/footer markup — copy an existing page when adding a new route rather than building from scratch.
- Internal links are relative (`../` for nested pages), so keep new pages at the correct depth.
- Update `sitemap.xml` when adding or removing pages.
