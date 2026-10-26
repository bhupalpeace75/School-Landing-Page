# Pathivara Montessori

A responsive Next.js App Router + TypeScript + Tailwind school enquiry funnel for a proposed Montessori-based school in Phungling, Taplejung. No online payments. School enquiries replace physical-product orders and COD language. The original `/checkout`, `/thank-you`, and `/api/order` routes remain.

## Run locally

Use Node.js 22 LTS or newer and npm.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open the Local URL printed by Next.js (normally http://127.0.0.1:3000). For local submission, make `FRONTEND_URL` and `NEXT_PUBLIC_SITE_URL` match the exact origin you use, including `127.0.0.1` versus `localhost`. Without Google/SMTP credentials, the form intentionally returns a clear 503 error and never claims a successful enquiry.

```powershell
npm run typecheck
npm test
npm run build
npm start
```

## School content and fees

- Edit `lib/school.ts` for the name, proposed fees, FAQs, benefits, and testimonials; update contact details in components and environment variables if changing the school email.
- Monthly fee: **NPR 3,500 per child**. Annual fee: **NPR 3,500 per child**, once each year. First month + annual fee estimate: **NPR 7,000 per child**. Confirm the annual amount with the school before public launch; the original brief described it as approximately one monthly fee. No money is due on this site.
- Transport is an interest checkbox, with routes and prices to be confirmed. Discounts, dates, availability, and exact school address have not been invented.
- No reel links were supplied, so there is no reel section.
- Supplied images are converted losslessly to PNG without artificial enlargement. `learning.png` and `classroom.png` are illustrative, not actual school photos; the second is low-resolution source imagery. The other two images promote different schools and are stored in `reference-assets/`, outside the public folder. They are deliberately not presented as Pathivara branding. Replace illustrative photos with licensed actual school imagery before launch.
- Testimonials use the four names and photos supplied by the user, paired with the supplied quotes in order. The third image frames the left person and the fourth frames the right person, as requested. Original photos are preserved; circular framing is handled in CSS. Edit each entry in `lib/school.ts` to update the name, quote, photo, or framing. No verified-review badges or star ratings are claimed.

## Order / enquiry flow

1. A parent selects 1–10 children on the landing page. Only quantity travels in the checkout URL. The product and all fees come from trusted server configuration.
2. Checkout collects parent name, phone, email, exact location, request type, transport interest, and contact consent. No child's name, birth date, or payment data is collected.
3. `POST /api/order` validates the strict Zod schema and origin, rejects large payloads and a bot trap, and applies request limits. It never accepts client-supplied prices or school names.
4. A stable UUID request key is used to look up an existing sheet entry. A payload hash rejects a changed request using the same key.
5. The server appends the enquiry to Google Sheets using `RAW` input (preventing sheet formula injection), then sends the school email and the parent email over authenticated TLS SMTP. Each email's accepted state is saved separately to the sheet.
6. Only after all steps succeed does the API return success and a contact-detail-free receipt. The browser saves that receipt to session storage and redirects to `/thank-you`.
7. On failure, the form stays visible with a clear error. A retry with unchanged details retains the same key, including after reloading the tab. Do not change details after a partial failure; contact the school if corrections are needed. Changed details start a new enquiry.

Thank-you details are a browser receipt, not proof of confirmed enrollment. No public endpoint exposes enquiries by reference. Pending form details live in this tab's session storage for retry and clear after success or when the tab session ends. Avoid using a shared computer for parent details.

## Google Spreadsheet setup

1. Create a private Google Spreadsheet. Use a new tab named `Orders` (or configure another name).
2. In Google Cloud Console, create/select a project and enable **Google Sheets API**.
3. Create a service account, then create and download its JSON private key. Treat this JSON as a secret; do not place it in the source tree or public directory.
4. Set `GOOGLE_SERVICE_ACCOUNT_EMAIL` to `client_email` and `GOOGLE_PRIVATE_KEY` to the entire `private_key` from that JSON. Escaped `\n` newlines are supported. Keep the PEM begin/end lines. Use quotes in `.env.local` as shown in `.env.example`.
5. Share the spreadsheet with the service account email as **Editor**. No broad Google Cloud project role is needed for spreadsheet access.
6. Copy the ID between `/d/` and `/edit` in the Google Sheets URL into `GOOGLE_SHEET_ID`. Set `GOOGLE_SHEET_TAB_NAME=Orders`.
7. Run `npm run setup:sheet`. It creates a missing tab, sets exact headers, freezes and colors the header, adds a filter and status dropdown, and hides technical delivery columns. It refuses an existing incompatible header row. Back up an existing sheet first; the script modifies formatting and the basic filter on the chosen tab.

The first 13 columns match the original requested structure, with service-specific status/payment values:

| Column | Header             | Purpose                                    |
| ------ | ------------------ | ------------------------------------------ |
| A      | Order ID           | Stable enquiry reference                   |
| B      | Date & Time        | Numeric sheet date displayed in Nepal time |
| C      | Customer Name      | Parent/guardian                            |
| D      | Phone Number       | Contact number                             |
| E      | Email Address      | Parent email                               |
| F      | Exact Location     | Parent's location                          |
| G      | Product Name       | Pathivara Montessori                       |
| H      | Quantity           | Number of children                         |
| I      | Price Per Piece    | Monthly fee per child                      |
| J      | Total Price        | First month + annual fee estimate          |
| K      | Payment Method     | Pay at school — no payment collected       |
| L      | Order Status       | New Enquiry                                |
| M      | Notes              | Annual fee and confirmation disclosure     |
| N      | Request Key        | Retry/deduplication key                    |
| O      | Payload Hash       | Detect changed request                     |
| P      | School Email Sent  | pending / sent                             |
| Q      | Parent Email Sent  | pending / sent                             |
| R      | Request Type       | Visit, trial, or admission enquiry         |
| S      | Transport Interest | Optional interest                          |
| T      | Contact Consent    | Agreed                                     |

For manual setup, use these exact 20 headers. Select A1:T, choose **Data → Create a filter**; select L2:L, choose **Data → Data validation → Dropdown**, with `New Enquiry`, `Contacted`, `Visit Scheduled`, `Enrolled`, `Cancelled`. Freeze row 1 through **View → Freeze**. Hide N:Q. Never rename, sort only part of a row, delete, or reorder technical columns during submission. The app reads sheet rows for retry lookup, which suits low-volume admissions; move to a database/queue at higher volume.

## School and parent emails

The school notification goes to `BUSINESS_EMAIL`. The parent receives an enquiry receipt at their submitted email. Both are table-based HTML with inline styles and a text alternative. Admin emails reply to the parent; parent emails reply to `EMAIL_REPLY_TO`, defaulting to `BUSINESS_EMAIL`. Templates live in `lib/email.ts`.

Confirmation emails are configured to send from `bhupal.peace75@gmail.com` using Gmail SMTP (`smtp.gmail.com`, port `587` with STARTTLS). Set `SMTP_PASS` to that Gmail account's app password with two-step verification where supported. A normal Gmail account password is not sufficient. The school notification recipient and customer reply-to address are `bhupal.peace75@gmail.com`. Google may restrict SMTP; a transactional provider's SMTP works with the same implementation. Use an authenticated/verified sending address for `EMAIL_FROM`; a different reply-to address is supported. Configure SPF/DKIM/DMARC with your provider if using a custom domain for delivery.

Required email variables: `BUSINESS_EMAIL`, `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`. Optional: `BRAND_NAME`, `EMAIL_REPLY_TO`. `EMAIL_SERVICE_API_KEY` is included for compatibility with the brief but unused: this build uses SMTP, not an API provider.

## Duplicate protection and production limits

Sheet entries and delivery markers persist across restarts. Process-local locking and rate limiting run by default. For Vercel's concurrent instances, add **both** `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from an Upstash Redis database to enable distributed locks and shared rate limiting. Without Redis, simultaneous identical requests on separate instances can race and create duplicates; do not claim globally atomic submissions. Configure Redis before a public production launch. Lock expiry is 180 seconds; the route has a 120-second maximum duration.

SMTP cannot provide transactional exactly-once delivery: if a provider accepts an email but the connection or sheet marker update fails, a retry can send it again. Stable enquiry IDs make reconciliation possible. Do not delete the saved row when an email fails. Check P/Q for pending deliveries and ask the parent to retry the same form; never set these flags to `sent` unless delivery was accepted or manually handled. SMTP acceptance is not a guarantee of inbox placement. Check spam and provider logs.

The default rate is 12 attempts per IP per 10 minutes. Configure hosting firewall/bot protection for stronger abuse prevention. Redis hashes IP-derived keys and expires them; local counters are process-memory only. Customer data and provider error bodies are never logged. Keep the sheet private and restrict access to staff handling admissions. Choose a retention policy before public collection.

## Test the complete live flow

Automated tests use in-memory adapters and send no real mail. They cover fee calculations, strict validation, normal completion, repeated requests, partial mail failure recovery, sheet failure, and HTML escaping.

After adding real credentials:

1. Use a dedicated test sheet/tab and your own email. Run `npm run setup:sheet`, then `npm run dev`.
2. Choose 2 children: expected monthly total Rs. 7,000, annual total Rs. 7,000, first month + annual fee estimate Rs. 14,000, due today Rs. 0.
3. Submit a complete form with consent. Confirm one row, both email deliveries, `sent` in P and Q, and the thank-you receipt. Verify inbox and spam.
4. Try blank/invalid fields. No row or email should be created.
5. Disable SMTP in the test environment, submit, and verify the page stays on the form. Restore SMTP and retry unchanged details. The existing sheet row should be reused.
6. Verify a network retry and a repeated identical UUID use the same reference. Test concurrency with Redis enabled before launching publicly.

Live verification completed on 26 October 2026 using the private local environment. Both the API test (`PM-244BEF730E2F891D`) and browser test (`PM-4D8BA6A21FFFEBAF`) saved a row and had both emails accepted by Gmail. The browser reached the thank-you receipt. Both test recipients were the school inbox, and both entries are labelled “Please Ignore.” SMTP acceptance does not confirm inbox placement. No real customer's address was used for testing.

Run `npm run check:integrations` to verify Sheets access and SMTP authentication without sending mail. With the server running, `npm run test:live` sends a labelled test to `BUSINESS_EMAIL`; its saved request key makes repeated runs reuse the existing test entry. Delete only the local `test-results/live-order-test.json` if you intentionally want a fresh test and another pair of emails.

The sheet setup reserves formatted empty rows. Enquiries append using `OVERWRITE` into the next available table row, preserving date/currency formatting and avoiding copied header styles. The append API still selects the next row; it does not replace existing enquiries. Service-account and SMTP secrets stay in `.env.local`, which is ignored by Git. Do not copy credentials into this README or `.env.example`.

## Deploy to Vercel

1. Put this project in a private Git repository; keep `.env.local` and JSON keys untracked.
2. Import the repository in Vercel, select **Next.js**, and use the default build (`npm run build`). This project intentionally uses Node.js API routes, not static export or the Edge runtime, because SMTP requires Node TCP support.
3. Add environment variables from `.env.example` in Vercel settings. Set both `NEXT_PUBLIC_SITE_URL` and `FRONTEND_URL` to your exact HTTPS production origin. Add the Google private key with real newlines or escaped `\n`.
4. Add Redis variables for concurrency protection. Ensure your Vercel plan allows the configured route duration, and your SMTP provider permits outbound connections from hosted applications.
5. Deploy, then test a full enquiry on the deployed domain. Set per-environment URLs for preview deployments; a different origin is intentionally rejected. Never place credentials in any `NEXT_PUBLIC_` variable.
6. Confirm the school's actual location, ages, hours, fee schedule, offer dates, photo rights, and testimonial permissions before public launch.

Sites hosting uses Cloudflare Workers, which does not support this Node SMTP implementation. This requested Next.js/Vercel project is provided as local source with a local preview; it has not been published to Sites or Vercel.

Official references: [Next.js route handlers](https://nextjs.org/docs/app/getting-started/route-handlers), [Sheets append API](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/append), [Nodemailer SMTP](https://nodemailer.com/smtp), [Gmail app passwords](https://nodemailer.com/guides/using-gmail).
