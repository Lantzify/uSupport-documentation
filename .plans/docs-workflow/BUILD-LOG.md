# Build log: Docs workflow

Branched from `main` at `660468bfb45d39f9bbb83b88c1ae0e3c0e3931a6`, the base the whole-feature review diffs from.

What each task built and how its review went, newest last. A task's commit has its id in the message (`git log --grep "T3 "`).

## T1: The reference pages show the same code as today, each listing from its own file

- **Built:** 13 listings in `_includes/usupport/`, one per type. `services.md` and `tables.md` include them.
- **Tests:** none, it's a refactor. The whole built site is identical before and after, with Windows and Linux line endings.
- **Review:** PASS in round 1.
- **Shortcuts kept:** none
- **Nits:** none
