# ARCHIVE 2031 — Recording & Production Guide

## The film we are making
One shared batch time-capsule film for APS Kota, Class of 2027. Students are recorded one at a time. Their clips are assembled in sequence into one master film, with a final group segment if the school approves it.

The website will eventually show one countdown and one master video. Do not upload student clips to the public GitHub repository.

## Before recording
- Obtain school approval and appropriate parent/guardian consent and student assent for every identifiable student.
- Explain clearly that the finished film is intended for the approved batch to watch when it unlocks on 1 January 2031.
- Give each student the option not to participate or to skip a question.
- Choose a quiet, school-approved location and a neutral, consistent background.
- Use landscape framing (16:9) for the master film. Keep the camera at eye level and frame the student consistently.
- Use the same camera, resolution, frame rate and audio setup for all clips where possible.
- Make a short test recording and check that speech is clear before recording the full batch.
- Keep a written running order so every participant is included once and names are spelled correctly.

## Suggested student prompts
Students can choose which prompts they want to answer; these are conversation starters, not a compulsory script.
1. Introduce yourself and say what class life is like for you in 2027.
2. What is one ordinary school moment you hope you never forget?
3. Which friendship, teacher, lesson or experience has made a difference to you?
4. What are you excited or curious about right now?
5. What is one hope or goal you have for 2031?
6. What would you like your future self to remember?
7. If you could send one sentence to the whole batch in 2031, what would it be?

Avoid asking students to disclose private contact details, home addresses, passwords, health information or anything they would not want classmates to hear.

## Clip organisation
Keep raw footage in a restricted organiser-controlled folder, not in a public repository. Use neutral sequence names such as 001_clip.mp4, 002_clip.mp4 and 003_clip.mp4. Keep the name-to-sequence mapping separately and restrict access to authorised organisers. Do not put student names in public filenames or public commit history.

## Editing plan
1. Create a 1920×1080, 30 fps, landscape project (or match the camera's common settings).
2. Place clips in the agreed running order.
3. Trim only accidental starts, long pauses and recording interruptions. Do not change the meaning of what someone says.
4. Use simple cuts or restrained dissolves; avoid flashy effects.
5. Add a short opening title: “ARCHIVE 2031 — APS KOTA · CLASS OF 2027”.
6. Use subtle film grain, restrained warm colour grading and small date/location captions only where approved.
7. Keep music low enough that every speaker remains clear. Use properly licensed or original music.
8. Add a final group sequence only if everyone shown has approved it.
9. Review the complete export with the authorised school/organiser reviewer before upload.
10. Export one MP4 master. Keep the original clips as a separate restricted backup.

## Export target
- Container: MP4
- Video: H.264
- Audio: AAC
- Resolution: 1920×1080 (if the source supports it)
- Frame rate: 25 or 30 fps, matching the source
- Quality: high-quality export; check the final file size before selecting storage

A video under one hour may still be several gigabytes. Do not try to force it under Supabase Free's per-file limit. The Free Supabase project should remain responsible for sign-in/permissions, not hosting the master video.

## Long-term preservation
- Keep at least two independent backups, with one offline copy held by the school/authorised adult.
- Confirm who owns the storage accounts and who can recover them if an organiser leaves.
- Review access, billing, backups and account recovery at least once a year.
- Re-test the release process before 2031.
- Do not promise that any free cloud tier will preserve the video indefinitely.

## Release target
The intended release is 1 January 2031 at 12:00 AM India Standard Time (Asia/Kolkata). The website countdown is informational only. The server must enforce the release time and approved-viewer access; hiding a video player in browser JavaScript is not secure access control.
