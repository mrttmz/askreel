# Viral Studio

**Answer a few questions, get content ideas that fit you, and let Claude make the videos.**

Viral Studio is a set of instructions, commands and agents **designed for [Claude Code](https://claude.com/claude-code)**. There is no app to install and no server to run: you open this folder in Claude Code and type `/go-viral`.

It is for people who want to grow on YouTube, TikTok or Instagram and don't know where to start, or don't have the time to script and edit everything themselves.

> No tool can promise a viral hit. This one helps you test ideas quickly, learn from the numbers and make more of what works.

## What you get

- **Ideas that fit you.** Your budget, platforms, time and comfort on camera decide what it suggests.
- **Finished vertical videos.** Script, 2D animation, titles and description, made with code on your own computer.
- **A second pair of eyes.** A separate agent watches each video like a first-time viewer and checks the facts.
- **A memory.** It writes down what worked, so the next session starts where the last one ended.
- **A free option.** It always suggests at least one direction that needs no paid tools besides Claude.

## What you need

- [Claude Code](https://claude.com/claude-code) and a Claude account that can use it
- [Node.js](https://nodejs.org), [ffmpeg](https://ffmpeg.org) and Google Chrome, used to render the videos
- Git

If one of these is missing, ask Claude to help you install it.

## Quick start

```bash
git clone https://github.com/mrttmz/viral-studio.git
cd viral-studio
claude
```

Then type:

```
/go-viral
```

You can also tell it what you already know, and it will skip those questions:

```
/go-viral TikTok only, I sell handmade candles, I can spend $20 a month
```

## How it works

1. **Questions.** Two short rounds, plus a third only if it applies to you. You can answer "you decide" to any of them.

   | It asks about | Examples |
   |---|---|
   | Platforms | YouTube only, TikTok only, no limits |
   | Budget | free tools only, up to $20 a month |
   | Goal | earn money, grow followers, promote a business, fun |
   | Topic | yours, or let it choose |
   | What you can show | face, voice, hands or screen, nothing |
   | Time | hours per week |
   | Audience | country and language |
   | Special needs | deadlines, brand style, topics to avoid |

2. **Research.** It looks up what works now on your platforms and the current monetization rules.
3. **Three directions.** Each comes with an example opening, effort, cost and main risk. You choose one.
4. **First video.** The `producer` agent makes it, the `reviewer` agent checks it, and it is fixed once if needed.
5. **You publish.** You upload the video yourself, then bring back the numbers.
6. **It learns.** Three series with five videos each. The best one gets more videos, the worst one is dropped.

## Commands

| Command | What it does |
|---|---|
| `/go-viral` | Asks the questions, suggests directions and makes the first video |
| `/video` | Makes the next video. Add your own idea if you have one: `/video Can you outrun an avalanche?` |
| `/handoff` | Saves your progress and, if you want, backs it up to your own private repo |

You can also just talk to it, in any language: "make the opening faster", "here are this week's stats", "I want to change my budget".

## Your data

Your answers, ideas, stats and videos are saved in the `studio/` folder. Git ignores that folder in this repo, so they are not uploaded with it.

To continue on another computer, run `/handoff` and let it set up a **private** repo for `studio/`. On the other computer, clone this repo, clone your private repo into a folder named `studio` inside it, and say "continue where we left off". Finished MP4 files and voice recordings are not backed up this way, so keep your recordings somewhere safe.

What you type is processed by Claude under the terms of your own Claude account.

## Money

- It stays under the budget you set and tells you the free alternative before it suggests a paid tool.
- It never buys anything or enters payment details. You sign up and pay yourself.
- Making videos uses your Claude plan's limits or API credit.

## What it will not do

Buy followers or views, fake engagement, repost other people's content, impersonate anyone, invent facts, or suggest dangerous challenges.

You are responsible for what you publish. Check each platform's rules, including the ones on labelling AI-made content.

## Make it your own

Everything is plain text, so you can change it, or ask Claude to change it for you.

| File | What it controls |
|---|---|
| `CLAUDE.md` | The team and the rules |
| `.claude/skills/go-viral/SKILL.md` | The questions and how directions are chosen |
| `.claude/skills/video/SKILL.md` | The steps for making a video |
| `.claude/skills/handoff/SKILL.md` | How progress is saved |
| `.claude/agents/producer.md` | How videos are made |
| `.claude/agents/reviewer.md` | How videos are checked |

## Status

This is an early version. If something doesn't work or a question is missing, please open an issue.

## License

[MIT](LICENSE). This is an independent project and is not affiliated with Anthropic.
