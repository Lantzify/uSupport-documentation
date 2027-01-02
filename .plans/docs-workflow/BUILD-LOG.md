# Build log: Docs workflow

Branched from `main` at `660468bfb45d39f9bbb83b88c1ae0e3c0e3931a6`, the base the whole-feature review diffs from.

What each task built and how its review went, newest last. A task's commit has its id in the message (`git log --grep "T3 "`).

## T1: The reference pages show the same code as today, each listing from its own file

- **Built:** 13 listings in `_includes/usupport/`, one per type. `services.md` and `tables.md` include them.
- **Tests:** none, it's a refactor. The whole built site is identical before and after, with Windows and Linux line endings.
- **Review:** PASS in round 1.
- **Shortcuts kept:** none
- **Nits:** none

## T2: A run started by hand for 17.1.0 opens a draft with a new dashboard picture

**Ticked 2027-01-01:** S1 AC2 is proven by two runs on GitHub for 17.1.0, after the merge to `main` (#2). The first opened the draft (#3). The second was started from the draft's own branch, so nothing had to be merged, and changed no picture. #3 was closed without merging, so `assets/dashboard.png` isn't in the repo yet.

- **Built:** `draft-docs.yml` with a picture job and a job that opens the pull request, and the dashboard picture test in `screenshots/`.
- **Tests:** no automated test for S1 AC2. Checked on Windows against uSupport 17.1.0: the picture is taken, reruns on a fresh database don't change it, and a changed one is replaced. The tag check takes good tags and refuses bad ones.
- **Review:** PASS in round 2. Round 1: the picture job could write to the cache the publishing jobs use, and the picture test started with a revoked login.
- **Shortcuts kept:** up to three tries on the demo site's login, as `ARCHITECTURE.md` chose. The first try hung in 3 of 4 fresh starts in the last review.
- **Edge cases left:** a run started from a tag instead of a branch pushes the draft branch but can't open the pull request. If opening it fails, the branch has to be deleted before the next run.
- **Nits:** none

## T3: The draft adds the changelog entry, copied from the GitHub release

- **Built:** `scripts/release-content.mjs`, which copies a release's notes into `docs/changelog.md` in version order. `draft-docs.yml` runs it and shows a *Missing* part when the release has no notes. The 17.0.0 entry has the email template warning.
- **Tests:** 15, for all seven criteria, run by `ci.yml`. Two of them start the script the way the workflow does.
- **Review:** PASS in round 2. Round 1: no test started the script the way the workflow does, so the part that writes the files could break unnoticed.
- **Not run yet:** the run for 17.1.0 on GitHub, which needs the branch pushed. The workflow's own steps were run locally with the real releases and a stand-in for opening the pull request.
- **Shortcuts kept:** none
- **Edge cases left:**
  - By the user: HTML in release notes goes on the site as it is, scripts included.
  - By the user: a bold or code line underlined with dashes, a title underlined with a single dash, and a heading inside a quote or list stay as large as the version heading.
  - By the user: a compare address (`17.0.0...17.0.1`) followed by a full stop gets a broken link, and one in brackets or bold shows wrong.
  - By the user: for a release without notes whose entry is already written, *Missing* still says the entry only links to the release.
  - By the agent: no test covers adding the first entry to a page without any (`scripts/release-content.mjs:21`). T12 is the first task that needs it, so its test goes there.
- **Nits:** none left, fixed in the last review

## T4: The draft updates the code listings and names types that no page shows

- **Built:** the listing part of `scripts/release-content.mjs`. It cuts each listed type out of the release's source, and names new public types that no page shows. `draft-docs.yml` checks out the release and the one before it, and shows a *Please check* part. `tables.md` links to `uSupportTypeBase`. The warning in the 17.0.0 changelog entry says who it applies to.
- **Tests:** 19, for all six criteria, one of them over 6 kinds of unreadable file. On the real source, 17.1.0 updates 11 listings and names `EmailSentNotification` and `uSupportTicketHistoryHelper`. 17.0.1 updates 5 and names none.
- **Review:** PASS in round 3. Round 1 passed with four gaps you chose to fix. Round 2: files that mix tabs and spaces gave unevenly indented listings. Umbraco's own source, about 6,000 types, was used to look for wrong cuts.
- **Changed from the plan:** only types that are new in the release are named, not every type that no page shows. You decided this, and R6, S2 AC4 and S2 AC5 have the new wording.
- **Not run yet:** the run for 17.1.0 on GitHub, which needs the branch pushed.
- **Shortcuts kept:** none
- **Edge cases left:**
  - By the user: a brace as text inside an interpolated string can cut a listing short without the draft saying so.
  - By the user: a comment on the same line as the opening brace leaves the listing indented.
  - By the agent: in a text over several lines that is indented less than the first member, the inner indentation is lost. No uSupport file has such a text.
- **For later tasks:** T6 adds `docs/2.x/` and T12 adds changelogs to two pages. Neither should count as a page that shows a type (`scripts/release-content.mjs:191`).
- **Nits:** none left, fixed in the last review

## T5: Claude edits the affected pages, and the draft says what changed and what to check

- **Built:** Claude's step in `draft-docs.yml`, limited to reading the docs and editing the pages, with its prompt in `scripts/draft-prompt.md`. `release-content.mjs` puts together the prompt and the pull request text, with *What changed* and *Please check*.
- **Tests:** 15, for all seven criteria. What depends on Claude was run for real on this machine: 17.1.0 twice, a made-up release that changes no page, and twice with a prompt that tried to get out. All page edits for 17.1.0 were true to the source.
- **Review:** PASS in round 3, and again after the log line you asked for. Round 1: the draft named a type that Claude had just described, and titles and file names could notify people. Round 2: an issue number or address after an underscore was still a link.
- **Not run yet:** the run for 17.1.0 on GitHub. It needs the branch pushed and the secret `CLAUDE_CODE_OAUTH_TOKEN` in the docs repo. Symlinks inside a release were only checked by reading.
- **Shortcuts kept:** none
- **Edge cases left:**
  - By the user: a release as big as 17.0.0 may be too much for Claude to read. Until T8, no draft opens then. After T8 it comes without page edits.
  - By the agent: a question that starts with a list or quote marker and then an unclosed code block shows as an empty box.
  - By the agent: commit ids and security advisory numbers still become links, but only to GitHub's own pages.
- **For later tasks:**
  - T6: Claude must not edit `docs/2.x/`, which is frozen.
  - T8: if Claude gives five answers in the wrong form, its step fails. The JSON it leaves then has no `structured_output`, and the script handles that.
  - T12: Claude must leave the changelogs on the uSync and Automate pages alone.
- **Nits:** none left, fixed in the last review

## T6: Umbraco 13 users can open the 2.x pages, and today's page addresses are guarded

- **Built:** nine pages in `docs/2.x/` from commit `4310a10`, with a page for their sidebar group and the old pictures in `assets/2.x/`. A link on the Overview page. `scripts/site.test.mjs` checks the built site in `ci.yml`, with today's addresses in `scripts/live-addresses.txt`. The 2.x pages don't count as showing a type, and Claude can't edit them.
- **Tests:** 11: ten on the built site, for all nine criteria and R13, and one in the script's tests for S2 AC5. S2 AC13's test now covers `docs/2.x/` too.
- **Review:** PASS in round 1, and again after the two corrections you chose. The search, the links and the pictures were also checked in a browser.
- **Changed from the plan:** two corrections in the old text instead of one. R13 and S6 AC7 have the new wording.
- **Shortcuts kept:** none
- **Edge cases left:** none
- **Nits:** none

## T7: All ten pictures are taken, and the docs pages use them

### First part: the picture tests

- **Built:** the other nine tests in `screenshots/`, with made-up sample tickets. Every test saves the login when it's done.
- **Tests:** nine picture tests, run on Windows against uSupport 17.1.0, each run on a fresh database. A second run replaces nothing, a changed word replaces only that screen's picture, and with one broken screen the other nine still come.
- **Review:** PASS in round 2. Round 1: no test saved the login, so Umbraco cancelled it during the run.
- **Shortcuts kept:** none new. The login's three tries from T2 were needed once in the reviewer's first seven full runs.
- **Edge cases left:**
  - By the agent: if the browser itself crashes in the middle of a test, the login isn't saved, and the next test may have to log in again.
- **Nits:** none

### The first run on GitHub with T3, T4, T5 and T7

- **Run:** 53214746618 for 17.1.0, from `831d021`, 4 minutes. It opened pull request #4 into `feature/docs-workflow`. Only its ten pictures are used. #4 was merged on GitHub all the same, and the rest of it is taken out again.
- **Checked:** PASS. The changelog entry equals the release, all 13 listings equal the source, every sentence Claude wrote is true, the ten pictures are right, and the log shows no secret.
- **Found:**
  - GitHub holds back `ci.yml` on a pull request made by a workflow until someone clicks *Approve workflows to run*. Without that click, `scripts/site.test.mjs` doesn't run before a merge. T8 runs it in the draft job.
  - `draft-docs.yml:48`: `actions/setup-dotnet@v4` targets Node 20, which GitHub has deprecated. Fixed below.
  - `draft-docs.yml`, *Install Claude Code*: npm warns that the package's install script isn't on its allow list. Fixed below.

### Second part: the pages use the pictures

- **Built:** the ten pictures from #4, each on at least one page, with alt texts. The nine old ones are deleted. The home page has six steps instead of seven, and the extra field is no longer a step of its own. The Settings, Comments and Tickets pages say who gets comment emails and what the history shows.
- **Tests:** 1, for S5 AC1, on the built site: every picture the tests take is shown on a page, and no page outside 2.x points to a missing one.
- **Review:** PASS in round 2. Round 1: step 3 on the home page said to click **Create ticket** before it mentioned the extra field, which can't be filled in afterwards.
- **Shortcuts kept:** none
- **Edge cases left:**
  - By the agent: the new test only sees `<img src="...">` with `src` first (`scripts/site.test.mjs:121`). Every page writes it that way today.
- **For later tasks:** T9: the 17.1.0 draft also edits `docs/features/settings.md`, right below the new picture. It's made after this is merged, so there's no conflict. Check that it also adds `EmailSentNotification` to the new list under *Built-in history handling*.
- **Nits:**
  - `index.md:42`: the picture of the extra field shows an empty title, so its **Create ticket** button is grey. The test could fill in title and summary first.

### Fixes the user approved before the second run

- **Built:** the Extending page says when `TicketHistoryNotification` is published, and which notifications the history listens to. The Settings and Comments pages say that only comments added in the backoffice send an email. `actions/setup-dotnet` and the three actions in `pages.yml` are on versions that don't use Node 20. npm is told that Claude Code may run its install script.
- **Tests:** none new. The test that pins the install line now also checks that only that package is allowed.
- **Review:** PASS twice: the fixes, then three more sentences the first review pointed out.
- **Not tried on GitHub yet:** `pages.yml`, which runs on the next merge to `main`. Three public sites already deploy with the same versions.
- **Edge cases left:** none
- **Nits:** none left, fixed in the last review

### The second run on GitHub

- **Run:** 53221546538 for 17.1.0, from `89fd15c`. Pull request #5, closed without merging.
- **Result:** PASS for S5 AC3: no picture changed. The new `setup-dotnet` and the install line work, and both warnings are gone. Claude added `EmailSentNotification` to the history list too.

## T8: A draft with a failed part still comes, and a second run leaves an open draft alone

- **Built:** in `draft-docs.yml`, a first job that stops the run when the draft exists, and a second look in the draft job. A failed part no longer stops the draft: *Missing* names it, and the last step turns the run red. `scripts/site.test.mjs` runs on the built site. When Claude fails, its page edits are put back and the log says why. `release-content.mjs` copies the changelog and the listings in two separate steps. The picture tests list the pictures they took. Added after the review, for the user: a run from another branch than `main` opens its pull request as a draft on GitHub that says it's a test (S2 AC16).
- **Tests:** 30 new, 85 in all. They run the workflow's own lines with bash, with a stand-in for GitHub. The picture tests were run against uSupport 17.1.0, once with everything working and once with one broken screen.
- **Review:** PASS in round 3, and PASS in round 1 for S2 AC16.
  - Round 1: 12 of 28 deliberate breaks got past the tests. The log didn't say why Claude failed. *Re-run failed jobs* with an open draft ended in a git error.
  - Round 2: the test of a refused push would probably fail on a fast machine, where two commits made in the same second were the same commit.
- **Shortcuts kept:** none
- **Edge cases left:**
  - By the agent: the picture job's own limit of 30 minutes isn't tried. The step's limit of 20 minutes comes first.
  - By the agent: when pictures were taken but GitHub can't hand them over, the draft says they couldn't be taken.
  - By the agent: a new page Claude makes in `docs/vendor/` isn't put back. Git ignores that folder, so the page can't reach the draft.
  - By the agent: if the push works but the pull request can't be opened, the next run says to close the draft and delete the branch. There's only the branch to delete.
  - By the agent: on Windows the script's tests need Git Bash. From PowerShell, five of them fail.
- **Nits:** none left

### The tests on GitHub

From temporary branches off `0369657`, all deleted again. Pull requests #6, #7 and #8 were drafts on GitHub called "Test: ...", and are closed without merging.

| Test | Run | Result |
|---|---|---|
| Nothing broken, started twice at once | 53262003592, 53262003495 | one made #7 with no *Missing*, the other stopped: there's already a draft |
| A new run while #7 is open and edited | 53262557362 | green in 8 seconds, nothing done, the edit is still there |
| A broken picture and a renamed page | 53262622021 | #8 names both, and no other picture changed |
| *Re-run failed jobs* on that run | the same, attempt 2 | red, #8 is unchanged |
| A wrong login and a page that breaks the build, for 17.0.1 | 53262003791 | #6 names both, and the log says what to do about the login |

- **Not tried on GitHub:** the time limits, and a pull request that can't be opened after the push.
- **For T9:** the 17.0.1 draft says that the new ticket email couldn't be taken, and its run is red. The demo site at 17.0.1 doesn't make the folder for test emails. 17.1.0's does. The other nine pictures are the same in both versions.

## Fix before T9: addresses in the changelog can be clicked

Found in the real draft for 17.0.1 (#10): the docs site showed two of its three addresses as plain text.

- **Built:** a plain address that stands last on its line becomes a link, like the ones in GitHub's automatic notes (`scripts/release-content.mjs:64`). Also the two branch names that T8's nit asked for.
- **Tests:** 2 new, 87 in all.
- **Review:** PASS in round 1 for this version. An earlier one that linked every address failed and was thrown away (see `DECISION-LOG.md`).
- **Shortcuts kept:** none
- **Edge cases left,** all by the agent, as they're rare and you read each draft before it goes live:
  - An address that ends a line shows with `<>` around it in raw HTML, in a code block that's indented or in a quote, and after a word like `List<string>` without backticks.
  - A link with its address alone on its own line breaks.
- **Nits:** none left, fixed in the last review

## T9: The docs match 17.1.0, through real drafts

| Release | Run | Draft | Result |
|---|---|---|---|
| 17.0.1 | 53269556172, from `main` | #10 | red as expected: the new ticket email couldn't be taken, and the draft says so. Merged with four edits on top |
| 17.1.0 | 53292860203, from `main` | #11 | green, nothing missing, no picture changed. Merged as it was |

- **Result:** each draft was open within ten minutes, and the live site only changed when the user merged. The live changelog has 17.0.1 and 17.1.0, `TrySendEmail` is in its listing, and `EmailSentNotification` is on the *Extending* page.
- **Review:** PASS for 17.1.0: every new sentence is true in the code at that tag, and all 13 listings equal the source. 17.0.1 was checked against the code without a reviewer.
- **Edits on top of 17.0.1:** clickable addresses, sites without a default status, `@Model.Type?.Name` in custom templates, and the download link in the 17.0.0 warning, which gave the Umbraco 13 templates.

## T10: Publishing a uSupport release starts a draft

**Not ticked yet:** it's built, and waits for the first uSupport release with it. T11, T12 and T13 don't wait for that.

- **Built:** in uSupport, a last job in `.github/workflows/main.yml` that starts `draft-docs.yml` with the release's tag once NuGet is done. The line in its `CLAUDE.md` about what a release does says so too. Commit `aafcfca` on `feature/docs-workflow` in `Lantzify/uSupport`, off `v17/dev`.
- **Tests:** none in uSupport, which has no tests for its workflow files. The job's own line was taken out of the file and run with bash: 12 checks with a stand-in for GitHub, and the real `gh` against a fake GitHub for a working, an expired, a missing and a too weak key.
- **Review:** PASS in round 1.
- **Changed from the plan:** the access key can do more than start workflows, as GitHub has no narrower one. You approved the new wording in `ARCHITECTURE.md`.
- **Not run yet:** a real release. The first one shows whether S1 AC1 holds the whole way. To only test the key, use it to start a run (`gh workflow run` with the key as `GH_TOKEN`) for a release whose `draft/...` branch is still on GitHub, like 17.0.1: it stops at once and changes nothing.
- **Shortcuts kept:** none
- **Edge cases left:**
  - By the agent: a release from an older line (2.x) starts no draft, since GitHub uses the workflow file at the release's tag. So this has to be on `v17/main` before the next release.
  - By the agent: a tag like `17.2.0.1` or `17.2.0-beta-1` is refused in the docs repo. uSupport's run is green then, and only the docs run is red. None of the last 12 releases has such a tag.
- **For later tasks:** T13 copies `main.yml:55-65`, with its own package name, its own NuGet job after `needs:`, and the same secret name.
- **Nits:** none left. The one about spacing in `main.yml:63-64` was fixed together with T11, in commit `4f50952`.

## T11: The README and the Marketplace listing show the docs pictures

- **Built:** in uSupport, `README.md` and `umbraco-marketplace.json` show the ten pictures from `assets/` on the docs repo's `main`, in the same order and with the same captions. The eight old screenshots are deleted, and the line about `assets/` in its `CLAUDE.md` says where the pictures are now. Commit `2a0a651` on `feature/docs-workflow` in `Lantzify/uSupport`.
- **Tests:** none in uSupport, which has none for its README or listing. Checked with a script outside the repo, 6 checks for S5 AC4, AC5 and AC6: GitHub's own rendering of the README, the listing against the Marketplace's schema, every address and link, and that each picture equals the one in the docs repo. The script can't see a wrong caption that's the same in both files, so the reviewer opened all ten pictures.
- **Review:** PASS in round 1. Its one nit, the order of two pictures, was fixed and passed in round 2.
- **Not seen yet:** the README on GitHub and the Marketplace listing. Both read `v17/main`, so they change when the branch gets there. The Marketplace refreshes every two hours.
- **Shortcuts kept:** none
- **Edge cases left:** none
- **For later tasks:** a picture that gets a new name in the docs repo breaks in uSupport's README and listing, and no test there says so.
- **Nits:** none left

## T12: A run by hand for uSync or Automate opens a draft with its changelog entry

- **Built:** *Changelog* at the bottom of both package pages, with a link to the package's releases on GitHub. *Run workflow* has the two packages as choices, skips pictures and listings for them, and compares the code in each package's own folder. `release-content.mjs` adds their entries through the same code as uSupport's, one heading level lower. After Claude's edits, both changelogs are put back as the script left them.
- **Tests:** 24 new, 111 in all: 23 for S3 AC4, three of them the same check for each package, and one for S2 AC5. The workflow's own lines were also run on this machine with the real releases, without Claude: uSync 17.0.0, and Automate 17.1.0 and 17.0.0. A uSupport run gives the same draft as before.
- **Review:** PASS in round 2. Round 1: the prompt told Claude that a script lists new types without a page, which is only true for uSupport.
- **Shortcuts kept:** none
- **Edge cases left:**
  - By the user: if Claude adds a second *Changelog* heading higher up on a package page, the draft loses what's below it. The draft's text only says that the page changed.
  - By the agent: if one of the two pages is renamed without changing the workflow, no package gets a draft. A test fails first, in CI.
  - By the agent: if a package moves its code to another folder, Claude gets no code changes, and the draft doesn't say so. No release so far has done that.
  - By the agent: for a package's very first release, Claude gets no code, so it can't name new types. Only a run by hand for uSync 1.0.1 or Automate 17.0.0 is one.
- **For later tasks:** T13 sends exactly `uSupport-uSync` or `uSupport-Automate` as the package. This has to be on `main` before the first release with that job.
- **Nits:** none left, fixed in the last review

### The two runs on GitHub

From this branch, at `106cdc5`. Both pull requests were drafts on GitHub called "Test: ...", and are closed without merging, with their branches deleted.

| Release | Run | Pull request | Result |
|---|---|---|---|
| uSync 17.0.0, no notes | 53313772033 | #13 | green in under a minute. The entry is the version and a link, and *Missing* says the release has no notes |
| Automate 17.1.0 | 53313800445 | #14 | green in under a minute. The entry is the release's text, and nothing is missing |

- **Checked:** both entries against the releases, and each sentence Claude added against the code at the tag, without a reviewer. All are true: uSync needs .NET 10, uSupport 17.0.0 and uSync 17.0.0, and in Automate you pick the type and the status from a dropdown or give them with a binding.

## T13: Publishing a uSync or Automate release starts a draft

**Not ticked yet:** it's built, and waits for the first release of each with it.

- **Built:** uSupport's job from T10 as the last job in `.github/workflows/main.yml` of uSupport-uSync and uSupport-Automate, each with its own package name. Commits `5360190` on `feature/docs-workflow` in `Lantzify/uSupport-uSync`, off `v17/main`, and `5b5c5cd` in `Lantzify/uSupport-Automate`, off `master`.
- **Tests:** none in the two repos, which have no tests for their workflow files. The job's own line was taken out of each file and run with bash and a stand-in for GitHub: 8 checks × 2 repos for S1 AC4 and AC5. The reviewer broke each file in 15 ways, and its own checks caught all of them.
- **Review:** PASS in round 1.
- **Not run yet:** a real release of either. It needs T12 on the docs repo's `main`, the key `DOCS_WORKFLOW_TOKEN` in both repos, and the job on `v17/main` and `master` before the release is made.
- **Shortcuts kept:** none
- **Edge cases left,** by the agent, the same two as for uSupport in T10:
  - A release of uSync from `v13/main` starts no draft, since that branch doesn't have the job.
  - A tag like `17.2.0.1` or `17.2.0-beta-1` is refused in the docs repo, and only the docs run is red. Neither repo has such a tag.
- **Nits:** none

## The last review: the whole feature

Everything from T1 to T13 together, after all were built.

- **Found and fixed:**
  - A draft for an older release put the code listings and pictures back to that version, and didn't say so. You chose to leave them alone: R17, with S2 AC17 and AC18. Such a run now also skips taking pictures, and Claude is told that the pages describe a newer version.
  - When Claude failed on a uSync or Automate release, the draft didn't say that new types weren't looked for.
  - The script's tests looked for ordinary words on the uSync and Automate pages, so rewording a page turned CI red.
  - The open nits of the earlier tasks, and a sentence on the Settings page that now names uSupport Automate.
- **Tests:** 121 for the script and 11 for the built site. Seven cover the older releases: two for AC17, three for AC18, one for R17 and one for S5 AC3. The 13 listings cut from the real 17.1.0 source equal the ones in the repo.
- **Review:** PASS in round 3. Round 1: the three findings above. Round 2: the Settings page named Automate's tickets but not its comments, which send no email either.
- **Not run yet:** a uSupport run on GitHub with the workflow as it is after T12 and R17. Read and run step by step on this machine only.
- **Shortcuts kept:** none new
- **Edge cases left,** by the agent:
  - Once a prerelease like 18.0.0-beta.1 is merged into the docs, a normal 17.2.0 gets no new listings or pictures. That's what R17 says, and the draft says so. There's no prerelease in the docs today.
  - If the first job fails halfway on an older release, the log says that *Missing* names the pictures, and it doesn't.
- **Left on purpose:**
  - `scripts/release-content.mjs` has grown from three jobs to eight. The draft's text could be a file of its own. It works and is tested, and moving it now means some hundred more changed lines to read.
  - A fourth package has to be added in five places: twice in `draft-docs.yml` besides its list of choices, in `release-content.mjs` and in the prompt.
- **Nits:** only T7's is left, the grey **Create ticket** button in `assets/create-ticket-field.png`. It needs a new picture, so it's for the next time the pictures are taken anyway.

## After the last review: how to run the script's tests on Windows

- **Built:** two lines in `CLAUDE.md` about running the script's tests in four parts side by side. You said yes to them on 2027-01-02.
- **Tests:** none new, it's a text. The four parts were run the way it says: 121 of 121 passed in 37 seconds, against about 95 seconds added up.
- **Review:** PASS in round 1.
- **Shortcuts kept:** none
- **Edge cases left,** by the agent: a later test named `S8` or higher, or without an `S` or `R`, is in none of the four parts. CI still runs it.
- **Nits:** "take minutes" is a bit much, since the parts add up to about a minute and a half. Left, as it's the wording you approved.

## Found on the way

Outside the plan. For the user to go through when the last task is done.

- Sentences on five pages that were wrong or missing, most from before 17.1.0. Not in #11, so they went live with #12 (`4012977`), with the user's yes.
- uSupport: the email template download gives v17 sites the Umbraco 13 templates (Lantzify/uSupport#80).
- uSupport: on a site that only sends email through its own `SendEmailNotification` handler, the backoffice says an email was sent when it wasn't. `CanSendRequiredEmail()` is true, but the email goes out with `enableNotification: false` (`Services/uSupportSettingsService.cs:86`, `:125` at 17.1.0). Read in the code, not tried. No issue yet.
- uSupport, ideas from T10: the NuGet job pastes the release's tag straight into its shell commands (`main.yml:29`, `:42`, `:53`), and the right to log in to NuGet is given to the whole workflow (`main.yml:7`) when only that job needs it.
- uSupport, ideas from T11: on GitHub the README's captions only show when you point at a picture, so a reader sees ten pictures in a row without any words between them. And `umbraco-marketplace.json:6` has a space after the address of the author's picture.
- uSync, from #13's *Please check*: a ticket type exported before 17.0.0 has no `DataTypeKey` in its file. Importing that file into an upgraded site clears the data type of a type that's already there (`uSupport.uSync/Serializers/TicketTypeSerializer.cs`, `DeserializeCoreAsync`, at 17.0.0). uSupport's own upgrade only fills it in once, for what's in the database. Exporting again right after the upgrade should avoid it. Read in the code, not tried. No issue yet, and the docs don't say it.
- Automate, from #14's *Please check*: the notes for 17.1.0 only name the dropdown for the status, but the ticket type got one too.
