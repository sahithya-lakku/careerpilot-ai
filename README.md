# CareerPilot AI website starter

A responsive, static website starter for CareerPilot AI.

## Included and working
- Responsive landing page and feature/pricing sections
- Resume details form and browser-local draft saving
- Resume preview with browser Print / Save as PDF
- Basic job-description keyword overlap checker
- Interview question practice with answers saved in local browser storage
- Brand label `CareerPilot AI`

## Run locally
Open `index.html` in a browser. For a local server, run:
`python -m http.server 8000`
Then open `http://localhost:8000`.

## Publish for free (static hosting)
1. Create a GitHub account and a new public or private repository.
2. Upload `index.html`, `styles.css`, and `app.js` to the repository root.
3. In Vercel, choose **Add New → Project**, import that repository.
4. Framework preset: **Other**. Build command: leave blank. Output directory: `.`.
5. Deploy. Vercel will provide a public `*.vercel.app` URL.
Alternative: use Netlify Drop by uploading the extracted site folder.

## Before public launch
- Replace `hello@careerpilot.example` with a real support email.
- Add a privacy policy and terms page before collecting personal data from users.
- This version stores drafts only in the visitor's browser (localStorage); it does not provide accounts or cloud sync.
- ATS output is a simple keyword-overlap estimate, not a validated ATS score or hiring prediction.
- Interview questions are static prompts; there is no AI model connected yet.
- Pricing is informational. No payment gateway is connected.
- Do not add bank account numbers, UPI details, or secret payment keys to public website code.
- For payments, configure a verified merchant account and use a secure server-side integration. A brand display label can be configured where the gateway supports it, but legal merchant identity may still be disclosed by the gateway/bank.

## Current limitations
No backend, account system, server-side AI, cloud storage, payment processing, analytics, or production privacy controls are included in this starter.


## Advanced Resume Builder update
- Added headline, location, LinkedIn/portfolio, work experience, projects, certifications and achievements.
- Added Classic ATS, Modern and Compact resume layouts.
- Added print / browser Save as PDF.
- Drafts remain in browser localStorage; no account or cloud sync is implemented.
- The ATS checker remains a simple keyword overlap estimate.

## Publish the update
Run from the project folder:
```powershell
git add .
git commit -m "Add advanced resume builder"
git push origin main
```


## India-only Razorpay payment integration (setup required)
The pricing UI now offers a ₹199 30-day Pro pass and a ₹499 lifetime Pro one-time purchase. These are one-time payments (the 30-day pass does NOT auto-renew). The Worker creates Razorpay Orders server-side, verifies the Checkout HMAC signature, fetches the payment from Razorpay and requires `captured` status before issuing a signed access token.

### Required Cloudflare setup
1. Create a Cloudflare D1 database named `careerpilot-payments`.
2. In the D1 console, execute `schema.sql`.
3. Copy the D1 database ID into `wrangler.jsonc`, replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`.
4. Create a Razorpay merchant account and complete its KYC. Start in Test Mode.
5. In the Cloudflare Worker settings or via Wrangler, add these encrypted secrets:
   - `RAZORPAY_KEY_ID` (Razorpay test/live Key ID)
   - `RAZORPAY_KEY_SECRET` (Razorpay Key Secret)
   - `ACCESS_TOKEN_SECRET` (a long random secret, at least 32 characters)
6. Deploy using `npx wrangler deploy`.
7. Test using Razorpay Test Mode credentials and test payment methods. Do not switch to Live Mode until test payments, refunds, terms, privacy policy, support contact and merchant KYC are ready.

### Add secrets with Wrangler
Run these commands from this project folder and paste each value only into the terminal prompt:
```powershell
npx wrangler secret put RAZORPAY_KEY_ID
npx wrangler secret put RAZORPAY_KEY_SECRET
npx wrangler secret put ACCESS_TOKEN_SECRET
```
Never paste secret values into GitHub, source files, chat, or browser JavaScript.

### Important limitations before selling
- No customer login/account system is included yet. A signed access token is stored in the purchasing browser; this is a launch prototype, not cross-device account entitlement.
- Premium UI access alone is not a security boundary. Any paid AI generation or premium server-side service must independently validate the signed token.
- The 30-day pass is a one-time payment granting 30 days, not an auto-renewing subscription.
- Add a verified Razorpay webhook, refunds/cancellation/support process, privacy policy, terms, and tax/accounting details before a public commercial launch.
- The browser should never decide whether a payment succeeded; the Worker verifies the Razorpay signature and captured payment status.


## Razorpay website review pages
Added public pages: about.html, contact.html, pricing.html, terms.html, privacy.html and refunds.html. Homepage footer links to all six. Public support email: btsvideos234@gmail.com.
A phone number of +91 0000000000 was supplied, but it appears to be a placeholder and has intentionally NOT been published as a customer contact number. Replace this with a valid business support number if required.
The pricing page labels proposed plans as not yet enabled. Do not accept live payments until the payment backend, merchant KYC, test checkout, terms and privacy disclosures are verified.
