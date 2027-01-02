# uSupport documentation

The docs site for uSupport, uSupport uSync and uSupport Automate, built with Jekyll. A merge to `main` puts it live.

## Drafts for a release

Publishing a release in a package repo starts `.github/workflows/draft-docs.yml` here, which opens a pull request with the changelog entry and page edits. For uSupport it also has code listings and pictures, unless the changelog already has a newer version. It can also be started by hand, under *Actions › Draft docs*.

- **The package repos start the workflow as it is on `main`.** A change to it, to `scripts/` or to `screenshots/` only counts for releases once it's merged.
- **Each package repo starts it from its own `.github/workflows/main.yml`,** and GitHub uses that file as it is at the release's tag. They send exactly `uSupport`, `uSupport-uSync` or `uSupport-Automate`.
- **A branch `draft/<package>-<tag>` stops every new run for that release,** also after its pull request is merged or closed. Delete the branch to run it again.
- **A run from another branch than `main` is a test.** Close its pull request without merging, and delete its branch.

## Pictures

uSupport's README and Marketplace listing show the pictures in `assets/` from `main`. Renaming one breaks both, and no test says so.

## Tests

`.github/workflows/ci.yml` has the commands. On Windows, run them from Git Bash, since many of the script's tests start bash and fail from PowerShell.

The script's tests take minutes on Windows, since many start bash or git and they run one at a time. Run them in parts side by side instead, with `--test-name-pattern`: `'^S2'`, `'^S3'`, `'^S4'` and `'^(S[1567]|R)'` cover them all.

A test never uses the real `gh`. Use the stand-in the tests have: an empty `GH_CONFIG_DIR` doesn't log `gh` out on Windows, where the login is also stored in the system.
