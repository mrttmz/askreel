# Connect your YouTube channel

You do this once. It takes about 15 minutes and is free. Use the Google account that owns the channel.

1. **Create a project.** Open https://console.cloud.google.com/projectcreate, name it `viral-studio` and create it. Check that it is selected at the top of the page.
2. **Turn on two APIs.** Open each page and press Enable:
   - https://console.cloud.google.com/apis/library/youtube.googleapis.com
   - https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com
3. **Set up the sign-in screen.** Open https://console.cloud.google.com/auth/overview and press Get started. App name: `viral-studio`. Use your own email address for both email fields. For the audience choose **External** and leave the app in **Testing**. Then open https://console.cloud.google.com/auth/audience and add the Google account that owns the channel under Test users. Press Save until the address appears in the list.
4. **Create the key.** Open https://console.cloud.google.com/auth/clients, press Create client, choose **Desktop app** and create it. If it asks whether an AI-powered agent will use the key, tick that box. Download the JSON file.
5. **Hand it over.** Move the file to `~/.config/viral-studio/client.json`, or ask Claude to move it from your Downloads folder. Never paste its contents into a chat or put it in a repo.
6. **Sign in.** Run `node tools/youtube.mjs auth`. Choose your channel, not your personal profile, and tick every permission. If Google warns that the app is not verified, that is your own app: continue past the warning.

**Sign in again every 7 days.** Google ends sign-ins of apps in testing after a week. When that happens, run step 6 again. Publishing the app removes this limit, but Google then asks for a public home page and a privacy policy.

The tool can upload videos and read your stats. It cannot delete videos, change the visibility of an uploaded video, or set the channel picture, banner and description. Do those in YouTube Studio. To disconnect it, remove `viral-studio` at https://myaccount.google.com/connections.
