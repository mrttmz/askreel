---
name: look
description: Designs the channel's profile picture, banner and description. Use for "profile picture", "channel art", "logo", "banner", "profil fotoğrafı", "kapak resmi", or when a new channel needs a look.
---
1. Read `studio/PROFILE.md` and `studio/STATUS.md`. Look at the characters, colours and shared drawing code of the existing videos. If the channel has no name yet, suggest three and ask; say that you have not checked whether they are free.
2. Write `studio/channel/art.html`: one canvas, `window.ART` with the picture names and `window.draw(name)` that sets the canvas size and paints it. Draw everything in code. No existing logos, brands or real people.
   - `profile-1`, `profile-2`, `profile-3`: 800x800, three different ideas, not three colours of one idea. One big, simple subject that reads at 48 pixels, no text, nothing important in the corners because platforms crop to a circle. At least one shows the channel's character, if there is one.
   - `banner`: 2560x1440. Name, slogan and anything important stay inside the middle 1546x423, the part phones show.
3. Run `node tools/art.mjs studio/channel` and look at every picture, also scaled down to 48 pixels. Fix what is unclear once.
4. Write `studio/channel/about.md`: the channel description, at most 80 words, only things that are true.
5. If the owner asked for one change, change only that picture. Keep earlier pictures they liked.
6. Recommend one and say why. The owner chooses in the panel, or you copy the chosen file to `studio/channel/profile.png`. They upload the pictures themselves; the tool cannot do that.
