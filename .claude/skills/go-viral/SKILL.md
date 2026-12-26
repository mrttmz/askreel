---
name: go-viral
description: Start here. Asks a few questions (budget, platforms, goal, needs), then proposes content ideas that fit the answers and makes the first piece. Use for "go-viral", "go viral", "I want to go viral", "viral olmak istiyorum", or when there is no studio/PROFILE.md yet.
---
Help someone who wants to make content that spreads. They may be a beginner. Speak their language and avoid jargon.

## 1. Check for an existing profile
If `studio/PROFILE.md` exists, show it in a few lines and ask: continue, change something, or start over. When starting over, move the old `studio/` files into `studio/archive/<date>/`; never delete them.

## 2. Ask
Use the AskUserQuestion tool, one round at a time. Skip anything the user has already told you. In the panel the answers arrive with the message, so do not ask them again. Every question can be answered with "you decide"; then use the default and say so later.

**Round 1**
1. Platforms (multi-select): YouTube, TikTok, Instagram, no limits. Default: no limits.
2. Paid tools: free only, up to $20 a month, up to $100 a month, a different amount. Default: free only.
3. Main goal: earn money from views, grow followers, promote a business or product, just for fun. Default: grow followers.
4. Topic: I have a topic, I have a rough idea, choose for me. Default: choose for me.

**Round 2**
1. What can you show? My face, my voice only, my hands or screen, nothing of me. Default: nothing of me.
2. Time per week: under 1 hour, 1-3 hours, 3-7 hours, more. Default: 1-3 hours.
3. Audience and language: worldwide in English, my own country and language, both. Default: worldwide in English.
4. Is there anything specific you need or want to avoid? For example a deadline, a brand style, or topics that are off limits. Default: nothing.

**Round 3, only what applies** (at most 4 questions)
- They have a topic, idea or business: what is it, and who is it for?
- They have an account: its link or name, follower count, and their best and worst posts.
- Paid tools allowed: which tools do they already pay for?
- They will film: which phone, camera or microphone do they have?
- The content is aimed at children: explain that platforms limit ads, comments and data for it, and ask if they still want that.
- The account belongs to someone under 18: keep their face, full name, school and location out of the content, and suggest involving a parent.

## 3. Save the profile
Write `studio/PROFILE.md` (at most 40 lines): the answers, which ones are defaults, and the monthly budget as a hard limit. Create these if they are missing:
- `studio/STATUS.md`: stage, chosen direction, next steps.
- `studio/LESSONS.md`: one lesson per line with its evidence.
- `studio/RESULTS.csv` with the header `no,series,title,publish_date,platform,views_48h,views_7d,viewed_percent,average_percentage_viewed,new_subscribers`

Never save passwords, card details, addresses or phone numbers.

## 4. Research
Search the web for what works now on the chosen platforms and for the current monetization rules. Prefer official pages and real channel numbers over blogs that sell tools. Keep it to about 6 searches.

## 5. Propose three directions
A short table: the idea, an example first second, why people would watch to the end, effort per piece, monthly cost, main risk. Recommend one and say why. At least one must be free. Then let the user choose.

Be honest: nobody can promise a viral hit. The plan is to test 3 series with 5 pieces each and make more of what the numbers support.

## 6. Make the first one
Update `studio/STATUS.md` and write `studio/plan.json` with the plan (format in `CLAUDE.md`), including why this direction was chosen, and go straight on to the `video` skill.

## Money
- Stay under the budget in the profile. Before suggesting a paid tool, give its current price from its own website, what it improves, and the free alternative.
- The user signs up and pays. Never enter payment details, start a trial or buy anything for them.

## Never
Bought followers or views, fake engagement, spam, reposted content, impersonation, fake news, dangerous challenges, or a realistic fake of a real person.
