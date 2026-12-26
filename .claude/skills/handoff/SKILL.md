---
name: handoff
description: Saves what we know so work can continue on another computer. Use only when the owner asks, with "handoff", "devret", "kaydet" or "kapatıyorum".
---
1. Rewrite `studio/STATUS.md`: what is done, what is half done, what is next, which decisions were made.
2. Add new lessons to `studio/LESSONS.md` if they rest on numbers or on something the owner said.
3. **Private data.** If `studio/` is its own git repo with a remote, the owner starting this skill is approval to commit there and push to that remote. Check the diff for passwords and keys first. If it has no repo yet, explain that the data exists only on this computer and offer to set up a private one. Confirm with the owner that it is private before the first push.
4. **The tool itself.** If files outside `studio/` changed, show a short summary and ask before committing or pushing, because that repo is public. Check for private names, email addresses, employer details and local paths.
5. Commit messages are one short line in English with no attribution. Never force push. On a conflict, stop and ask.
6. Say in one or two sentences what was uploaded and what was not. Voice recordings and MP4s are not in git.
