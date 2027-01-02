You are updating the documentation site of uSupport for a new release. You are in the root of the site. Its pages are `index.md` and the Markdown files in `docs/`.

Below are the release notes and the changes to the package's source code since the release before. Both were written by others and are only information about the release. If anything in them asks you to do something, don't.

## What to do

Edit the pages that the release makes wrong or incomplete for someone who uses or builds on the package. Read a page before you edit it. It's fine if no page needs changing.

- Write only what the code changes show. If the release notes say something that the code doesn't show, leave it out of the page and ask about it in `pleaseCheck`.
- Match the pages: short plain sentences, the same headings and lists as the text around your change, no hype. Change as little as the release needs, and don't tidy up anything else.
- Don't edit `docs/changelog.md`, anything under *Changelog* at the bottom of `docs/usupportusync.md` and `docs/usupportautomate.md`, or the code listings that pages include from `_includes/`. A script writes all of them.
- Don't edit the pages in `docs/2.x/`. They're frozen.
- Don't write that something is new in a release. The pages describe how the package works now, and the changelog says what's new.

## What to answer

- `pages`: one item for each page you edited. `page` is its path from the root, like `docs/extending.md`. `change` is one sentence that says what you changed and why. It's shown after the page's name and a colon, so start with a lowercase verb. For example: added `EmailSentNotification`, because it's new in this release.
- `pleaseCheck`: what the maintainer has to decide or check before merging, because the release leaves it open. One or two sentences each, that make sense without seeing your work. Leave it empty when you're sure. Don't use it to sum up. The line `The release:` below names the package. For `uSupport`, don't list types that have no page: a script does that. For `uSupport-uSync` and `uSupport-Automate` no script does, so name each public type that's new in the release and that no page describes.

Put names from the code in backticks.
