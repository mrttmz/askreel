# Privacy

AskReel runs on your own computer. The people who make it receive nothing from you: there is no server, no account, no tracking and no advertising.

## If you connect YouTube

AskReel uses YouTube API Services. By connecting your channel you agree to the [YouTube Terms of Service](https://www.youtube.com/t/terms). Google handles your data under the [Google Privacy Policy](https://policies.google.com/privacy).

| What | Why | Where it is kept |
|---|---|---|
| Your Google key and sign-in | To upload and to read your numbers | `~/.config/askreel`, readable only by you |
| Channel name and ID | To make sure uploads go to the right channel | `studio/channel.json` |
| Links to the videos you uploaded | To show them and avoid uploading twice | `studio/uploads.json` |
| Views, likes, comments, watch time and new subscribers of those videos | To help you decide what to make next | `studio/STATS.csv` and `studio/RESULTS.csv` |

The tool uploads only the video you choose, when you press the button. It cannot delete videos or read your private messages.

**Who else sees it.** When you ask Claude about your results, Claude reads the numbers, and Anthropic processes them under the terms of your own Claude account. If you back up your `studio/` folder online, a copy goes there too. Nothing is sold or shared with anyone else.

**How long it is kept.** Numbers that have not been confirmed with YouTube for 30 days are deleted the next time the panel opens. Numbers of a video that is gone from YouTube are deleted at the next update.

## Disconnect and delete

Press **Disconnect** under YouTube in the panel, or run `node tools/youtube.mjs disconnect`. This ends the access at Google and deletes the sign-in, the channel, the video links and the numbers from the folder. Your videos stay on YouTube; delete those in YouTube Studio. Delete copies in your own backups yourself, and notes that Claude wrote from the numbers in `studio/STATUS.md`.

You can also end the access at any time in your [Google account settings](https://myaccount.google.com/connections). To remove the key as well, delete `~/.config/askreel`.

## Instagram and TikTok

The tool only opens their website and copies your caption. It sends them nothing.

## Questions

Open an [issue](https://github.com/mrttmz/viral-studio/issues). Issues are public, so leave out personal details.
