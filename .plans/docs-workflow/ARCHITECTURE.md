# Architecture: Docs workflow

Signed off: 2026-12-30

Publishing a release in a package repo starts one workflow in the docs repo. It copies what can be copied, takes new pictures, lets Claude edit the pages, and opens a pull request.

## Decisions
- **The release starts the draft**, not a daily check. GitHub turns daily checks off after 60 days without activity, and there were 7 months between 2.4.1 and 17.0.0.
- **The docs stay in their own repo**, not in uSupport's. Three packages share them, and no links need redirecting.
- **One workflow in the docs repo does all the work**, not one per package. The package repos only say which release came out.
- **A script copies the changelog and code listings**, not Claude. They must match the source exactly.
- **The script writes each listing to its own file in `_includes/usupport/`**, not into the pages. The pages include them, so there's no page text to search and replace.
- **Listings are trimmed to the members**, not whole files. It costs a small parser, but they read like today. A type that builds on `uSupportTypeBase` links to it instead of repeating its fields.
- **Claude runs as the plain command line tool**, not the GitHub action used in uSupport. The action's docs don't say it can edit without committing, and the tool can be limited to reading and editing.
- **A later step opens the pull request**, not Claude. Claude's step has no GitHub key.
- **The workflow builds and checks the site itself**, not CI. GitHub holds back CI on pull requests a workflow opens until someone approves the run.
- **The picture scripts live in the docs repo**, not with uSupport's browser tests. They work for 17.1.0 right away, and uSupport's pull requests don't get slower. A changed screen that breaks a picture shows up in the draft.
- **Pictures are compared pixel by pixel and replaced only when different**, not retaken every time. You only look through real changes.
- **Random ticket numbers and dates are swapped for fixed ones** before the picture is taken, not covered with boxes. Boxes look bad in docs.
- **Pictures are always taken on GitHub's Linux machines**, never on yours. Text is drawn differently on Windows, so every picture would change.
- **The README and the Marketplace listing link to the pictures in the docs repo**, not to copies. There's one set to keep current.

## First, remove
- The C# listings in `docs/references/services.md` and `tables.md`: they become includes.
- The eight old screenshots in uSupport's `assets/`, after the README and the Marketplace listing point to the docs repo. The logo and `email-templates.zip` stay.

## What changes

```text
uSupport-documentation/
├── .github/workflows/
│   ├── draft-docs.yml            new: makes the draft, started by a release or by hand
│   ├── pages.yml                 changed: its actions no longer use Node 20
│   └── ci.yml                    changed: runs the script's tests and checks today's page addresses
├── scripts/
│   ├── release-content.mjs       new: changelog entry, code listings, list of new types no page shows
│   ├── release-content.test.mjs  new: its tests
│   ├── draft-prompt.md           new: what Claude is asked to do
│   ├── site.test.mjs             new: checks the built site
│   └── live-addresses.txt        new: today's page addresses
├── screenshots/                  new: Playwright config, sample tickets and one test per picture
├── _includes/usupport/           new: one trimmed C# listing per type
├── _config.yml                   changed: leaves scripts/ and screenshots/ out of the site
├── assets/                       changed: new pictures with lowercase names
├── assets/2.x/                   new: the old pictures
├── index.md, docs/features/      changed: use the new pictures
├── docs/2.x/                     new: nine frozen pages, not in search
├── docs/overview.md              changed: links to the 2.x pages
├── docs/extending.md             changed: says when notifications are published
├── docs/changelog.md             changed: new entries, and the email template warning in 17.0.0
├── docs/references/              changed: includes instead of pasted code
├── docs/usupportusync.md         changed: gets a changelog
└── docs/usupportautomate.md      changed: gets a changelog

uSupport/
├── .github/workflows/main.yml    changed: tells the docs repo, after NuGet
├── README.md                     changed: picture links
└── umbraco-marketplace.json      changed: picture links

uSupport-uSync/, uSupport-Automate/
└── .github/workflows/main.yml    changed: tells the docs repo, after NuGet
```

Not touched: the packages' own code, their NuGet readme (it has no pictures) and the site's look.

## How a draft is made
1. **Start.** A last job in the package's release workflow starts `draft-docs.yml` with the package and tag. It runs after NuGet, so a failure can't stop the release.
2. **Stop if there's a draft.** If the branch `draft/<package>-<tag>` exists, the run ends.
3. **Pictures, uSupport only.** A separate job builds the demo site at the tag, copies `screenshots/` in beside uSupport's browser tests to reuse their helpers, and compares with `assets/`. It has no keys.
4. **Copy.** The script adds the changelog entry and rewrites the code listings. When the changelog already has a newer version, it leaves the listings and pictures as they are, since the docs show the newest one.
5. **Edit.** Claude gets the release notes and the code changes since the release before, and edits the affected pages. What it answers becomes *What changed* and *Please check*. For a uSupport release older than the docs, it's told to change only what is still true in the newer version.
6. **Build** the site and check it, with today's page addresses.
7. **Open the pull request**, with a *Missing* line for each part that failed. From another branch than `main` it's a test: marked as a draft on GitHub, so it can't be merged by mistake.

## Keys

| Key | Stored in | Can do | Lasts |
|---|---|---|---|
| GitHub access key | the three package repos | start, stop, re-run and delete workflow runs in the docs repo, and turn workflows on and off. It can't change files or merge | as long as you choose, but GitHub removes a key that hasn't been used for a year |
| Claude login (`claude setup-token`) | the docs repo | use your Claude plan | one year |

If the GitHub key expires, the package's release workflow shows an error, after NuGet is done. If the Claude login expires, drafts come without page edits and say so.

Release notes and code can hold text written by others, so Claude's step is treated as unsafe: it can only read and edit files in the docs, the checkout keeps no GitHub key on disk, and you read everything before it goes live.

## Risks
- **Pictures only change when the screen does:** proven on Windows. Five clean reruns replaced nothing, and one changed word replaced only that screen's picture. A tolerance of 1% missed that change, so there's none. Pictures and test code: `evidence/` in this folder.
- **Emails can be photographed:** proven. The demo site saves them as files.
- **Claude can only touch the docs:** proven. It couldn't commit, open a web page, or read or write outside its folder.
- **Pictures are as stable on GitHub's machines:** not proven. If it's wrong: a draft has extra pictures to look through. The first run replaces all of them, and Umbraco upgrades probably will too.
- **The demo site's login works every time:** it doesn't. It hung in 7 of 19 fresh starts, cause unknown. The picture job tries up to three times, as uSupport's own tests do. If it still fails, the draft says the pictures are missing.
- **A small colour change is noticed:** not proven. If it's wrong: that picture stays old until the screen changes more.

## Not now
- Pictures for uSync and Automate: neither has browser tests, and uSync has no demo site.
- Finding out why the login hangs: it belongs in uSupport, not here.
- Handling two open drafts at once: merge the oldest first, then make the other again if GitHub reports a conflict.
