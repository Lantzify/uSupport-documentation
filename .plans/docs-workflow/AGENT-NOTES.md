# Notes for the agents

- **T10 is built, don't build it again.** It stays unticked until the first uSupport release opens a draft. Start with T11.
- **uSupport:** work in the separate clone `uSupport-docs-workflow`, in the same folder as the docs repo, which the user approved for T10 and T11. Never touch the user's other uSupport folder. Nothing is pushed by us.
- Before T11, see if T10's branch `feature/docs-workflow` is merged, and start from the newest `v17/dev` then. On 2027-01-02 `v17/main` had a README commit ("Updated readme") that `v17/dev` didn't, and T11 changes the README.
- uSupport's commits are short, lowercase and without a prefix. Put `(docs-workflow T11)` last.
- **The folder may be on a detached commit** with the changes open for reading. Compare with the branch before `git switch -f`: a difference is the user's edit.
- **Real `gh` in a test:** an empty `GH_CONFIG_DIR` doesn't log it out on this machine, the login also sits in Windows. Point it at a fake server or block the network.
- **The branches `draft/uSupport-17.0.1` and `draft/uSupport-17.1.0` are still on GitHub.** A run for those tags stops at once and changes nothing, which makes 17.1.0 a safe test of the access key.
