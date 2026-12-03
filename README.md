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
