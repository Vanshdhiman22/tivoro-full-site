# Tivoro enquiries

The marketing pages remain authored in `frontend/`. A Vinext Worker serves those pages and the enquiry API; Neon Postgres stores submissions. `dist/` and `public/` are generated build output.

- Public form: `/contact`
- Private inbox: `/inbox` (ChatGPT sign-in, existing Site owner only)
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

## Runtime configuration

Production configuration is stored in Sites, never in source. `ADMIN_EMAILS` contains the existing Site owner's account email; `ENQUIRY_TOKEN_SECRET` is a secret signing key. `PUBLIC_SITE_ORIGIN` is the deployed origin. `ENQUIRY_EMAIL_TO` is `tivorosupport@gmail.com`.

**Automatic email alerts are currently off.** Enquiries are stored and available in the inbox. To activate alerts later, connect an email provider by setting secret `RESEND_API_KEY` and `ENQUIRY_EMAIL_FROM` to a provider-verified sender, then redeploy. Do not put an API key in frontend code. The optional provider adapter is covered by mocked tests; no real email delivery has been verified. Replies from the inbox open a draft in the owner's email app for review and manual sending.

## Development and checks

Use Node 22.13+ and the supplied Sites installation/build workflow. `npm run dev` builds the authored frontend and starts the local preview. A local ignored `.dev.vars` can supply a separate signing secret, local origin and `ADMIN_EMAILS=seedy@sites.test` for the official starter's local sign-in. Local authentication simulation is absent from production.

- `node --test tests/enquiries.test.mjs` runs SQLite-backed API/security tests.
- `node node_modules/typescript/bin/tsc --noEmit` checks types.
- `npm run build` builds frontend assets and the Worker.

## Neon setup and existing data

1. Run `drizzle/neon/0000_cuddly_champions.sql` in the Neon SQL editor against the intended database. It creates the capitalized `Tivoro` schema and its tables, which will appear alongside `public` in the Neon database tree.
2. Set the server-only `TIVORO_DATABASE_URL` runtime secret for the Tivoro Sites/Worker app. Never expose it through a `VITE_` variable or commit it. Keep the existing `DB` binding temporarily so the private inbox can read legacy data.
3. Set `PUBLIC_SITE_ORIGIN` to the comma-separated exact form origins, including `https://www.tivoro.in`, `https://tivoro.in`, and the current Sites preview origin.
4. Redeploy. New forms use Neon when the secret is configured; D1 remains available as a fallback until then.
5. Sign in as the configured owner, open `/inbox`, and select **Copy existing data to Neon**. This copies existing enquiries, internship applications, and active rate-limit rows without deleting source rows or overwriting matching submission IDs. Earlier D1 applications have no resume bytes to copy. Confirm the inserted counts and review both inboxes before removing the D1 binding.

The one-time migration endpoint requires both Neon and the old D1 binding, is owner-only, and can be retried. New resume PDFs are size-limited, signature-checked and stored directly in Neon `bytea`, not object storage. Resume downloads require the same owner authorization as the application inbox. Keep production data and connection secrets out of source control.
