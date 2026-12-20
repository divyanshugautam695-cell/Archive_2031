# ARCHIVE 2031 — The Future Self Project

A mobile-friendly, private-first time capsule for the APS Kota Class of 2027.

## First version
- Responsive vintage archive landing page and 1 January 2031 countdown.
- Supabase email magic-link sign-in.
- Private written letters, one per authenticated student.
- Row Level Security: students can read and update only their own entry.

## Setup
1. Create a **new Supabase project dedicated to ARCHIVE 2031**.
2. Run `supabase/schema.sql` in its SQL Editor.
3. In Supabase Authentication → URL Configuration, set the deployed site URL and add it to Redirect URLs.
4. Enable Email authentication.
5. Copy the Project URL and public anon/publishable key into `config.js`. Never use a service_role or secret key in frontend code.
6. Deploy this repository with GitHub Pages (Settings → Pages → Deploy from branch → main → / (root)).
7. After HTTPS deployment, test with two accounts and verify each can access only its own entry. Then generate the QR code pointing to the final Pages URL.

## Not yet enabled
Media uploads, batch-wide browsing, admin tools and automatic 2031 release require additional development and testing.

## Privacy
Get school approval and appropriate parent/guardian consent and student assent before collecting entries, especially from minors. Collect only necessary information. Keep backups, review storage and account ownership annually, and plan a trusted administrator handover for 2031. The QR code is not a security mechanism or a backup. Do not promise permanent storage.
