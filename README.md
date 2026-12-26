# AskReel

**Answer a few questions, get content ideas that fit you, and let Claude make the videos.**

![The panel: a road map, the steps of a video and your videos on the left, Claude on the right](docs/images/2-working.png)

AskReel is a visual panel that opens in your browser and runs on your own computer, with **[Claude Code](https://claude.com/claude-code) working behind it**. You see your road map, watch each video take shape, and publish it with one button. If you prefer the terminal, everything also works as commands inside Claude Code.

It is for people who want to grow on YouTube, TikTok or Instagram and don't know where to start, or don't have the time to script and edit everything themselves.

> No tool can promise a viral hit. This one helps you test ideas quickly, learn from the numbers and make more of what works.

![You answer and choose, Claude makes and checks the video, you approve and publish, Claude learns from the numbers](docs/images/how-it-works.svg)

## See it in action

This is a real run. The answers were "YouTube, free tools only, nothing of me on screen" and the topic was octopuses. The first video was ready about 15 minutes after choosing a direction.

<table>
<tr>
<td width="72%"><img src="docs/images/3-watch.png" alt="A finished video in the panel, with its title and description ready to edit"></td>
<td><img src="docs/images/example.gif" alt="The finished video: a cartoon octopus whose heart stops while it swims"></td>
</tr>
<tr>
<td>You watch, edit the title and publish (shown here with another video)</td>
<td>The video it made (with sound in the original)</td>
</tr>
</table>

## What you get

- **A road map you can see.** Where you are, what comes next, and why you chose this path.
- **Ideas that fit you.** Your budget, platforms, time and comfort on camera decide what it suggests.
- **Finished vertical videos.** Script, 2D animation, titles and description, made with code on your own computer.
- **A look for your channel.** Profile picture options and a banner that match your videos, drawn in code.
- **A second pair of eyes.** A separate agent watches each video like a first-time viewer and checks the facts.
- **A memory.** It writes down what worked, so the next session starts where the last one ended.
- **A free option.** It always suggests at least one direction that needs no paid tools besides Claude.

It can draw the look of your channel too. These came from one click, for a made-up channel:

![Three profile pictures and a banner with a cartoon octopus](docs/images/4-look.png)

## What you need

- [Claude Code](https://claude.com/claude-code) and a Claude account that can use it
- [Node.js](https://nodejs.org) 22 or newer, [ffmpeg](https://ffmpeg.org) and Google Chrome, used to render the videos
- [Git](https://git-scm.com)

Not sure what you have? Run this in a terminal. Each line should print a version number:

```bash
claude --version
node --version
ffmpeg -version
git --version
```

If one is missing, install it from the links above. Once Claude Code works, you can also ask it to install the rest.

## Quick start

You use the terminal only to start it. Everything else happens in your browser.

**1. Sign in to Claude.** Run `claude` once in a terminal and sign in. Skip this if you already use Claude Code.

**2. Download and start AskReel.**

```bash
git clone https://github.com/mrttmz/viral-studio.git
cd viral-studio
npm install
npm start
```

**3. Answer the questions.** The panel opens at http://127.0.0.1:4747. Pick what fits, skip what you don't know, and press **Find my directions**.

![The question form: platform, budget, goal, what you can show, time and audience](docs/images/1-questions.png)

**4. Choose a direction.** After a few minutes of research, Claude suggests three. Click the one you like and it starts on the first video. You can follow each step on the panel.

**5. Watch and publish.** Click the finished video under **Your videos**. If you want changes, tell Claude on the right: "make the opening faster". To publish, see the next section.

To stop the panel, press Ctrl+C in the terminal. To open it again, run `npm start` in the same folder. On a Mac you can also double-click **AskReel.command** in the folder. Your work is still there.

The panel is in English, with Turkish as an option, and Claude answers in the language you write in.

### Publish

| Platform | How | Setup |
|---|---|---|
| **YouTube** | Uploads from the panel, right away or on a date you choose, and fetches your numbers | Once, about 15 minutes. Press **Set up YouTube**; every step has a button |
| **Instagram** | Press **Instagram** on a video. It opens the site, copies the caption and shows you the file to drop in | None |
| **TikTok** | The same, on TikTok's upload page | None |

![The YouTube setup: six steps, each with a button that opens the right page](docs/images/5-connect.png)

YouTube needs a setup because Google asks for a free key that belongs to you. Instagram and TikTok only allow automatic posting through apps they have approved, so the last click there is yours.

### Prefer the terminal?

Run `claude` in the folder and type `/go-viral`. You can add what you already know, and it will skip those questions:

```
/go-viral TikTok only, I sell handmade candles, I can spend $20 a month
```

## How it works

1. **Questions.** One short form in the panel, or a few rounds in the terminal. Skip any of them and Claude decides.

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
5. **You approve, it publishes.** On YouTube it can upload and schedule the videos you approve and fetch the numbers later. For TikTok and Instagram, it prepares everything and you make the last click.
6. **It learns.** Three series with five videos each. The best one gets more videos, the worst one is dropped.

## Commands

The panel has buttons for the common ones. You can type any of these in its message box too, except `/publish`, `/stats` and `/handoff`, which work in the terminal.

| Command | What it does |
|---|---|
| `/go-viral` | Asks the questions, suggests directions and makes the first video |
| `/video` | Makes the next video. Add your own idea if you have one: `/video Can you outrun an avalanche?` |
| `/look` | Draws profile pictures, a banner and a channel description |
| `/publish` | Uploads the videos you approve to YouTube and schedules them |
| `/stats` | Fetches the numbers and decides what to make next |
| `/handoff` | Saves your progress and, if you want, backs it up to your own private repo |

You can also just talk to it, in any language: "make the opening faster", "here are this week's stats", "I want to change my budget".

## Your data

Your answers, ideas, stats and videos are saved in the `studio/` folder. Git ignores that folder in this repo, so they are not uploaded with it.

To continue on another computer, run `/handoff` and let it set up a **private** repo for `studio/`. On the other computer, clone this repo, clone your private repo into a folder named `studio` inside it, and say "continue where we left off". Finished MP4 files and voice recordings are not backed up this way, so keep your recordings somewhere safe.

The YouTube setup is also written down in [this guide](docs/youtube-setup.md). The keys stay on your computer, outside the repo.

## What the panel can do on your computer

- It listens only on your own computer. Other devices and other websites cannot use it.
- Claude writes files in this folder, searches the web, and runs the video renderer and ffmpeg without asking each time. Making a video means running code that Claude wrote; the drawing part has no internet access and the sound part can only read your `studio/` folder.
- Claude cannot upload, push to GitHub or change the tool itself from the panel. Uploading happens only when you press the button.
- Your personal Claude settings and connectors are not loaded.

What you type is processed by Claude under the terms of your own Claude account.

## Money

- It stays under the budget you set and tells you the free alternative before it suggests a paid tool.
- It never buys anything or enters payment details. You sign up and pay yourself.
- Making videos uses your Claude plan's limits or API credit.

## What it will not do

Buy followers or views, fake engagement, repost other people's content, impersonate anyone, invent facts, or suggest dangerous challenges.

You are responsible for what you publish. Before you publish, check that:

- you own or may use everything in the video, including music, fonts and names;
- it is marked as made for kids if children are its audience, even if you did not plan it that way;
- realistic AI-made scenes and paid promotion are labelled;
- you follow the tax rules of your country once you earn money.

This is general information, not legal advice.

## Privacy

Your data stays on your computer and nothing is sent to the makers of this tool. [PRIVACY.md](PRIVACY.md) lists what is stored if you connect YouTube, and how to delete it.

## Make it your own

Everything is plain text, so you can change it, or ask Claude to change it for you.

| File | What it controls |
|---|---|
| `CLAUDE.md` | The team and the rules |
| `app/index.html` | How the panel looks |
| `app/server.mjs` | What the panel and Claude are allowed to do |
| `.claude/skills/go-viral/SKILL.md` | The questions and how directions are chosen |
| `.claude/skills/video/SKILL.md` | The steps for making a video |
| `.claude/skills/handoff/SKILL.md` | How progress is saved |
| `.claude/agents/producer.md` | How videos are made |
| `.claude/agents/reviewer.md` | How videos are checked |

## If something goes wrong

| Problem | What to do |
|---|---|
| The browser does not open | Go to the address that `npm start` prints |
| "Port 4747 is in use" | The panel may already be open. To use another port: `PORT=4848 npm start` |
| Claude does not answer | Run `claude` in a terminal and check that you are signed in and have not reached your plan's limit |
| The video is not made | Check that `ffmpeg -version` works and Google Chrome is installed |
| YouTube asks you to sign in again | Google ends the sign-in every 7 days. Press **Sign in again** at the top of the panel |

## Contributing

AskReel is open source and **every kind of contribution is welcome**: code, translations, animation tips, bug reports and ideas. Fork the repo, make your change and open a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) shows how, step by step, with good places to start.

If the tool helps you, a star helps other people find it.

## Status

This is an early version, tested on a Mac. If something doesn't work or a question is missing, please open an issue.

## License

[MIT](LICENSE). This is an independent project and is not affiliated with Anthropic, YouTube, Google, Instagram or TikTok. Their names belong to their owners. Your use of YouTube through this tool is subject to the [YouTube Terms of Service](https://www.youtube.com/t/terms).
