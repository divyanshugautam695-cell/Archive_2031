# ARCHIVE 2031 — Secure Master Video Storage Plan

## Current project constraints
The Supabase project is on the Free plan. Do not use its Storage bucket for the final master recording: the Free plan's per-file limit is too small for a typical batch film. Keep Supabase Auth for sign-in and access identity.

## Storage separation
- Identity and release permissions: Supabase Auth + a server-side authorisation check.
- Master video: private object storage in an adult/school-managed Cloudflare R2 account, or another approved private object-storage provider.
- Website: GitHub Pages remains a static frontend. It must never contain storage secrets or a permanent public video URL.

## Proposed object
- Private bucket: archive2031-master
- Object key: master/final-v1.mp4
- Public bucket access: disabled
- Upload: multipart/resumable upload from an authorised organiser workflow
- Playback: short-lived signed URL returned only after server-side release and viewer checks

## Release policy
Target release: 2031-01-01 00:00:00 Asia/Kolkata.

The browser countdown is cosmetic and must not be treated as a security boundary. A server-side endpoint must:
1. Validate the user's Supabase access token with Supabase Auth.
2. Confirm the user is on an approved batch-member allowlist or approved membership table.
3. Compare trusted server time against the release timestamp.
4. Return a short-lived signed playback URL only if both checks pass.
5. Record minimal access/audit information without collecting unnecessary personal data.

Before release, the endpoint must not disclose the object key, bucket contents, signed URL or video bytes.

## Organiser permissions
- Only a designated adult/school-approved archive administrator may upload or replace the master.
- Student viewer access must not imply upload or delete permission.
- Keep credentials in server-side secrets (for example, a Cloudflare Worker secret store), never in GitHub Pages, config.js, client JavaScript, screenshots or public issues.
- Never expose a Supabase service-role key or R2 secret access key in the browser.

## Upload and verification procedure
1. Obtain school approval and appropriate consent for the footage.
2. Export and review one final MP4 master.
3. Record duration, file size, codec and export settings in a private archive log.
4. Upload using multipart/resumable transfer.
5. Verify the uploaded object's size and checksum against the local master.
6. Download or stream-test the object using an authorised private test account.
7. Confirm unauthorised accounts and pre-release requests are denied.
8. Store an independent offline backup and test that backup.
9. Repeat access, billing, account recovery and backup checks at least annually.

## Not configured yet
This repository does not contain R2 credentials, a Cloudflare account binding, a deployed Worker, a batch-member allowlist, or the final video. Those must be configured by the authorised adult/school administrator before enabling upload or playback. Do not pretend the archive is securely released until the end-to-end tests pass.
