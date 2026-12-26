# Contributing

Everyone is welcome, and small fixes count. You do not need to be a programmer: ideas, wording, translations and bug reports help too.

## Good places to start

- **Translate the panel.** Copy the `en` block in `app/index.html`, translate it and add your language to the switch.
- **Test on Windows or Linux** and report or fix what breaks. The tool was built on a Mac.
- **Improve the videos.** Better rules in `docs/animation-guide.md`, or a clearer `producer` or `reviewer` agent.
- **Add a publishing option** for another platform.
- **Pick an [open issue](https://github.com/mrttmz/viral-studio/issues)**, or open one with your own idea.

For a big change, open an issue first so we can agree on the direction before you spend time on it.

## Open a pull request

1. Press **Fork** on GitHub, then clone your fork and create a branch:

   ```bash
   git clone https://github.com/YOUR-NAME/viral-studio.git
   cd viral-studio
   npm install
   git checkout -b my-change
   ```

2. Make the change and try it with `npm start`. You can ask Claude Code to help.
3. Run `npm test`.
4. Push the branch to your fork and press **Compare & pull request** on GitHub. Say what changed and why. Add a screenshot if it changes how something looks.

## What we look for

- It works without paid tools, and new dependencies are avoided. The panel uses only Node.js.
- The panel stays reachable only from the person's own computer, and nothing is published without their click.
- Text is short, plain and in both English and Turkish. If you don't speak one of them, say so and we will help.
- No fake engagement, reposted content or impersonation.

## Never share

Your `studio/` folder, your Google key file or anything from `~/.config/askreel`. Check screenshots for names and email addresses. Report a security problem without posting the details in public: open an issue that only says you found one, and we will agree on a private way to talk.

By contributing you agree that your work is shared under the [MIT license](LICENSE).
