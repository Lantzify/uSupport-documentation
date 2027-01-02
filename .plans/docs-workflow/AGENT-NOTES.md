# Notes for the agents

- **T10 and T11 are built, don't build them again.** T10 stays unticked until the first uSupport release opens a draft. Start with T12.
- **T12 is in the docs repo only.** This branch has everything that's on `main`, as #12 is merged. Its *Try it* needs the branch pushed, and runs from this branch open as test drafts on GitHub.
- **Lines for T12 in `BUILD-LOG.md`** are under T3, T4 and T5: the test for a page without any entry, the two pages not counting as showing a type, and Claude leaving their changelogs alone.
- **uSupport:** the separate clone `uSupport-docs-workflow`, in the same folder as the docs repo, was approved for T10 and T11. Never touch the user's other uSupport folder. T13 needs the user's yes for where to work on uSync and Automate. Nothing is pushed by us.
- uSupport's commits are short, lowercase and without a prefix, with `(docs-workflow T11)` last. Look at `git log` for the other two.
- **A folder may be on a detached commit** with the changes open for reading. Compare with the branch before `git switch -f`: a difference is the user's edit.
- **Real `gh` in a test:** an empty `GH_CONFIG_DIR` doesn't log it out on this machine, the login also sits in Windows. Point it at a fake server or block the network.
- **The branches `draft/uSupport-17.0.1` and `draft/uSupport-17.1.0` are still on GitHub.** A run for those tags stops at once and changes nothing, which makes 17.1.0 a safe test of the access key.
