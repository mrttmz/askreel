---
name: stats
description: Fetches the numbers for published videos and decides what to make next. Use for "stats", "how are the videos doing", "sayılar", "izlenmeler nasıl".
---
1. Run `node tools/youtube.mjs stats`. It appends to `studio/STATS.csv`. Numbers not confirmed for 30 days are deleted, as YouTube's rules require; do not copy them elsewhere to keep them. Detailed numbers can lag by two or three days.
2. Compare videos of the same age. The main number is `watched_percent`, then views and new subscribers. Do not judge a video in its first 48 hours, or a series before it has 5 videos.
3. "Viewed vs swiped away" is not in the API. Ask the owner for it from YouTube Studio only when a decision depends on it.
4. Fill in `studio/RESULTS.csv`, add a lesson only if the numbers support it, and update `studio/STATUS.md` and `studio/plan.json`.
5. Tell the owner in a few lines what worked, what did not, and what you will make next.
