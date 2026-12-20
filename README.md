# ARCHIVE 2031 — APS Kota · Class of 2027

A shared digital time capsule: students record individual messages, the organising team edits them into one batch film, and the approved master video is intended to unlock on 1 January 2031 at 12:00 AM IST.

## Current development

The active work is on the separate branch `video-time-capsule`. The live `main` branch is not changed by this work.

- `index.html` — batch archive landing page, countdown, sign-in and locked/player states.
- `organiser.html` — restricted organiser master-video upload portal.
- `approvals.html` — school + student organiser dual-approval page.
- `worker/src/index.js` — Cloudflare Worker API for dual approvals, multipart R2 upload, release checks and byte-range playback.
- `worker/schema.sql` — D1 tables for viewer approvals and master-video metadata.
- `worker/wrangler.toml.example` — deployment template.
- `production/` — recording guide, editing checklist, secure storage plan and administrator deployment checklist.

## Frontend configuration

The public `config.js` contains only the Supabase project URL, public publishable/anon key, release timestamp and an empty `ARCHIVE_API_URL` placeholder. After the Worker is deployed, set `ARCHIVE_API_URL` to its HTTPS origin. Never add a Supabase service-role key, R2 credentials or Worker signing secret to frontend files.

## Secure backend setup

An authorised adult/school administrator must complete `production/ADMIN_SETUP.md` before any real video is uploaded. It covers R2, D1, Worker secrets, dual approvals, upload and release tests. The archive is not live or secure until that deployment and test process is completed.

## Privacy and preservation

Obtain school approval and appropriate parent/guardian consent and student assent before recording identifiable classmates. Explain that the final master is intended for approved batch members. Keep raw clips and consent records out of this public repository. Maintain an independent offline master backup and review account ownership, access, billing and backups annually through 2031.

The countdown is informational. Only the deployed server-side Worker may grant playback after the release time and both required approvals.
