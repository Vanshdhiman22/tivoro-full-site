# Tivoro

Tivoro's responsive website for website design, digital products and business tools. The frontend uses warm ivory, forest green and terracotta, editorial typography, project previews and accessible motion.

Live website: https://www.tivoro.in/

The main website link opens the Tivoro homepage. It is also available at `/home`; brand links return there from the other pages.

## Project structure

- `frontend/`: authored marketing pages, styles and image assets.
- `src/`: frontend interactions and motion modules.
- `app/`: Next.js page routes, Neon-backed API endpoints and private inbox.
- `server/`: enquiry validation, storage and authorization logic.
- `db/` and `drizzle/`: database schema and migration.
- `tests/`: API and security tests.

## Local development

Use Node.js 22.13 or newer. Install dependencies with `npm install`, then run `npm run dev`. Vercel builds the Next.js app and its server routes.

Copy `.env.example` values into an ignored local `.env.local` file as appropriate. Use a separate local signing secret. Never commit production secrets, customer enquiries, local database state or build output. The private inbox requires the configured owner email and password.

```sh
npm run dev
node --test tests/enquiries.test.mjs
node node_modules/typescript/bin/tsc --noEmit
npm run build
```

## Enquiries

The contact form stores enquiries in Neon Postgres and displays a reference. `/inbox` uses a signed, owner-only Vercel session for search, pagination and enquiry status updates. The career page accepts internship applications, stores application data and optional PDF resumes (up to 1 MB) in Neon, and makes them available at `/inbox/internships`. See [ENQUIRY-SYSTEM.md](ENQUIRY-SYSTEM.md) for Vercel setup and security controls.

`dist/` and `public/` are generated. `design-references/`, `packages/` and the ThreeUI reference notes retain earlier animation experiments; the marketing site is built from `frontend/` and `src/`.
