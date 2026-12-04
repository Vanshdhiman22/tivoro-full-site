# Tivoro enquiries

The marketing pages remain authored in `frontend/`. Next.js serves them on Vercel, and Vercel Node.js route handlers serve the enquiry API. Neon Postgres stores submissions directly; no Cloudflare Worker or external API proxy is used.

- Public form: `/contact`
- Private inbox: `/inbox` (email/password sign-in, restricted to configured owner emails)
- Form session: `GET /api/enquiries/session`
- Submission: `POST /api/enquiries`
- Owner list/search: `GET /api/inbox/enquiries`
- Owner status update: `PATCH /api/inbox/enquiries/:id`

## Internship applications

- Public application page: `/career`
- Storage: Neon Postgres tables `enquiries`, `enquiry_limits` and `internship_applications`
- Optional resume: PDF stored in `resume_data` (`bytea`), maximum 1 MB; downloads require owner authorization
- Owner review: `/inbox/internships` (same owner authorization as the project inbox)
- Application submission: `POST /api/internship-applications`

The career form uses the existing signed form session and database rate-limit table. Server validation, same-origin checks, a honeypot, request size limits and duplicate-submit protection run before an application is stored. Applications include a recorded consent timestamp and can be marked new, reviewed or archived in the private inbox. Applicants may optionally attach a PDF resume (up to 1 MB) or provide an HTTPS portfolio link.

Submissions are validated on the server and saved before any optional notification. A confirmed submission displays a reference. Signed, cookie-bound form sessions, same-origin checks, a honeypot, request size limits and rate limits protect the form. Duplicate retries reuse the same reference. Private routes authorize each request and disable caching. Archiving changes status; it does not delete a record.

## Vercel configuration

In Vercel Project Settings → Environment Variables, add these for Production (and Preview if needed):

- `TIVORO_DATABASE_URL`: Neon connection string, marked sensitive. This app uses the quoted `Tivoro` schema.
- `ADMIN_EMAILS`: comma-separated email addresses allowed into the private inbox.
- `INBOX_ADMIN_PASSWORD`: a long, unique password for those inbox users.
- `ENQUIRY_TOKEN_SECRET`: a random signing secret, at least 32 characters.
- `TIVORO_ALLOWED_ORIGINS`: `https://www.tivoro.in,https://tivoro.in` (add Vercel preview origins if testing the forms there). This is a non-sensitive Config value, not a Secret.
- `ENQUIRY_EMAIL_TO`: `tivorosupport@gmail.com`.

Save the variables and redeploy; Vercel applies environment variable changes to new deployments. Do not use `NEXT_PUBLIC_` on any of these secrets.

**Automatic email alerts are currently off.** Enquiries are stored and available in the inbox. To activate alerts later, connect an email provider by setting secret `RESEND_API_KEY` and `ENQUIRY_EMAIL_FROM` to a provider-verified sender, then redeploy. Do not put an API key in frontend code. The optional provider adapter is covered by mocked tests; no real email delivery has been verified. Replies from the inbox open a draft in the owner's email app for review and manual sending.

## Development and checks

Use Node 22.13+ with `npm install`, then `npm run dev`. For local use, set values in an ignored `.env.local`; include `http://localhost:3000` in `TIVORO_ALLOWED_ORIGINS`.

- `node --test tests/enquiries.test.mjs` runs SQLite-backed API/security tests.
- `node node_modules/typescript/bin/tsc --noEmit` checks types.
- `npm run build` builds the frontend and Vercel-ready Next.js routes.

## Neon setup and existing data

Run `drizzle/neon/0000_cuddly_champions.sql` in the Neon SQL editor. It creates the capitalized `Tivoro` schema and the application tables. New submissions write directly to Neon. Existing records in the retired D1 database are not copied automatically; export those records before removing access to the old database if you need to retain them. Resume PDFs are size-limited, signature-checked and stored in Neon `bytea`. Downloads require the same owner authorization as the application inbox. Keep production data and connection secrets out of source control.
