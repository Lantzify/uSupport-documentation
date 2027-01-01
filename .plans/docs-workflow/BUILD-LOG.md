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

**Not ticked yet:** S1 AC2 is only proven by a run on GitHub, after this is merged to `main`. Then: the first run opens the draft, and a second one, after merging it into `feature/docs-workflow`, changes no picture.

- **Built:** `draft-docs.yml` with a picture job and a job that opens the pull request, and the dashboard picture test in `screenshots/`.
- **Tests:** no automated test for S1 AC2. Checked on Windows against uSupport 17.1.0: the picture is taken, reruns on a fresh database don't change it, and a changed one is replaced. The tag check takes good tags and refuses bad ones. The step that opens the draft has only been read, not run.
- **Review:** PASS in round 2. Round 1: the picture job could write to the cache the publishing jobs use, and the picture test started with a revoked login.
- **Shortcuts kept:** up to three tries on the demo site's login, as `ARCHITECTURE.md` chose. The first try hung in 3 of 4 fresh starts in the last review.
- **Edge cases left:** a run started from a tag instead of a branch pushes the draft branch but can't open the pull request. If opening it fails, the branch has to be deleted before the next run.
- **Nits:** none
