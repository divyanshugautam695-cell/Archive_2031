# ARCHIVE 2031 — Adult administrator deployment checklist

This backend is a scaffold. It is not live until an authorised adult/school administrator creates the Cloudflare resources, configures secrets, deploys the Worker and completes the tests below.

## Required Cloudflare resources
1. Create a private R2 bucket named archive2031-master. Do not enable public bucket access or a public custom domain.
2. Create a D1 database named archive2031-db.
3. Apply worker/schema.sql to that D1 database.
4. Copy worker/wrangler.toml.example to worker/wrangler.toml and replace the D1 database ID with the real ID.
5. Deploy the Worker from the worker directory.

## Worker bindings and secrets
The Worker requires:
- R2 binding: ARCHIVE_BUCKET
- D1 binding: DB
- Secret SUPABASE_URL: the project's Supabase URL
- Secret SUPABASE_ANON_KEY: the project's public anon/publishable key (server-side here)
- Secret TICKET_SECRET: a long random secret used to sign short-lived playback tickets
- Secret ARCHIVE_SCHOOL_ADMIN_IDS: comma-separated Supabase Auth user IDs for the school approver account(s)
- Secret ARCHIVE_STUDENT_ORGANISER_IDS: comma-separated Supabase Auth user IDs for the student organiser approver account(s)
- Secret ARCHIVE_UPLOAD_ORGANISER_IDS: comma-separated Supabase Auth user IDs allowed to upload the master video

Use separate school and organiser approver identities. A single account must not be placed in both approval-role lists. Only a school administrator should control the school approver identity. Keep all secrets in Cloudflare's secret store, never in GitHub Pages or config.js.

## Approval model
A viewer is eligible only when the same email address has both school_approved_by and organiser_approved_by set in D1. The Worker validates the Supabase session with Supabase Auth and uses the authenticated account email; it does not trust a user ID or email supplied by the browser. Either assigned approver can revoke their own approval. If either approval is removed, playback is denied.

The POST /api/admin/approve endpoint accepts JSON:
{"email":"student@example.com","action":"approve"}
or
{"email":"student@example.com","action":"revoke"}
The caller's assigned role is determined from the Worker secret lists, not from the request body.

## Upload flow
Only IDs in ARCHIVE_UPLOAD_ORGANISER_IDS may use the multipart upload endpoints:
- POST /api/admin/upload/start
- PUT /api/admin/upload/part?uploadId=...&partNumber=1 (raw part bytes)
- POST /api/admin/upload/complete with {"uploadId":"...","parts":[{"partNumber":1,"etag":"..."}]}

Use multipart chunks of at least 5 MiB (except the final chunk); this project will use 16 MiB chunks. Upload one approved final MP4 only. Do not upload individual student clips to the website or GitHub.

## Playback
- GET /api/archive/status requires a valid Supabase access token.
- POST /api/archive/ticket requires an approved viewer and server time at or after 2031-01-01 00:00 IST.
- GET /video?ticket=... supports byte-range playback for seeking. Playback tickets last 2 hours (enough for the under-one-hour film) and are rechecked against the D1 approval table on every request.
- The Worker never returns a public R2 URL.

## Mandatory tests before using real footage
1. An unapproved test account cannot get a playback ticket.
2. One approval alone is insufficient.
3. Both approvals permit a pre-release status check but not a playback ticket.
4. A revoke by either approver immediately blocks new video requests.
5. Before release, all playback requests are denied.
6. After release, an approved test account can play and seek the test video.
7. A non-organiser cannot start, upload or complete a multipart upload.
8. The R2 bucket is private and has no public object URL.
9. The final master has a separate offline backup and the backup is tested.
10. Test again after any account, domain, Worker or storage change.

## Important
The public GitHub Pages site is a static client. Its countdown is decorative; the Worker is the actual release gate. Keep R2 credentials, TICKET_SECRET and administrator user-ID lists out of the repository. Obtain school approval and appropriate parent/guardian consent and student assent before collecting identifiable student footage. Review the storage account and backups annually through 2031.
