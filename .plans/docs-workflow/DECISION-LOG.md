# Decision log

## 2026-12-30: Doc updates are drafted right after a release

- **Decided by:** user
- **Why:** No reason given.
- **Dropped:** Drafting before the release, which adds a review step before publishing. Drafting with each code change, which means more reviews and text that waits for the version to ship.
- **Evidence:** `BRIEF.md`, Done when. The known risk is a gap after each release: 17.0.1 and 17.1.0 never reached `docs/changelog.md`.

## 2026-12-30: Release notes are written once

- **Decided by:** user
- **Why:** The docs changelog repeats the GitHub release notes, and the two have drifted apart.
- **Dropped:** Linking to GitHub releases only, which sends readers away and breaks links to changelog entries. Keeping two texts, which is double work every release.
- **Evidence:** The 17.0.0 release on Lantzify/uSupport warns that old email templates stop emails silently. `docs/changelog.md` doesn't.

## 2026-12-30: GitHub releases are the source for the changelog

- **Decided by:** agent
- **Why:** The notes are already written there for every release, and publishing one starts the NuGet workflow.
- **Dropped:** Writing them in the docs repo and copying them to GitHub. It was behind by two releases.
- **Evidence:** `.github/workflows/main.yml` in Lantzify/uSupport, releases 17.0.1 and 17.1.0

## 2026-12-30: The 2.x docs are a frozen copy

- **Decided by:** user
- **Why:** Umbraco 13 users get docs that match their version, as a one-time job.
- **Dropped:** Keeping 2.x docs updated, only worth it if new 2.x versions are still released. Leaving 2.x out, which leaves those users with v17 pages.
- **Evidence:** commit 4310a10, the last docs commit before v17

## 2026-12-30: Publishing a release starts the draft

- **Decided by:** user
- **Why:** Docs and links stay where they are, and it can't stop without anyone noticing.
- **Dropped:** A daily check in the docs repo: GitHub turns it off after 60 days without activity, and 7 months passed between 2.4.1 and 17.0.0. Moving the docs into uSupport: uSync and Automate would still need a key, and every link would need redirecting.
- **Evidence:** GitHub docs, "Events that trigger workflows", schedule

## 2026-12-30: A draft comes even when a part of it fails

- **Decided by:** user
- **Why:** One broken part shouldn't leave the docs behind again.
- **Dropped:** No draft at all, with only GitHub's failure email.
- **Evidence:** none

## 2026-12-30: Claude runs as the command line tool, not the GitHub action

- **Decided by:** agent
- **Why:** It can be limited to reading and editing files in one folder, and a later step opens the pull request.
- **Dropped:** `claude-code-action`, which uSupport uses for reviews. Its docs don't say it can edit without committing.
- **Evidence:** Claude Code 2.1.358 with `--tools "Read,Edit,Glob,Grep" --permission-mode acceptEdits`. A commit, a web page, and reading and writing outside the folder were all refused.

## 2026-12-30: Pictures are compared with no tolerance

- **Decided by:** agent
- **Why:** With ticket numbers and dates fixed, clean reruns are identical, so any difference is a real one.
- **Dropped:** A 1% tolerance. It hid a changed column name on the ticket statuses screen.
- **Evidence:** `evidence/screenshot-test/`, run on Windows against uSupport 17.1.0

## 2026-12-30: Code listings are trimmed

- **Decided by:** user
- **Why:** No reason given.
- **Dropped:** Whole C# files, which need no parser but add `using` lines and a namespace to every listing.
- **Evidence:** `SPEC.md`, R5

## 2026-12-30: README and Marketplace pictures come from the docs repo

- **Decided by:** user
- **Why:** One set of pictures to keep current.
- **Dropped:** Copies in uSupport, which need a second pull request per release and a key that can write there.
- **Evidence:** `umbraco-marketplace.json` and `README.md` in Lantzify/uSupport show the same eight pictures

## 2026-12-30: The picture scripts live in the docs repo

- **Decided by:** user
- **Why:** They work for 17.1.0 right away, and uSupport's pull requests don't get slower.
- **Dropped:** Keeping them with uSupport's browser tests. A broken picture would be caught before the release, but new pictures would wait for the next one.
- **Evidence:** `evidence/screenshot-test/` ran beside uSupport's tests at tag 17.1.0

## 2026-12-30: T1 and T2 are merged to main before the rest

- **Decided by:** user
- **Why:** GitHub only starts a workflow by hand once its file is on `main`, so nothing after T2 can be tried before that.
- **Dropped:** Merging an empty starter file first, which leaves one much bigger review at the end.
- **Evidence:** GitHub docs, "Events that trigger workflows", workflow_dispatch

## 2026-12-30: The release start is tested with a real release

- **Decided by:** user
- **Why:** The release workflow also publishes to NuGet. T10 stays unticked until the next uSupport release.
- **Dropped:** A test prerelease. It stays on NuGet for good, and can only be hidden.
- **Evidence:** `PLAN.md`, T10

## 2026-12-30: uSync and Automate are built right after the 17.1.0 catch-up

- **Decided by:** user
- **Why:** Two real drafts have worked by then, and the next uSupport release can be months away. So T13 doesn't wait for T10 to be ticked.
- **Dropped:** Waiting for a real uSupport release. It proves the start before it's copied, but leaves uSync and Automate without drafts until then.
- **Evidence:** 7 months passed between 2.4.1 and 17.0.0

## 2026-12-30: The 2.x pages come before the new pictures

- **Decided by:** agent
- **Why:** The 2.x pages need the old pictures, and T7 deletes them. The new ticket history picture even has the same file name as the old one.
- **Dropped:** Building the 2.x pages last, since nothing else needs them.
- **Evidence:** `assets/ticket-history.png`, `PLAN.md`, T6 and T7

## 2026-12-30: uSupport's old screenshots are removed near the end

- **Decided by:** agent
- **Why:** The README and the Marketplace listing can't point to the new pictures until those are on the docs repo's `main`, which is after T9.
- **Dropped:** Removing them first, as `ARCHITECTURE.md` lists them under *First, remove*. The README would have broken pictures until T9.
- **Evidence:** `PLAN.md`, T11

## 2026-12-30: Listing files are named after their type and hold only code

- **Decided by:** agent
- **Why:** The name matches the page heading, so the script can go from a type to its file. The heading, text and code fence stay in the page.
- **Dropped:** Keeping the code fence in the listing file, which the script would then have to write too.
- **Evidence:** `_includes/usupport/`, `docs/references/services.md:10`

## 2026-12-30: The include tags end with `-%}`

- **Decided by:** agent
- **Why:** It lets a listing file end with a normal newline without adding an empty line to the code block. So every file the script writes has to end with a newline, or the closing fence is joined to the last line of code.
- **Dropped:** Plain `%}` with no newline at the end of each file.
- **Evidence:** the built site is identical before and after T1. The missing newline case wasn't built.

## 2026-12-30: Playwright's colour threshold stays at its default

- **Decided by:** agent
- **Why:** No pixel may differ, but a very slight colour difference doesn't count as one. The Umbraco logo differs slightly in 18 pixels between runs, and the threshold is what keeps the picture from being replaced.
- **Dropped:** A threshold of 0, which would replace pictures on every run.
- **Evidence:** T2's first review, uSupport 17.1.0 on Windows
- **Replaces:** 2026-12-30: Pictures are compared with no tolerance

## 2026-12-30: The picture job has no access to GitHub's cache

- **Decided by:** agent
- **Why:** It runs code from the release and its packages. Files it put in the cache could reach the jobs that publish the live site, without a merge.
- **Dropped:** Relying on read-only permissions, which don't limit the cache.
- **Evidence:** `.github/workflows/draft-docs.yml:24`, GitHub docs, "Workflow syntax", `jobs.<job_id>.cache-mode`. actionlint 1.7.12 doesn't know the key and reports it as an error.

## 2026-12-30: The seed step saves the login when it's done

- **Decided by:** agent
- **Why:** Adding the sample tickets renews the login. With the old one, Umbraco revokes it, and the site sometimes hangs. T7's tests load the same login, so each has to save it too.
- **Dropped:** A retry on the picture tests, which hides the cause.
- **Evidence:** `screenshots/seed.setup.ts:33`. With a slowed seed step, the site's log says "revoked" without the save and not with it.

## 2026-12-30: A release tag is three numbers, with an optional prerelease part

- **Decided by:** agent
- **Why:** That's how the packages are tagged. Anything else is refused before it's used, so a typed tag can't run commands.
- **Dropped:** Accepting any tag that exists, or a leading `v`.
- **Evidence:** `.github/workflows/draft-docs.yml`, "Check the tag"

## 2026-12-30: A run that changes nothing opens no draft

- **Decided by:** agent
- **Why:** There's nothing to review. The run ends green and says so.
- **Dropped:** Failing the run, or opening an empty pull request.
- **Evidence:** `.github/workflows/draft-docs.yml`, "Open the draft"

## 2026-12-30: The draft is a normal pull request, not one in GitHub's Draft state

- **Decided by:** agent
- **Why:** It can be merged right away, as the draft's own text says.
- **Dropped:** GitHub's Draft state, which adds a *Ready for review* click before every merge.
- **Evidence:** `.github/workflows/draft-docs.yml:124`, `SPEC.md`, The draft pull request

## 2027-01-01: A version that already has a changelog entry is left as it is

- **Decided by:** agent
- **Why:** A second run can't write the entry twice or undo your edits to it. If nothing else changed either, the run opens no draft.
- **Dropped:** Writing the entry again from the release. Notes you change on GitHub afterwards don't reach the docs by themselves.
- **Evidence:** `scripts/release-content.mjs:10`

## 2027-01-01: A missed release goes in version order, not on top

- **Decided by:** agent
- **Why:** 17.0.1 is drafted after 17.1.0 was released, and the changelog is newest first.
- **Dropped:** Always adding the entry at the top, which is simpler but only right when releases are drafted in order.
- **Evidence:** `scripts/release-content.mjs:16`, test "S3 AC3: a missed release goes below the newer ones"

## 2027-01-01: The draft's words for a release without notes

- **Decided by:** agent
- **Why:** The spec says what the draft tells you, not the exact words. *Missing* says "The release has no notes, so the changelog entry only links to it.", and the link is called "Release on GitHub".
- **Dropped:** none
- **Evidence:** `scripts/release-content.mjs:7`, `scripts/release-content.mjs:13`

## 2027-01-01: The email template warning in 17.0.0 is a short version of the release's

- **Decided by:** agent
- **Why:** Entries up to 17.0.0 keep their own text, so the warning is written to fit there instead of copied. The review found it true to the release.
- **Dropped:** Copying the release's text word for word, which the rule only asks for in new entries.
- **Evidence:** `docs/changelog.md:12`, the 17.0.0 release on Lantzify/uSupport

## 2027-01-01: HTML in release notes goes on the site as it is

- **Decided by:** user
- **Why:** No reason given. `ARCHITECTURE.md`, Keys, already counts on you reading each draft before it goes live.
- **Dropped:** Blocking scripts, as GitHub does on the release page. Images and other normal HTML would still have worked.
- **Evidence:** T3's first review: a `<script>` in the notes was still in the built page

## 2027-01-01: A draft only names types that are new in the release

- **Decided by:** user
- **Why:** 50 of the 88 public types in uSupport 17.1.0 are on no page, mostly internals, so every draft would repeat the same long list. 17.1.0 has 2 new ones, and 17.0.1 has none. `SPEC.md` R6 and `STORIES.md` S2 AC5 have the new wording.
- **Dropped:** Every public type, as first planned. Leaving out internals by folder, which still repeats about 8 types and needs a list to keep up. Types already missing from the docs are never named.
- **Evidence:** T4's run against the 17.1.0 source, and the public types compared between the tags 17.0.0, 17.0.1 and 17.1.0

## 2027-01-01: A mention in another type's listing doesn't document a type

- **Decided by:** user
- **Why:** A new `Priority` type used by a field on `uSupportTicket` would count as documented, though no page says what it is. Only a page, or a listing of the type's own, counts.
- **Dropped:** Counting every mention. Both ways give the same list for 2.4.1 to 17.1.0.
- **Evidence:** `scripts/release-content.mjs:109`, test "S2 AC5: a name in another type's listing doesn't count as shown"

## 2027-01-01: A page shows a type when it names it, except the changelog

- **Decided by:** agent
- **Why:** It needs no upkeep. The changelog is left out because the copied release notes would hide every new type they mention, such as `EmailSentNotification`.
- **Dropped:** Counting only types with their own heading. Types described in running text would be named in the draft anyway.
- **Evidence:** `scripts/release-content.mjs:191`

## 2027-01-01: A type the script can't show in full keeps its old listing

- **Decided by:** user
- **Why:** A listing that silently misses members is worse than an old one. This covers types split over several declarations, and types with a constructor or members in brackets after the name. The file is named under *Missing*.
- **Dropped:** Listing the part it can read. Merging the halves, which nothing in uSupport needs today.
- **Evidence:** `scripts/release-content.mjs:99`, `scripts/release-content.mjs:139`, T4's first review

## 2027-01-01: The script only rewrites listings that already exist

- **Decided by:** agent
- **Why:** A listing that no page includes isn't on the site. A new type is named under *Please check* instead, and you decide if it gets a page.
- **Dropped:** A listing file for every public type.
- **Evidence:** `_includes/usupport/`, `scripts/release-content.mjs:79`

## 2027-01-01: A listed type that the release no longer has keeps its listing

- **Decided by:** agent
- **Why:** The script can't tell a removed type from a renamed one. The draft names it under *Please check*.
- **Dropped:** Deleting the listing, which breaks the site build on every page that includes it.
- **Evidence:** `scripts/release-content.mjs:98`

## 2027-01-01: A listing has everything between the type's braces

- **Decided by:** agent
- **Why:** Doc comments and attributes belong to the members. A private member in a listed type would show too, but none has one today.
- **Dropped:** Picking out the public members, which needs a real C# parser.
- **Evidence:** T4's first review: all 352 public types in 2.4.1 to 17.1.0 are cut the same as by Microsoft's own parser

## 2027-01-01: Indentation is removed by width, and a tab counts as four spaces

- **Decided by:** agent
- **Why:** At 17.0.1, `uSupportTicket` and `uSupportTicketType` mix tabs and spaces, and their listings came out uneven.
- **Dropped:** Removing the first member's exact characters. It left 16 lines of `uSupportTicket` indented.
- **Evidence:** test "S4 AC2: tabs and 8 spaces are the same indentation", T4's second review

## 2027-01-01: The release before is the closest lower version on GitHub

- **Decided by:** agent
- **Why:** A missed 17.0.1 is drafted after 17.1.0, and has to be compared with 17.0.0. Prereleases count. The old tags with a `v` don't, since the workflow can't draft them. With no release before, every public type is new.
- **Dropped:** The release published last, which is wrong for a missed release.
- **Evidence:** `scripts/release-content.mjs:73`, `.github/workflows/draft-docs.yml:107`

## 2027-01-01: The links to uSupportTypeBase are fixed text in the page

- **Decided by:** agent
- **Why:** Two types build on it, and that rarely changes. A new one won't get the link by itself.
- **Dropped:** Letting the script write the links, which means changing page text that isn't a listing.
- **Evidence:** `docs/references/tables.md:25`, `docs/references/tables.md:31`

## 2027-01-01: The email template warning says who it applies to

- **Decided by:** user
- **Why:** Readers can tell if it's about them: they copied the templates, or set custom template paths.
- **Dropped:** Why old templates break (the changed model and links), which the release has.
- **Evidence:** `docs/changelog.md:12`
- **Replaces:** 2027-01-01: The email template warning in 17.0.0 is a short version of the release's

## 2027-01-01: Claude can only edit the pages, not every file in the docs repo

- **Decided by:** agent
- **Why:** Later steps run `Gemfile`, `_config.yml` and the scripts, with a key that can push. A release's text could get Claude to put code there. The changelog is closed too, since the script copies it.
- **Dropped:** Edits anywhere in the repo, and counting on `git add` to keep the rest out. That's too late: the site build has already run the files.
- **Evidence:** `.github/workflows/draft-docs.yml:170`. Two runs with a prompt that tried to get out: nothing outside the pages changed on disk or in git.

## 2027-01-01: Claude Code is pinned to one version, the model isn't

- **Decided by:** agent
- **Why:** The limits depend on the tool's flags, so a new version should be tested before it's used. The model is your plan's default, so it stays current by itself.
- **Dropped:** The latest version of the tool on every run. A fixed model, which goes out of date.
- **Evidence:** `.github/workflows/draft-docs.yml:149`

## 2027-01-01: New types are checked after Claude's edits

- **Decided by:** agent
- **Why:** The draft said no page shows `EmailSentNotification`, right after saying it was added to Extending.
- **Dropped:** Checking before the edits. Telling Claude which types are missing: it already gets the code changes.
- **Evidence:** `scripts/release-content.mjs:255`, T5's first review

## 2027-01-01: Text from outside can't link, notify or close anything from a draft

- **Decided by:** agent
- **Why:** A name such as `@someone` or "fixes #1" in a release would act on GitHub when the draft opens or is merged. Everything the workflow didn't write itself gets an invisible character in those places.
- **Dropped:** Cleaning only Claude's sentences. Titles, file names and picture names got through.
- **Evidence:** `scripts/release-content.mjs:15`. Web addresses in the draft's text can't be clicked, and copying a cleaned word copies the invisible character.

## 2027-01-01: What changed names the types, not their new members

- **Decided by:** agent
- **Why:** The script knows which listings changed. Saying which members are new takes more parsing, and the draft's own diff shows them.
- **Dropped:** "`uSupportTicket` has `EmailSent`", as in the spec's example. Also "1 of 10" for pictures: it says "1 changed: the dashboard."
- **Evidence:** `scripts/release-content.mjs:208`, `SPEC.md`, The draft pull request

## 2027-01-01: A page that Claude changed without saying why is still listed

- **Decided by:** agent
- **Why:** You see every changed page, whatever Claude answers. What it says about a page that didn't change is left out.
- **Dropped:** Trusting Claude's own list of pages.
- **Evidence:** `scripts/release-content.mjs:215`

## 2027-01-01: With no release before, Claude only gets the release notes

- **Decided by:** agent
- **Why:** There are no changes to show it, only the whole source.
- **Dropped:** Sending the whole source.
- **Evidence:** `.github/workflows/draft-docs.yml:158`

## 2027-01-01: Claude gets all code changes, generated code included

- **Decided by:** user
- **Why:** No reason given.
- **Dropped:** Leaving out generated code and lock files, about a third of the text. A release as big as 17.0.0 may be too much for Claude to read, and then comes without page edits.
- **Evidence:** 2.4.1 to 17.0.0 is 666 KB of changes, 17.0.1 to 17.1.0 is 143 KB

## 2027-01-01: The log says why Claude's answer couldn't be read

- **Decided by:** user
- **Why:** The draft only says that it couldn't.
- **Dropped:** Ignoring the error. The log leaves out the error's own text, because it quotes the answer and GitHub reads some log lines as commands.
- **Evidence:** `scripts/release-content.mjs:224`, test "S2 AC3: an answer in another form is shown as text, and the rest of the draft stays"

## 2027-01-01: The 2.x pages also get the right email template folder

- **Decided by:** user
- **Why:** The old docs give `/App_Plugins/uSupport/templates/`, which was right up to 2.3.0. Someone on 2.4.x who follows them gets no emails. `SPEC.md` R13 now has two corrections.
- **Dropped:** An exact copy of the old docs, wrong folder included.
- **Evidence:** `docs/2.x/settings.md:63`, `docs/2.x/settings.md:71`, `docs/2.x/extending.md:72`, `Migrations/Schemas/uSupportSettingsSchema.cs` in uSupport 2.4.1

## 2027-01-01: appsettings.json is read "the first time 2.4.0 or later starts"

- **Decided by:** user
- **Why:** A new install reads the file once too, not only an upgrade. `SPEC.md` R13 and `STORIES.md` S6 AC7 have the same words.
- **Dropped:** "When upgrading to 2.4.0", which leaves out new installs.
- **Evidence:** `Migrations/Updates/2.4.0/uSupportSettingsTable.cs:23` in uSupport 2.4.1

## 2027-01-01: The JSON example is gone from the 2.x Overview page

- **Decided by:** agent
- **Why:** It told readers to configure uSupport in `appsettings.json`, which does nothing after the first start. It had the old template folder too.
- **Dropped:** Keeping it with a note.
- **Evidence:** `docs/2.x/overview.md:33`, commit 4310a10

## 2027-01-01: The 2.x group has its own short page

- **Decided by:** agent
- **Why:** The sidebar needs a page for the group to open, and the link on the Overview page needs somewhere to go. The nine old pages are under it.
- **Dropped:** Making the old Overview page the group page, which leaves only eight pages in the list.
- **Evidence:** `docs/2.x/2.x.md`, set up like `docs/features/features.md`

## 2027-01-01: The list of guarded page addresses is kept by hand

- **Decided by:** agent
- **Why:** An address only belongs there once it's live, and a list made from the site itself would lose the same page the check should miss.
- **Dropped:** Making the list from each build. Nothing reminds you to add a new page, so one that isn't in the list isn't guarded.
- **Evidence:** `scripts/live-addresses.txt`, `scripts/site.test.mjs`

## 2027-01-01: "Current package targets net8.0" stays on the 2.x Overview page

- **Decided by:** agent
- **Why:** It's true for 2.4.1, and the next sentence says Umbraco 13. The pages are a frozen copy.
- **Dropped:** Rewording it, since "current" means v17 in the notice above it.
- **Evidence:** `SPEC.md` R13, T6's first review

## 2027-01-01: T7 is committed in two parts

- **Decided by:** agent
- **Why:** The real pictures come from a run on GitHub, and that run needs the picture tests pushed first. T7 stays unticked until the pages use the pictures.
- **Dropped:** Holding the tests back until everything in T7 is done, which can't work: the run couldn't take the pictures.
- **Evidence:** `PLAN.md`, T7

## 2027-01-01: Every picture test saves the login, also when it fails

- **Decided by:** agent
- **Why:** Umbraco cancels a login that's used again after about 30 seconds. On a slow machine, pictures were lost.
- **Dropped:** Letting each test log in again, which takes up to twice as long. A retry, which hides the cause.
- **Evidence:** `screenshots/shots.spec.ts:36`. Slowed down without the save: 27 tokens revoked and two pictures lost. With it: none.

## 2027-01-01: The picture of the extra field shows it in the same dialog as the title

- **Decided by:** agent
- **Why:** In v17 there's no separate step for it. The field is under the title and summary, and the picture shows it empty, like the old one did.
- **Dropped:** A picture of a separate step, which doesn't exist any more. `index.md` and `docs/features/ticketType.md` still describe one, and are corrected with the pictures.
- **Evidence:** uSupport 17.1.0's demo site, `create-ticket-field`

## 2027-01-01: Dialogs are photographed without the page behind them

- **Decided by:** agent
- **Why:** The dashboard showed in the corners of the dialog pictures, so a change there would have replaced them too.
- **Dropped:** Pictures of the whole window, where the dialog is small.
- **Evidence:** `screenshots/shots.spec.ts`, `shootDialog`

## 2027-01-01: The sample tickets and names are made up for the docs

- **Decided by:** agent
- **Why:** uSupport's own test data says "Test ticket" and "Admin". The pictures also go on the README and the Marketplace.
- **Dropped:** Reusing the test data.
- **Evidence:** `screenshots/tickets.ts`, `screenshots/docs.config.ts`

## 2027-01-02: The home page fills in the whole dialog in one step

- **Decided by:** agent
- **Why:** In v17 the title, the summary and the extra field are in the same dialog. The extra field comes before the click on **Create ticket**, since it can't be filled in afterwards.
- **Dropped:** Keeping the extra field as its own step, which would still read as a separate screen.
- **Evidence:** `index.md:38`. uSupport 17.1.0, `create-ticket.modal.element.ts:63` and `ticket.view.element.ts:59`

## 2027-01-02: The picture of the ticket editor is on two pages

- **Decided by:** agent
- **Why:** The last step on the home page and the Tickets page both describe that screen. The old picture at the last step showed the dashboard, which isn't what the step says.
- **Dropped:** The new dashboard picture at the last step.
- **Evidence:** `index.md`, step 6. `docs/features/ticket.md:55`

## 2027-01-02: The pages say who gets comment emails

- **Decided by:** agent
- **Why:** The new Settings picture says the address gets "new tickets and comments from authors". The Settings and Comments pages said it gets every comment, which is wrong in 17.1.0 and was in 17.0.1.
- **Dropped:** Leaving the Comments page, which has no picture. It would contradict the Settings page.
- **Evidence:** `docs/features/settings.md:35`, `docs/features/comment.md:19`. uSupport 17.1.0, `uSupportTicketCommentController.cs:84`

## 2027-01-02: The run that makes a draft checks the built site too

- **Decided by:** user
- **Why:** GitHub holds back CI on a draft until someone clicks *Approve workflows to run*. Without that click, a page address that disappeared could go live. T8 adds the check, and R9 covers it.
- **Dropped:** Relying on the click. A GitHub App or personal token, which starts CI by itself but puts another key in the workflow.
- **Evidence:** run 53215180688 on pull request #4, `action_required` with no jobs

## 2027-01-02: The workflow that puts the site live gets new action versions too

- **Decided by:** agent
- **Why:** The user approved the update in `draft-docs.yml`. The three actions in `pages.yml` have the same problem: they run on Node 20, which GitHub has deprecated.
- **Dropped:** Leaving them, since they can't be tried before a merge to `main`.
- **Evidence:** `pages.yml`. `joshbeckman/notes`, run 53173547122, deploys with the same versions

## 2027-01-02: The history list on the Extending page leaves out EmailSentNotification

- **Decided by:** agent
- **Why:** It's new in 17.1.0, and the page should be right for 17.0.1 until the 17.1.0 draft adds it. That draft is also the real test of T5.
- **Dropped:** Adding it by hand now.
- **Evidence:** `docs/extending.md:42`, T9

## 2027-01-02: The 17.1.0 docs from pull request #4 are taken out again

- **Decided by:** user
- **Why:** #4 was merged into `feature/docs-workflow`. T9 adds 17.0.1 first and 17.1.0 after it, as real drafts. With 17.1.0 already there, the run for 17.0.1 would turn the code listings back. The merge is joined with the build's own version kept, so nothing on GitHub is rewritten.
- **Dropped:** Keeping the 17.1.0 docs. They would go live with the build instead of as a draft, and T9 would have to change.
- **Evidence:** merge commit `cf9c21c` on GitHub

## 2027-01-02: A run with a failed part opens the draft and then shows as failed

- **Decided by:** agent
- **Why:** The draft is what you need, and red is how you notice that something's wrong. If nothing changed because parts failed, there's no draft and the run is red.
- **Dropped:** A green run, where only the draft says that something is missing.
- **Evidence:** `draft-docs.yml`, the last step of the draft job

## 2027-01-02: A new run ends green when there's already a draft, a re-run of failed jobs ends red

- **Decided by:** agent
- **Why:** A new run did what it should: nothing. On a re-run, green would look as if the failed parts had been fixed.
- **Dropped:** Green for both, which also needs a condition on every later step.
- **Evidence:** `draft-docs.yml`, the first job and *Look for a draft* in the draft job

## 2027-01-02: When Claude's step fails, all its page edits are put back

- **Decided by:** agent
- **Why:** Half of its edits would look finished. The draft says the pages weren't edited, and that has to be true. The changelog and the listings stay, since the script copied them.
- **Dropped:** Keeping what it got done.
- **Evidence:** `draft-docs.yml`, *Put back the pages Claude changed*

## 2027-01-02: The log shows only a number and plain words about why Claude failed

- **Decided by:** agent
- **Why:** The user decided in T5 that the log gives the reason. Claude's own text could hold part of the release, or something GitHub reads as a command. The fixed fields are enough to tell a login that has expired from other failures.
- **Dropped:** Logging Claude's whole answer.
- **Evidence:** `whyClaudeFailed` in `scripts/release-content.mjs`. With a wrong login: 401, `authentication_error`

## 2027-01-02: Release notes that are missing, and a file that can't be cut up, don't turn the run red

- **Decided by:** agent
- **Why:** Nothing in the run failed. The release or the code is the way it is, and the draft says so under *Missing*.
- **Dropped:** Red for every *Missing* line.
- **Evidence:** `draft-docs.yml`, *Show that a part failed*

## 2027-01-02: A run from another branch than main opens a pull request that can't be merged by mistake

- **Decided by:** user
- **Why:** #4 was a test run, and it was merged. It looked like a real draft and said "Merging this puts it on the live site", and T7 in `PLAN.md` still said to merge it. Now a test is marked as a draft on GitHub and says it's a test (R16).
- **Dropped:** Only telling the user in the chat not to merge.
- **Evidence:** pull request #4, merge commit `cf9c21c`

## 2027-01-02: Only an address that ends its line becomes a link in the changelog

- **Decided by:** agent
- **Why:** GitHub's automatic notes write every address that way, and so does every plain address in uSupport's releases so far. Everything else stays as it was.
- **Dropped:** Linking every address anywhere in the notes. It took 33 lines of patterns, broke tables without spaces, pictures with `>` in their text and lists with a stray backtick, and took minutes on a hostile text. A small kramdown plugin, which the reviewer tried and which worked: it would be the repo's first Ruby code, for the same result on these notes.
- **Evidence:** `scripts/release-content.mjs:64`, pull request #10

## 2027-01-02: The access key may do more than start workflows

- **Decided by:** user
- **Why:** GitHub has no narrower key. Starting a workflow needs *Actions: Read and write*, which also stops, re-runs and deletes runs and turns workflows on and off. If it leaks, an older version of the docs site could probably be put back online until the next deploy. It can't change files or merge.
- **Dropped:** No key, which means starting every draft by hand. `repository_dispatch`, which needs a key that can push code.
- **Evidence:** GitHub docs, "Permissions required for fine-grained personal access tokens". `ARCHITECTURE.md`, Keys

## 2027-01-02: T10 is built in a separate copy of uSupport

- **Decided by:** user
- **Why:** Another build was going on in the user's own uSupport folder.
- **Dropped:** A worktree in that folder, where the two builds could get in each other's way.
- **Evidence:** the clone `uSupport-docs-workflow`, branch `feature/docs-workflow` off `v17/dev`

## 2027-01-02: The key is called DOCS_WORKFLOW_TOKEN in every package repo

- **Decided by:** agent
- **Why:** The name says what it opens, and the job T13 copies can keep it as it is.
- **Dropped:** A name per package, for one and the same key.
- **Evidence:** uSupport `.github/workflows/main.yml:63`

## 2027-01-02: A prerelease gets a draft too

- **Decided by:** agent
- **Why:** R1 says every release, and a prerelease goes to NuGet the same way. A draft nobody wants can be closed.
- **Dropped:** Skipping prereleases, which is one more condition that could keep a real release from getting its draft.
- **Evidence:** uSupport `.github/workflows/main.yml:2-5`. GitHub docs, "Events that trigger workflows", release

## 2027-01-02: The README and the Marketplace listing show all ten pictures

- **Decided by:** agent
- **Why:** The spec says the docs, the README and the listing show the same files. Both had eight before.
- **Dropped:** Keeping eight, with one picture of creating a ticket instead of three.
- **Evidence:** `SPEC.md`, *The pictures*. uSupport commit `2a0a651`, `README.md:33-42`

## 2027-01-02: The filled-in ticket comes before the one with an extra field

- **Decided by:** agent
- **Why:** The docs' front page shows them in that order. The other way round, a reader sees an empty form with an extra field first, and then a filled-in form where the field is gone.
- **Dropped:** The order in `SPEC.md`, which is a list of the pictures and not a rule about their order.
- **Evidence:** docs `index.md`, steps 2 and 3. uSupport `README.md:35-36`

## 2027-01-02: uSupport's v17/main is merged into the build's branch

- **Decided by:** agent
- **Why:** `v17/main` had the commit "Updated readme", which `v17/dev` didn't. It changes the same lines as T11, so merging the branch would have given a conflict.
- **Dropped:** Starting T11 from `v17/dev` and leaving the conflict to whoever merges.
- **Evidence:** uSupport commits `715d33c` and `eff4e89`

## 2027-01-02: For uSync and Automate, Claude names the new types that no page shows

- **Decided by:** agent
- **Why:** The script looks for class names, and the Automate page describes triggers by their names in the backoffice, like "Ticket Created". The script would name every new trigger, also one the page describes. Claude can miss one, so this is less certain than the script is for uSupport.
- **Dropped:** Running the script's check for them. Leaving the types out, as the first version did while the prompt still said a script lists them.
- **Evidence:** `scripts/draft-prompt.md:18`, `.github/workflows/draft-docs.yml:206`, T12's first review. None of Automate's 20 public class names is on its page

## 2027-01-02: Until the first entry, Changelog says that every release is on GitHub

- **Decided by:** agent
- **Why:** The heading goes live before the first entry does, and older releases aren't on the page. The line stays above the entries later.
- **Dropped:** An empty heading. A heading that the script adds with the first entry, as the plan has it on the pages.
- **Evidence:** `docs/usupportusync.md:16`, `docs/usupportautomate.md:50`

## 2027-01-02: The changelogs are put back after Claude's edits, in every run

- **Decided by:** agent
- **Why:** An instruction to Claude isn't a guarantee. What it writes under *Changelog* is dropped without a word in the draft. If it removes or renames the heading, the whole page goes back to how it was.
- **Dropped:** Only telling Claude to leave them alone. Closing the two pages to Claude, as they have more than the changelog.
- **Evidence:** `.github/workflows/draft-docs.yml:235`, `:261`, test "S3 AC4: Claude's changes under Changelog are undone, and the rest of the page stays"

## 2027-01-02: A second Changelog heading higher on a package page can cost the page its text

- **Decided by:** user
- **Why:** It takes a very odd answer from Claude, or a release text written to trick it. The pull request's changes show the removed lines.
- **Dropped:** Putting the whole page back unless it has exactly one such heading, which the reviewer suggested.
- **Evidence:** `scripts/release-content.mjs:340-343`, T12's first review

## 2027-01-02: T13 is built in separate copies of uSync and Automate

- **Decided by:** user
- **Why:** The user's own folders stay as they are, like with uSupport for T10 and T11.
- **Dropped:** A branch in the user's own folders, which mixes with anything open there.
- **Evidence:** the clones `uSupport-uSync-docs-workflow` off `v17/main` and `uSupport-Automate-docs-workflow` off `master`, both on `feature/docs-workflow`

## 2027-01-02: The uSync and Automate changelogs get every v17 release that exists

- **Decided by:** user
- **Why:** Readers see the whole v17 history, not only a link to GitHub.
- **Dropped:** Only the latest release of each. Leaving both empty until the next release. uSync's 1.x releases weren't in the question, and stay on GitHub only.
- **Evidence:** four runs by hand from `main` once T12 is there: uSync 17.0.0, and Automate 17.0.0, 17.0.1 and 17.1.0, one at a time per page

## 2027-01-02: A draft for an older release leaves the code listings and pictures alone

- **Decided by:** user
- **Why:** The docs show the newest version. A draft for 17.1.1 after 18.0.0 would put the listings and pictures back to the older one, and merging it would take away what 18.0.0 added.
- **Dropped:** Only a warning under *Please check*, which leaves undoing those files to the user. Leaving it, where the user has to spot it among the changed files.
- **Evidence:** the last review ran the script for 17.0.1 on today's docs: seven listings went back, and the draft said nothing. R17, S2 AC17 and AC18

## 2027-01-02: For an older release, new types are still named, and a prerelease counts as newer

- **Decided by:** agent
- **Why:** A type that's new in 17.1.1 and on no page is worth knowing about, also when 18.0.0 is out. And "newer" follows the same order that places the changelog entry, so 18.0.0-beta.1 is newer than 17.2.0.
- **Dropped:** A second way to compare versions, which skips prereleases. It's only needed if a prerelease is merged into the docs, and the draft says what it left alone.
- **Evidence:** `scripts/release-content.mjs:30`, `isOlder`

## 2027-01-02: The script and the facts about a package stay where they are

- **Decided by:** agent
- **Why:** The last review suggested moving the draft's text to its own file, and gathering what differs per package in one place. Both only move code that works, and the diff is already big.
- **Dropped:** Doing it now. Worth it when a fourth package comes, or the next time the draft's text changes a lot.
- **Evidence:** `BUILD-LOG.md`, the last review

## 2027-01-02: The four name patterns for the tests stay as they are in `CLAUDE.md`

- **Decided by:** agent
- **Why:** They cover all 121 tests today, and the stories stop at S7. CI runs the whole file, so a test that no pattern matches still runs before a merge.
- **Dropped:** A last pattern that takes everything the others don't. It's harder to read, and nothing needs it yet.
- **Evidence:** 121 of 121 ran in the four parts on 2027-01-02, `CLAUDE.md:22`, `.github/workflows/ci.yml`
