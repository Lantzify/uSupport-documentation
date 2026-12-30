# Docs workflow

Slug: `docs-workflow` · Written 2026-12-30 · Signed off: 2026-12-30

## Problem
Every uSupport release means updating the docs by hand: the changelog, the code listings, the screenshots, and whichever pages the change made wrong. It's a chore, so parts get skipped and the docs fall behind.

## Who has it
- You, at every release. There have been nine since February 2026.
- Developers and support staff, who read pages that don't match their version.

## Why it's worth solving
- 17.0.1 and 17.1.0 are missing from the docs changelog, and new developer features such as `TrySendEmail` and `EmailSentNotification` aren't documented.
- Most screenshots are from 2022 and 2023 and show the old backoffice.
- The docs don't say that old custom email templates make emails stop without a visible error in v17. Only the GitHub release does.

## Why build it
- **GitHub release notes:** already written for each release, but they don't reach the docs or update any pages.
- **The browser tests:** they open most of the right screens, but don't save pictures for the docs.
- **Claude on the package repo:** it reviews code and answers when mentioned, but doesn't touch the docs.
- **The `readme-write` skill:** covers READMEs and the Marketplace text, not a docs site.

## Done when
- After you publish a uSupport release, a draft of the doc updates is waiting the same day, without you starting it.
- The draft covers the changelog, code listings, screenshots and affected pages, and says what changed and why.
- Nothing goes live until you approve it.
- You write release notes once, and the docs changelog shows the same text.
- The package README shows the same current screenshots as the docs.
- A uSync or Automate release gets a draft in the same way.
- Someone on Umbraco 13 can open the 2.x docs, clearly marked as old.
- The docs match 17.1.0, including what was missed in 17.0.1.

## Out of scope
- A new look for the site: readability isn't the problem.
- Docs for uSupport Hub: a licensing page is already being written in its own PR (#1).
- Updates to the 2.x docs: they're a frozen copy.

## Assumptions
- You write release notes on GitHub, and the docs copy them.
- The 2.x copy comes from the April 2026 version of the docs, the last one before v17.
- uSync and Automate come after uSupport works. They get no automatic screenshots at first: neither has browser tests, and uSync has no demo site.
- Existing links to the docs keep working.

## Solutions mentioned
- Moving the docs or changing tools is fine if it removes real work.
