# Notes for the agents

- **T10, T11 and T12 are built, don't build them again.** T10 stays unticked until the first uSupport release opens a draft. Only T13 is left to build, and then the review of the whole feature.
- **First, look at T12's two runs on GitHub,** for uSync 17.0.0 and Automate 17.1.0, started from this branch (`gh run list`, `gh pr list --state all`). Check the entries, Claude's page edits and *Please check* against the releases, and write the result in `BUILD-LOG.md` under T12. uSync's must say under *Missing* that the release has no notes.
- **Both pull requests are tests.** They're closed without merging, and the branches `draft/uSupport-uSync-17.0.0` and `draft/uSupport-Automate-17.1.0` are deleted. Otherwise a real run for those tags stops at once.
- **T12 has to be on the docs repo's `main` before T13 can work:** the package repos start the workflow as it is on `main`.
- **T13 is in two other repos, and the user hasn't said yes to a place to work yet.** Ask first, and suggest a separate clone of each next to the docs repo, like `uSupport-docs-workflow` for T10 and T11. Never touch the user's own folders of any package. Nothing is pushed by us.
- **T13 copies uSupport's job,** see *For later tasks* under T10 in `BUILD-LOG.md`. The package is sent as `uSupport-uSync` or `uSupport-Automate`. The default branches are `v17/main` (uSync) and `master` (Automate), and GitHub uses the workflow file at the release's tag.
- **Open question for the user:** once T12 is on `main`, both changelogs are still empty. Runs by hand can fill them: uSync 17.0.0, and Automate 17.0.0, 17.0.1 and 17.1.0. One draft at a time per page, as each adds to the same place.
- uSupport's commits are short, lowercase and without a prefix, with `(docs-workflow T11)` last. Look at `git log` for the other two.
- **A folder may be on a detached commit** with the changes open for reading. Compare with the branch before `git switch -f`: a difference is the user's edit.
- **Real `gh` in a test:** an empty `GH_CONFIG_DIR` doesn't log it out on this machine, the login also sits in Windows. Point it at a fake server or block the network.
- **The branches `draft/uSupport-17.0.1` and `draft/uSupport-17.1.0` are still on GitHub.** A run for those tags stops at once and changes nothing, which makes 17.1.0 a safe test of the access key.
