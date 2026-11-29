# Limani Kwande membership integration — deployment

This package contains the public membership application form and Cloudflare Pages Functions API. The private Organisation Hub keeps its existing Supabase sign-in and uses a protected API route to administer the D1 membership register.

## Cloudflare Pages setup

1. Open **Workers & Pages** and select the Pages project serving `limani-kwande-public.pages.dev`.
2. Confirm that its production D1 database binding is named **`MEMBERS_DB`** and points to **`limani-kwande-members`**. Do not create a second database.
3. The existing `membership_applications` table should have the 18 columns in `membership-schema.sql`. The package schema uses `CREATE TABLE IF NOT EXISTS`, so it does not overwrite or replace an existing table.
4. Under Pages project **Settings → Variables and Secrets**, add these production variables:
   - `SUPABASE_URL` — the existing Supabase project URL used by the Organisation Hub.
   - `SUPABASE_ANON_KEY` — the Supabase publishable/anon key used by the Hub. Do not use a service-role key.
5. Deploy the complete website package. The `functions/` folder must remain at the project root so Cloudflare Pages detects both API functions.
6. The public form posts to `/api/membership-application`. The Hub administration endpoint is `/api/membership-applications`.

## Hub setup

1. Build and deploy the updated Organisation Hub package.
2. Add this build-time variable to the Hub build environment:
   `VITE_MEMBERSHIP_API_URL=https://limani-kwande-public.pages.dev/api`
3. Keep the existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` settings. Supabase continues to provide Hub authentication and the other existing Hub modules.
4. The Hub user must have `role = 'admin'` in `public.profiles`. The membership API verifies the signed-in Supabase user and checks that profile before returning applications or accepting changes.

## What is connected

- Public visitors submit membership applications through the website.
- The public Pages Function validates the form and writes to the existing D1 `membership_applications` table.
- The private Hub calls the protected Pages Function using the current Supabase access token.
- Administrators can search and export applications, save administrator notes, approve or reject applications, and refresh the register.
- Approving an application assigns a membership number in the format `LK-YYYY-00001` based on its D1 row ID. It does not process a payment or automatically confirm any fee has been paid.
- Existing Hub modules and Supabase sign-in are retained.

## CORS and deployment domains

The Pages Function currently permits the production Hub origin:
`https://limani-kwande-organisation-hub.limanikwande-admin.workers.dev`

and the public website origin:
`https://limani-kwande-public.pages.dev`.

If either project uses a different production hostname or a custom domain, update the `allowedOrigins` list in `functions/api/membership-applications.js` before deployment.

## Test checklist

1. Deploy the website and confirm the Pages D1 binding and variables are set.
2. Submit a test membership application on the public website.
3. Confirm that a new row appears in D1 `membership_applications` with `status = 'Pending'`.
4. Sign in to the Organisation Hub with an account whose Supabase profile role is `admin`.
5. Open **Membership Applications** and confirm the test application appears.
6. Add an administrator note, approve the test application, and confirm its status and membership number are updated in D1.
7. Delete the test record only after confirming the end-to-end flow, if it is not a genuine application.

## Privacy and security

- Never expose a Supabase service-role key in the Hub or public website.
- The public form collects no identity number.
- Keep membership access restricted to authorised administrators.
- Publish an appropriate POPIA privacy notice and retention/deletion procedure before public launch.
- The proposed membership contribution options shown on the form remain subject to the Organisation's Constitution and General Meeting approval.
