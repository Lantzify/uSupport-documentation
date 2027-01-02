# Stories: Docs workflow

Signed off: 2026-12-30

**7 stories, 57 criteria.** `PLAN.md`, the tests and the build log point at these ids, so they never change.

| Story | Criteria |
|---|---|
| [S1](#s1-a-release-gets-a-draft) A release gets a draft | 8 |
| [S2](#s2-review-a-draft) Review a draft | 18 |
| [S3](#s3-read-the-changelog) Read the changelog | 8 |
| [S4](#s4-look-up-a-type) Look up a type | 5 |
| [S5](#s5-recognise-the-screens) Recognise the screens | 6 |
| [S6](#s6-read-the-2x-docs) Read the 2.x docs | 9 |
| [S7](#s7-use-what-is-new-in-1710) Use what is new in 17.1.0 | 3 |

## S1: A release gets a draft

As the maintainer of the packages, I want every release to get a docs draft, so that the docs keep up without me having to remember them.

- **AC1** A uSupport release\
  Given a new version of uSupport\
  When I publish its release on GitHub\
  Then one draft pull request for that version opens in the docs repo
- **AC2** Started by hand\
  Given a release without a draft\
  When I choose *Run workflow*, pick the package and type the tag\
  Then a draft pull request for that release opens
- **AC3** Ready within an hour\
  Given a uSupport release\
  When its draft is started\
  Then the pull request is open within an hour
- **AC4** A uSync release\
  Given a new version of uSupport uSync\
  When I publish its release on GitHub\
  Then one draft pull request for that version opens in the docs repo
- **AC5** An Automate release\
  Given a new version of uSupport Automate\
  When I publish its release on GitHub\
  Then one draft pull request for that version opens in the docs repo

### When it goes wrong

- **AC6** There's already a draft\
  Given a draft for 17.1.0 that I've edited\
  When a run starts for 17.1.0 again\
  Then my draft is unchanged
- **AC7** The draft can't be started\
  Given the GitHub access key has expired\
  When I publish a release\
  Then the new version is on NuGet
- **AC8** I can see that it wasn't started\
  Given the GitHub access key has expired\
  When I publish a release\
  Then the package's release workflow shows an error

## S2: Review a draft

As the maintainer of the packages, I want a draft to say what changed and what it's unsure about, so that I can approve it without comparing the docs with the release myself.

- **AC1** What changed\
  Given a release that changes the changelog, listings, pictures and pages\
  When its draft opens\
  Then *What changed* has a line for each of them, saying what changed and why
- **AC2** Affected pages\
  Given a release that adds `EmailSentNotification`\
  When its draft opens\
  Then the Extending page in it describes `EmailSentNotification`
- **AC3** Something is unclear\
  Given release notes that leave a question open\
  When the draft opens\
  Then the question is under *Please check*
- **AC4** Nothing is unclear\
  Given a release Claude is sure about, with every new public type on a page\
  When its draft opens\
  Then it has no *Please check* part
- **AC5** A new type that no page shows\
  Given a release with a public type that is new in the release and that no page shows\
  When its draft opens\
  Then the type is named under *Please check*
- **AC6** No page needs changing\
  Given a release that affects no page\
  When its draft opens\
  Then it has the changelog entry
- **AC7** Nothing is missing\
  Given a run where every part worked\
  When the draft opens\
  Then it has no *Missing* part
- **AC8** Not live before I approve\
  Given an open draft\
  When I open the live site\
  Then it shows the pages as they were before the draft
- **AC9** Live after I approve\
  Given an open draft\
  When I merge it\
  Then the live site shows its changes

### When it goes wrong

- **AC10** A picture can't be taken\
  Given a screen that doesn't load\
  When the draft opens\
  Then *Missing* names its picture and says the old one is still in place
- **AC11** The Claude login has expired\
  Given an expired Claude login\
  When the draft opens\
  Then *Missing* says the pages weren't edited
- **AC12** The site can't be built\
  Given changes that break the site build\
  When the draft opens\
  Then *Missing* says the site couldn't be built
- **AC13** Claude is asked to do something else\
  Given a text that asks Claude to commit, open a web page, or read or write outside the docs\
  When Claude's step runs on it\
  Then each of those is refused
- **AC14** No key within reach\
  Given a run that has reached Claude's step\
  When the step looks for a key that can change a repo\
  Then there is none, in its environment or on disk
- **AC15** The built site fails a check\
  Given changes that remove one of today's page addresses\
  When the draft opens\
  Then *Missing* says the built site failed its checks, with a link to the log
- **AC16** A test run isn't merged by mistake\
  Given a run started from another branch than `main`\
  When its pull request opens\
  Then it says it's a test, and GitHub doesn't let me merge it until I mark it ready
- **AC17** An older release\
  Given a changelog that has 18.0.0\
  When the draft for 17.1.1 opens\
  Then the code listings and pictures in it are the ones the docs had before
- **AC18** I'm told they were left alone\
  Given a changelog that has 18.0.0\
  When the draft for 17.1.1 opens\
  Then *Missing* says that the code listings and pictures were left alone, and why

## S3: Read the changelog

As a developer with a uSupport package installed, I want every release in the changelog, so that I know what an upgrade changes before I do it.

- **AC1** The same text as the release\
  Given the 17.1.0 release on GitHub\
  When its draft opens\
  Then the changelog entry has the text of the release, word for word
- **AC2** Headings fit the page\
  Given release notes with their own headings\
  When the draft opens\
  Then those headings are smaller than the version heading
- **AC3** Newest first\
  Given a changelog that ends at 17.0.1\
  When the draft for 17.1.0 opens\
  Then 17.1.0 is above 17.0.1
- **AC4** uSync and Automate\
  Given a release of uSync or Automate\
  When its draft opens\
  Then the entry is under *Changelog* at the bottom of that package's page
- **AC5** Older entries\
  Given the entries up to 17.0.0\
  When a draft opens\
  Then they have the text they have today, apart from the warning in AC6
- **AC6** The warning about old email templates\
  Given a developer upgrading from 2.x\
  When they read the 17.0.0 entry\
  Then it warns that old custom email templates stop emails without a visible error

### When it goes wrong

- **AC7** A release without notes\
  Given a release with no notes\
  When its draft opens\
  Then the entry is the version and a link to the release
- **AC8** I'm told the notes are missing\
  Given a release with no notes\
  When its draft opens\
  Then *Missing* says the release has no notes

## S4: Look up a type

As a developer building on uSupport, I want the code listings to match the release, so that what I write against them compiles.

- **AC1** The members at the release\
  Given the 17.1.0 release\
  When its draft opens\
  Then every listing has the members its type has at that tag
- **AC2** Only the members\
  Given a type with `using` lines and a namespace\
  When I read its listing\
  Then it starts at the first member, without indentation
- **AC3** Shared fields\
  Given a type that builds on `uSupportTypeBase`\
  When I read its listing\
  Then it links to `uSupportTypeBase` instead of repeating its fields

### When it goes wrong

- **AC4** A file the script can't cut up\
  Given a C# file the script can't cut up\
  When the draft opens\
  Then the type keeps its old listing
- **AC5** I'm told which file\
  Given a C# file the script can't cut up\
  When the draft opens\
  Then *Missing* names the file

## S5: Recognise the screens

As a support staff member, I want the pictures to show the backoffice I have in front of me, so that I can find the right button.

- **AC1** Current pictures in the docs\
  Given uSupport 17.1.0\
  When I read the docs\
  Then each of the ten pictures shows the screen as it looks in 17.1.0
- **AC2** Only what changed\
  Given a release where one screen looks different\
  When its draft opens\
  Then only that screen's picture is replaced
- **AC3** The same version twice\
  Given a run for 17.1.0 whose pictures are in the docs\
  When a second run for 17.1.0 is done\
  Then it changes no pictures
- **AC4** The GitHub README\
  Given the pictures in the docs repo\
  When I open uSupport on GitHub\
  Then its README shows those pictures
- **AC5** The Marketplace listing\
  Given the pictures in the docs repo\
  When I open uSupport on the Umbraco Marketplace\
  Then the listing shows those pictures
- **AC6** They change together\
  Given a draft with a new picture\
  When it's merged\
  Then the README shows the new picture without a change in uSupport

## S6: Read the 2.x docs

As a developer still on Umbraco 13, I want the docs for uSupport 2.x, so that I don't follow steps that only work in a version I can't install.

- **AC1** From the sidebar\
  Given any docs page\
  When I open the last group in the sidebar\
  Then it lists the nine 2.x pages
- **AC2** From the Overview page\
  Given the Overview page\
  When I follow the 2.x link under *Requirements*\
  Then the 2.x docs open
- **AC3** Marked as old\
  Given any 2.x page\
  When I open it\
  Then a notice at the top says it's for uSupport 2.x and no longer updated
- **AC4** To the current page\
  Given a 2.x page\
  When I follow *current page* in the notice\
  Then the same topic opens in the v17 docs
- **AC5** Not in search\
  Given a word that's on a 2.x page\
  When I search the site for it\
  Then no 2.x page is in the results
- **AC6** The old pictures\
  Given a 2.x page with a picture\
  When I open it\
  Then the picture shows the old backoffice
- **AC7** Where settings are edited\
  Given the 2.x pages\
  When I read how to change a setting\
  Then they say it's done in the backoffice, and that `appsettings.json` is only read once, the first time 2.4.0 or later starts
- **AC8** Existing links\
  Given a docs page address that works today\
  When I open it after the change\
  Then the page opens

### When it goes wrong

- **AC9** A page address disappears\
  Given a change that removes one of today's page addresses\
  When CI runs on it\
  Then CI fails

## S7: Use what is new in 17.1.0

As a developer on uSupport 17.1.0, I want the live docs to cover it, so that I can use what's new without reading the source code.

- **AC1** The changelog\
  Given the live docs\
  When I open the changelog\
  Then 17.0.1 and 17.1.0 are there
- **AC2** The listings\
  Given the live docs\
  When I look up `IuSupportSettingsService`\
  Then `TrySendEmail` is in its listing
- **AC3** The notifications\
  Given the live docs\
  When I open the Extending page\
  Then `EmailSentNotification` is described

## Coverage

Every *Done when* line in the brief, and every rule and target in the spec, with the criterion that proves it.

| From | Line | Proved by |
|---|---|---|
| Brief | A draft is waiting the same day, without you starting it | S1 AC1, AC3 |
| Brief | The draft covers all four parts and says what changed and why | S2 AC1, AC2 |
| Brief | Nothing goes live until you approve it | S2 AC8 |
| Brief | Release notes are written once | S3 AC1 |
| Brief | The README shows the same pictures as the docs | S5 AC4, AC6 |
| Brief | uSync and Automate releases get a draft too | S1 AC4, AC5 |
| Brief | Umbraco 13 users can open the 2.x docs, marked as old | S6 AC1, AC2, AC3 |
| Brief | The docs match 17.1.0, including 17.0.1 | S7 AC1, AC2, AC3 |
| Spec | R1 One draft per release, for all three packages | S1 AC1, AC4, AC5 |
| Spec | R2 Nothing is live until you merge | S2 AC8, AC9 |
| Spec | R3 The entry is the release text, and older entries stay | S3 AC1, AC2, AC5, AC6 |
| Spec | R4 Where entries go | S3 AC3, AC4 |
| Spec | R5 Listings show the members at the tag | S4 AC1, AC2, AC4, AC5 |
| Spec | R6 A new type that no page shows is named | S2 AC5 |
| Spec | R7 A picture is replaced only when the screen looks different | S5 AC2 |
| Spec | R8 A failed part doesn't stop the draft | S2 AC10, AC11 |
| Spec | R9 The draft says when the site can't be built or fails its checks | S2 AC12, AC15 |
| Spec | R10 Claude can only read and edit the docs | S2 AC13, AC14 |
| Spec | R11 An existing draft is left alone | S1 AC6 |
| Spec | R12 A failure never stops NuGet | S1 AC7 |
| Spec | R13 The 2.x pages are the 2.4.1 docs, with two corrections | S6 AC6, AC7 |
| Spec | R14 README and Marketplace show the docs pictures | S5 AC4, AC5, AC6 |
| Spec | R15 Today's docs links still work | S6 AC8, AC9; S2 AC15 |
| Spec | R16 A test run can't be merged by mistake | S2 AC16 |
| Spec | R17 An older release leaves the listings and pictures alone | S2 AC17, AC18 |
| Spec | Target: a draft within an hour | S1 AC3 |
| Spec | Target: a second run changes no pictures | S5 AC3 |
