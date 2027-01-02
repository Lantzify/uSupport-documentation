# Spec: Docs workflow

Signed off: 2026-12-30

## Usage

### Publishing a release
You publish a release on GitHub, as today. The same day there's a draft pull request in the docs repo. Merging it puts it on the live site.

### The draft pull request

> **Docs for uSupport 17.1.0**
>
> ⚠️ **Missing:**
> - No new picture of the ticket history: it couldn't be taken, so the old one is still in place. [See the log]
>
> **What changed**
> - **Changelog:** 17.1.0 added, copied from the GitHub release.
> - **Code listings:** `IuSupportSettingsService`, `uSupportTicket` updated to the code in 17.1.0.
> - **Pictures:** 1 changed: the ticket editor.
> - **Extending:** added `EmailSentNotification`, because it's new in this release.
>
> **Please check**
> - The release says a missing SMTP host now counts as a failed email. I added that to Settings, but the release doesn't say whether it also applies to comment emails.
>
> Merging this puts it on the live site.

| When | The draft |
|---|---|
| Nothing is missing | leaves out the *Missing* part |
| Claude is sure about everything | leaves out *Please check* |
| The release has no notes | says so under *Missing*. The changelog entry is the version and a link to the release |
| No page needs changing | still comes, with the changelog entry |
| The changelog already has a newer version | leaves the code listings and pictures alone, and says so under *Missing* |
| The run was started from another branch than `main` | says it's a test instead of *Merging this puts it on the live site*, and can't be merged by mistake |

### Starting a draft by hand
In the docs repo on GitHub: **Actions › Draft docs › Run workflow**, then pick the package and type the release tag. This is for a release that was missed, or a draft you want made again.

### The pictures
Ten, all of uSupport: the Support dashboard, creating a ticket (type, extra field, details), the ticket editor, ticket history, ticket types, ticket statuses, settings, and the new ticket email. The docs, the GitHub README and the Marketplace listing show the same files.

![Ticket editor picture from the test](./mockups/ticket-editor.png)

### uSupport 2.x pages
Opens from the last group in the sidebar, and from Requirements on the Overview page.

![uSupport 2.x page mockup](./mockups/old-version.png)

[Mockup source](./mockups/old-version.html)

| When | The page |
|---|---|
| You follow *current page* in the notice | opens the same topic in the v17 docs |
| You search the site | 2.x pages aren't in the results |

## Rules
- **R1** Publishing a release of uSupport, uSync or Automate makes one draft pull request in the docs repo.
- **R2** Nothing reaches the live site until you merge.
- **R3** The changelog entry is the text of the GitHub release, with its headings made smaller to fit the page. Nobody rewrites it. Entries up to 17.0.0 keep the text they have today, and 17.0.0 gets the missing warning about old email templates.
- **R4** uSupport entries go in the changelog, newest first. uSync and Automate entries go under *Changelog* at the bottom of their own page.
- **R5** Code listings show the members of each public type, as they are at the release tag, without `using` lines, namespace or indentation. A file the script can't cut up keeps its old listing and is named under *Missing*.
- **R6** A public type that is new in the release and that no page shows is named under *Please check*.
- **R7** A picture is replaced only when the screen looks different.
- **R8** When a part fails, the draft still comes with the rest and says what's missing.
- **R9** If the site can't be built with the changes, or the built site fails its checks, such as a page address of today that no longer opens, the draft says so under *Missing*.
- **R10** Claude can read and edit files in the docs, and nothing else. It never holds a key that can change a repo.
- **R11** If a draft for the same release already exists, a new run stops and leaves it alone. To get a new one, close the draft and delete its branch first.
- **R12** A failure in drafting never stops or undoes the NuGet release.
- **R13** The 2.x pages are the docs from 2.4.1, with old pictures and two corrections: settings are edited in the backoffice, and `appsettings.json` is only read once, the first time 2.4.0 or later starts. The email templates are in `/Views/Partials/uSupport/Emails/`.
- **R14** The GitHub README and the Marketplace listing show the pictures in the docs repo, so they change when a draft is merged.
- **R15** Every docs link that works today still works.
- **R16** A run started from another branch than `main` is a test. Its pull request is marked as a draft on GitHub, so it can't be merged until someone marks it ready, and its title and text say it's a test.
- **R17** When the changelog already has a newer version, a draft leaves the code listings and pictures alone, and says so under *Missing*.

## Targets
- A draft is ready within an hour of publishing.
- Two runs against the same version change no pictures the second time.

## Tested through
- **The whole flow:** a run by hand for 17.0.1 and then 17.1.0. This also catches the docs up.
- **R3 to R6, R17:** unit tests of the script, with real release notes as input: 17.1.0 (headings), 17.0.1 (made by GitHub), uSync 17.0.0 (empty).
- **R15:** the site build, plus a check of today's page addresses against the built site, in CI and in the run that makes a draft.
