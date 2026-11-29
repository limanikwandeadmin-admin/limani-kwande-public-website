# Limani Kwande — Public Website

This is a separate, static, multi-page public website package. It does not contain or connect to the private Organisation Hub or Supabase.

## Included pages
- Home (`index.html`)
- About Us (`about.html`)
- Our Communities (`communities.html`)
- Community Profile (`profile.html`)
- Our Programmes (`programmes.html`)
- Our Approach (`approach.html`)
- Impact & Stories (`impact.html`)
- Partners & Donors (`partners.html`)
- Get Involved (`get-involved.html`)
- News & Updates (`news.html`)
- Contact (`contact.html`)

## Preview
Open `index.html` in a browser. All pages share `assets/style.css` and `assets/site.js`.

## Before publishing
1. The supplied Limani Kwande logo is included at `assets/limani-kwande-logo.png` and used in the header and footer.
2. Add authentic, approved photographs of Somerset East, Cookhouse, Pearston and programme activities. Do not use identifiable beneficiary photographs without consent.
3. Verify all contact details and organisational status before launch.
4. Check all pages on mobile and desktop.
5. Publish this as a separate public website project. Do not place private beneficiary, donor or internal management data in this public package.

## Important factual note
The population and age figures shown on the Community Profile page are Blue Crane Route Municipality-wide Census 2022 figures, not town-specific counts.

## Technology
Plain HTML, CSS and JavaScript. No framework, paid service, database, tracking code or online payment integration is required.


## Contact person
Mr Sikhonathi Banzana — Chairman and contact person. Public email: limanihub@outlook.com. Telephone/WhatsApp: 067 487 4759.


## Membership application integration
- Public application page: `membership.html`
- Cloudflare Pages Function: `functions/api/membership-application.js`
- D1 schema: `membership-schema.sql`
- Deployment instructions: `CLOUDFLARE-MEMBERSHIP-SETUP.md`

The form requires a Cloudflare D1 binding named `MEMBERS_DB` before submissions can be stored.

## Connected membership administration
The public application writes to Cloudflare D1 using the Pages Function in `functions/api/membership-application.js`. The private Hub manages applications through `functions/api/membership-applications.js`; it verifies the Hub's Supabase access token and requires `public.profiles.role = 'admin'`. Follow `CLOUDFLARE-MEMBERSHIP-SETUP.md` to configure the existing D1 binding and Supabase environment variables.
