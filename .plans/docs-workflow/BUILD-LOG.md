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
- **Nits:**
  - `scripts/release-content.mjs:38`: the comment says what the code does. Remove it, or give the check a name.
  - `scripts/release-content.mjs:12`, `:14`, `:15`, `:21` and its test: keeping Windows line endings only matters when the script is run by hand on Windows, so it can go.
  - `scripts/release-content.test.mjs:110`: the comment repeats the code. Remove it.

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
- **Nits:**
  - `scripts/release-content.test.mjs:348`: no test says that a type with a single `partial` declaration is still cut.
  - `scripts/release-content.mjs:96`: call `halves` `partialFiles`, and remove the comment above it.
  - `scripts/release-content.mjs:98`: when a broken file hides a listed type, the draft names the file and also says the type wasn't found. The second line is misleading.
  - `scripts/release-content.mjs:73`: nothing imports `releaseBefore`, so it needs no `export`.
  - `scripts/release-content.mjs`, `cutUp`: the handling of a byte order mark and Windows line endings changes no test and no listing. It can go.
  - `scripts/release-content.mjs`, above `cutUp`, and `draft-docs.yml:117`: both comments repeat the code. Remove them.
  - `scripts/release-content.test.mjs:139`: the files are shortened, not "real files". Say "Shortened from".
