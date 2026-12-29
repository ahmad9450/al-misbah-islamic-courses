# Al Misbah Islamic Courses
Cloudflare Workers + modern TypeScript APIs and admin UI. Existing multilingual course pages and images remain intact, compiled for modern browsers.

## Database setup
1. Create a free MongoDB Atlas cluster. Add a database user with read/write permission restricted to the `al_misbah` database. Copy its driver connection URI (encode special characters in the password). Configure Atlas Network Access for Cloudflare Workers according to Atlas/Cloudflare guidance. Shared Workers do not guarantee a fixed egress IP; if using an open network allowlist, use TLS, a strong unique database user/password and least privilege.
2. Create a free Neon PostgreSQL project and database. Copy its TLS-enabled connection string.
3. In the Cloudflare dashboard select **Workers & Pages → al-misbah-islamic-courses → Settings → Variables and Secrets**, and add each as **Secret**:
   - MONGODB_URI
   - DATABASE_URL
   - ADMIN_EMAIL
   - ADMIN_PASSWORD (a unique password of at least 8 characters; 16+ recommended)
   - SESSION_SECRET (a random secret of at least 32 characters; generate locally, e.g. `openssl rand -hex 32`)
   Never add real credentials to GitHub or frontend code. See .env.example for placeholder formats. Cloudflare supplies runtime secrets; no actual .env is necessary.
4. Deploy the Worker from this repo with `npm ci && npx wrangler deploy`. The custom build generates dist; Cloudflare Git integration may execute this automatically.
5. Go to /admin/ and sign in. The panel initializes its Mongo indexes and PostgreSQL tables. Verify a test admission, photo download, status change, and content edit before sharing the form widely.

## Usage
When all five secrets are set, /api/settings enables the online registration form. If the service is unavailable, the form is disabled and offers a retry; it never sends admission details to WhatsApp. Photos are compressed in the browser and stored as BYTEA in PostgreSQL; personal data and admission status live in MongoDB. A UUID links both. Better Auth self-hosted sessions are stored in MongoDB (auth_user and auth_session); HTTP-only session cookies expire after eight hours. Only the owner can sign in, using the existing ADMIN_EMAIL and ADMIN_PASSWORD Cloudflare secrets. No public auth endpoint or student password is required. The owner password is checked server-side against the secret instead of duplicating it in MongoDB, keeping password verification lightweight on Cloudflare Free. Better Auth handles sessions, cookies, expiry and revocation. Admin photo downloads require auth. Homepage image is a separate intentionally public record. No student photos are published publicly. Set a strong unique admin passphrase. Changing SESSION_SECRET, ADMIN_EMAIL, or ADMIN_PASSWORD invalidates previous session cookies. Existing student records are untouched.

The admin panel supports searching and filtering, reviewing admissions, status edits, downloading individual photos, filtered CSV export, configurable headline/description/teacher bio/fee/start date/WhatsApp/announcement/admission availability and hero photo; storage monitor tracks photo bytes. The free storage safety allowance is 800MB of student-photo payloads (database overhead and other service usage still count). Use provider dashboards for actual limits and backups. Before enrolling students, decide retention, deletion workflow and guardian consent requirements. Requests for deletion can be handled via the organizer using Delete application in the student profile; this removes both the photo and student record. The system is designed for later migration to object storage.

## Development
`npm ci`
`npm run build`
`npm run check`
`npx tsc -p tsconfig.browser.json`
`node scripts/auth-test.mjs` (local in-memory session integration test)
`npm run dev`
Local-only: create .dev.vars from .env.example with real test credentials; .dev.vars is ignored. Use non-production databases for tests.

## Observability
Wrangler enables Workers Logs and Traces (100% logs, 10% traces); query string redaction is enabled. Application logs exclude credentials and student details. Inspect Cloudflare Workers > Observability or use `npx wrangler tail` with an authorized session. Free plan quotas still apply.

## Routes
Public: /, /api/health, /api/settings, /api/register, /api/hero-image.
Admin: /admin/, authenticated /api/admin/*.
