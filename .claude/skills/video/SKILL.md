---
name: video
description: Makes a new video, has it reviewed and shows it to the owner. Use for "new video", "next video", "yeni video", "sıradaki video", or when the owner gives a video idea.
---
1. If `studio/PROFILE.md` does not exist, run the `go-viral` skill first. If no idea was given, take the next one from `studio/STATUS.md`.
2. Give the `producer` agent the question, the series and the video number.
3. When it is done, give the `reviewer` agent only the path of the video folder. Do not add your own opinion.
4. If the answer is FIX, have the `producer` make the fixes once, then check the changed frames yourself.
5. Open the video for the owner. Give the title options and any remaining doubts.
6. Update `studio/STATUS.md` and `studio/plan.json`.
