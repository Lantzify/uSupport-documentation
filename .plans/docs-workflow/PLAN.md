# Plan: Docs workflow

Signed off: 2026-12-30

**13 tasks**, in build order. `feature-build` ticks them off. Ids never change.

You merge twice along the way: after T2, because GitHub only starts a workflow by hand once its file is on `main`, and after T8, because T9 runs on the live docs. T10, T11 and T13 are commits in the package repos.

- [x] **T1: The reference pages show the same code as today, each listing from its own file**\
  Proves: none.\
  Builds: one file per type in `_includes/usupport/`, with the code that's in `docs/references/services.md` and `tables.md` today. Both pages include them instead.\
  Try it: `bundle exec jekyll build` before and after. Both built reference pages are identical.\
  Depends on: none.

- [x] **T2: A run started by hand for 17.1.0 opens a draft with a new dashboard picture**\
  Proves: S1 AC2.\
  Builds: `.github/workflows/draft-docs.yml` with the package and tag as inputs: the picture job without keys (demo site at the tag, up to three tries), the site build, and the step that opens the pull request from `draft/<package>-<tag>` into the branch the run was started on. `screenshots/` with the Playwright config, the sample tickets and the dashboard test, from `evidence/screenshot-test/`. `_config.yml` leaves `screenshots/` out of the site.\
  Try it: you allow GitHub Actions to create pull requests in the repo's settings, and merge T1 and T2 to `main`. *Run workflow* for uSupport 17.1.0 opens the draft. Merge it into the feature branch and run again: the dashboard picture doesn't change. If it does, stop: the design counts on it.\
  Depends on: none.

- [x] **T3: The draft adds the changelog entry, copied from the GitHub release**\
  Proves: S3 AC1, AC2, AC3, AC5, AC6, AC7, AC8.\
  Builds: `scripts/release-content.mjs` with the changelog part, called from `draft-docs.yml`. `scripts/release-content.test.mjs`, run by `ci.yml`, with the real notes of 17.1.0, 17.0.1 and uSync 17.0.0 as input. The email template warning in the 17.0.0 entry of `docs/changelog.md`. `_config.yml` leaves `scripts/` out of the site.\
  Try it: the script's tests, then a run for 17.1.0 from the feature branch. The entry in the draft matches the release on GitHub.\
  Depends on: T2.

- [x] **T4: The draft updates the code listings and names types that no page shows**\
  Proves: S4 AC1, AC2, AC3, AC4, AC5; S2 AC5.\
  Builds: the listing part of `release-content.mjs`: it trims each public type to its members, writes `_includes/usupport/`, and lists the new types no page shows and the files it couldn't cut up. In `tables.md`, types that build on `uSupportTypeBase` link to it. Tests for each.\
  Try it: the script's tests, then a run for 17.1.0. `TrySendEmail` and `EmailSent` are in the draft's listings.\
  Depends on: T1, T3.

- [x] **T5: Claude edits the affected pages, and the draft says what changed and what to check**\
  Proves: S2 AC1, AC2, AC3, AC4, AC6, AC13, AC14.\
  Builds: `scripts/draft-prompt.md` and Claude's step in `draft-docs.yml`: the command line tool, limited to reading and editing the docs, with the release notes and the code changes since the release before. The checkout keeps no GitHub key on disk. Its answer becomes *What changed* and *Please check*.\
  Try it: you run `claude setup-token` and store the login as a secret in the docs repo. A run for 17.1.0 describes `EmailSentNotification` on the Extending page. The same Claude command, with a prompt that asks for a commit, a web page and a file outside the docs, is refused all three.\
  Depends on: T3.

- [x] **T6: Umbraco 13 users can open the 2.x pages, and today's page addresses are guarded**\
  Proves: S6 AC1, AC2, AC3, AC4, AC5, AC6, AC7, AC8, AC9.\
  Builds: nine pages in `docs/2.x/` from commit `4310a10`, with the notice, left out of search, linking to each other, and with the two corrections. Their sidebar group, set up like `docs/features/features.md`. Copies of the old pictures in `assets/2.x/`. The link in `docs/overview.md`. The check of today's page addresses in `ci.yml`.\
  Try it: `bundle exec jekyll serve`, then open the group, follow a *current page* link and search for a word from a 2.x page. Rename a page: the address check fails.\
  Depends on: none.

- [x] **T7: All ten pictures are taken, and the docs pages use them**\
  Proves: S5 AC1, AC2, AC3.\
  Builds: the other nine tests in `screenshots/`. The ten pictures in `assets/`, taken by a run and with lowercase names. `index.md` and `docs/features/` use them, and the old ones they replace are deleted.\
  Try it: a run for 17.1.0, with only its ten pictures taken into the feature branch, then a second one: no pictures change. Change one word on a screen in the picture job: only that picture is replaced.\
  Depends on: T2, T6.

- [x] **T8: A draft with a failed part still comes, and a second run leaves an open draft alone**\
  Proves: S1 AC6; S2 AC7, AC10, AC11, AC12, AC15, AC16, AC17, AC18.\
  Builds: in `draft-docs.yml`, the stop when `draft/<package>-<tag>` exists, `scripts/site.test.mjs` run on the built site, and a *Missing* line for each part that fails: pictures, changelog, listings, page edits, the site build and the checks of the built site. A run from another branch than `main` opens its pull request as a draft on GitHub that says it's a test.\
  Try it: from a throwaway branch, one run each with a picture test that can't pass, a wrong Claude login, a page that breaks the build, and a renamed page. Each opens a draft that names what's missing, says it's a test and can't be merged. Start a run while a draft is open: the draft doesn't change. Close them all without merging.\
  Depends on: T4, T5, T7.

- [x] **T9: The docs match 17.1.0, through real drafts**\
  Proves: S1 AC3; S2 AC8, AC9; S7 AC1, AC2, AC3.\
  Builds: no new code. The changes in the drafts for 17.0.1 and 17.1.0.\
  Try it: you merge T3 to T8 to `main`. Run for 17.0.1, review and merge, then the same for 17.1.0. Each draft is open within an hour, and the live site only changes when you merge.\
  Depends on: T8.

- [ ] **T10: Publishing a uSupport release starts a draft**\
  Proves: S1 AC1, AC7, AC8.\
  Builds: in uSupport's `.github/workflows/main.yml`, a last job after NuGet that starts `draft-docs.yml` with the package and tag.\
  Try it: you create the GitHub access key and store it in uSupport. Your next real release opens a draft. For AC7 and AC8, the reviewer checks that nothing waits for the job and that its error isn't hidden. Stays unticked until that release.\
  Depends on: T9.

- [x] **T11: The README and the Marketplace listing show the docs pictures**\
  Proves: S5 AC4, AC5, AC6.\
  Builds: the picture links in uSupport's `README.md` (`readme-write`) and `umbraco-marketplace.json` point to `assets/` on the docs repo's `main`. The eight old screenshots in uSupport's `assets/` are deleted. The logo and `email-templates.zip` stay.\
  Try it: open the README on GitHub, and the listing once the Marketplace has picked up the change. Every picture loads, from the docs repo.\
  Depends on: T9.

- [x] **T12: A run by hand for uSync or Automate opens a draft with its changelog entry**\
  Proves: S3 AC4.\
  Builds: *Changelog* at the bottom of `docs/usupportusync.md` and `docs/usupportautomate.md`. `release-content.mjs` adds their entries there, with a test, and `draft-docs.yml` skips pictures and listings for them.\
  Try it: the script's tests, then a run for uSync 17.0.0, which has no notes, and one for the latest Automate release.\
  Depends on: T9.

- [ ] **T13: Publishing a uSync or Automate release starts a draft**\
  Proves: S1 AC4, AC5.\
  Builds: the job from T10, in `.github/workflows/main.yml` of uSupport-uSync and uSupport-Automate.\
  Try it: you store the GitHub access key in both repos. The next real release of each opens a draft. Stays unticked until both have.\
  Depends on: T12.
