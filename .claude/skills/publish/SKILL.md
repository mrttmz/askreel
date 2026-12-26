---
name: publish
description: Uploads approved videos to the owner's YouTube channel and schedules them. Use for "publish", "upload", "yükle", "yayınla", "zamanla".
---
1. If `node tools/youtube.mjs whoami` fails because of setup or sign-in, walk the owner through `docs/youtube-setup.md`, one step at a time.
2. Take the videos that passed review and are not in `studio/uploads.json`. Each needs a `publish.json`: `title`, `description`, `tags`, `madeForKids` (true if children are the audience, judged by subject, characters and language; if unsure, ask the owner).
3. Show one table for the whole batch: video, title, day and time with time zone. At most 3 a week, on different days, as the profile allows. The owner must have seen the videos. Ask for one yes for the batch, in which they confirm that they have the rights to it and that it follows the YouTube Terms of Service and community guidelines.
4. After the yes, upload exactly that batch: `node tools/youtube.mjs publish studio/videos/<folder> --at <ISO time with zone>`. A changed title, time or video needs a new yes. The very first upload on a new setup uses `--private` as a test if the owner agrees.
5. If an upload fails halfway, check YouTube Studio before trying again, so nothing is posted twice.
6. Give the links and update `studio/STATUS.md` and `studio/plan.json`. Never delete or replace a video.
