import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { addEntry } from './release-content.mjs';

// Real releases, as `gh release view <tag> --json body,tagName,publishedAt,url` returns them
const release1710 = {"body":"\r\nuSupport now tells you when a ticket email couldn't be sent.\r\n\r\n## Changes\r\n- \"Save and send email\" shows a warning when the email fails. It used to say the email was sent either way. The log has the reason.\r\n- A ticket's history only lists emails that were really sent.\r\n- A missing SMTP host counts as a failed email. Before, nothing was sent and nothing told you.\r\n- Saving a ticket with a status that doesn't exist, or creating one when no status is the default, now gives a clear error.\r\n\r\n## For developers\r\n- New `EmailSentNotification`, published after a ticket email is sent. `EmailSendingNotification` still goes out before.\r\n- New `TrySendEmail` on `IuSupportSettingsService`, which returns whether the email was sent. `SendEmail` still works.\r\n- Updating a ticket through the API returns `emailSent`.\r\n- `IuSupportSettingsService` and `IuSupportTicketService` have new methods. If you wrote your own version of either, add them before you upgrade.","publishedAt":"2026-12-23T16:01:40Z","tagName":"17.1.0","url":"https://github.com/Lantzify/uSupport/releases/tag/17.1.0"};
const release1701 = {"body":"## What's Changed\r\n* Added uSupport Automate links by @Lantzify in https://github.com/Lantzify/uSupport/pull/68\r\n* Fix vanishing tickets, unsaveable statuses and lost default status by @Lantzify in https://github.com/Lantzify/uSupport/pull/73\r\n\r\n\r\n**Full Changelog**: https://github.com/Lantzify/uSupport/compare/17.0.0...17.0.1","publishedAt":"2026-11-25T13:17:28Z","tagName":"17.0.1","url":"https://github.com/Lantzify/uSupport/releases/tag/17.0.1"};
const uSync1700 = {"body":"","publishedAt":"2026-11-13T15:10:27Z","tagName":"17.0.0","url":"https://github.com/Lantzify/uSupport-uSync/releases/tag/17.0.0"};

const older = '## 17.0.0\n- Support for Umbraco 17\n\n---\n\n## 2.4.1\n- Changed comment\n';
const changelog = `---\ntitle: Changelog\n---\n\n# Changelog\n\n${older}`;
const real = readFileSync(new URL('../docs/changelog.md', import.meta.url), 'utf8');
const text = release => release.body.replaceAll('\r\n', '\n').trim();
const entry = (page, tag) => page.split(`## ${tag}\n\n`)[1].split('\n\n---\n')[0];
const withBody = body => ({ ...release1710, body });

test('S3 AC1: the 17.1.0 entry is the release text word for word', () => {
  const { page } = addEntry(changelog, release1710);

  assert.equal(entry(page, '17.1.0'), text(release1710).replaceAll(/^## /gm, '### '));
});

// The site turns ... into one character, which breaks GitHub's compare address unless it's marked as a link
test('S3 AC1: notes made by GitHub are copied word for word', () => {
  const { page } = addEntry(changelog, release1701);
  const compare = 'https://github.com/Lantzify/uSupport/compare/17.0.0...17.0.1';

  assert.equal(
    entry(page, '17.0.1'),
    text(release1701).replace(/^## /, '### ').replace(compare, `<${compare}>`));
});

test('S3 AC1: Liquid in the notes is left for the site to show as text', () => {
  const { page } = addEntry(changelog, withBody('Use `{{ site.title }}` or {% include x %} {{{'));

  assert.equal(
    entry(page, '17.1.0'),
    'Use `{{ "{" }}{ site.title }}` or {{ "{" }}% include x %} {{ "{" }}{{ "{" }}{');
});

test('S3 AC1: a code block left open in the notes is closed', () => {
  const { page } = addEntry(changelog, withBody('Before\r\n```cs\r\nvar a = 1;'));

  assert.equal(entry(page, '17.1.0'), 'Before\n```cs\nvar a = 1;\n```');
});

test('S3 AC1: a page with Windows line endings keeps them', () => {
  const { page } = addEntry(changelog.replaceAll('\n', '\r\n'), release1710);

  assert.equal(page, addEntry(changelog, release1710).page.replaceAll('\n', '\r\n'));
  assert.match(page, /## 17\.1\.0\r\n/);
});

test('S3 AC2: headings in the notes are smaller than the version heading', () => {
  const body = '# Top\n## Under\nUnderlined\n---\n\n```\n# a comment\n```\n###### Deep';

  const { page } = addEntry(changelog, withBody(body));

  assert.equal(
    entry(page, '17.1.0'),
    '### Top\n#### Under\n#### Underlined\n\n```\n# a comment\n```\n###### Deep');
});

test('S3 AC3: 17.1.0 is above 17.0.1', () => {
  const { page } = addEntry(addEntry(changelog, release1701).page, release1710);

  assert.deepEqual(page.match(/^## .+/gm), ['## 17.1.0', '## 17.0.1', '## 17.0.0', '## 2.4.1']);
});

test('S3 AC3: a missed release goes below the newer ones', () => {
  const { page } = addEntry(addEntry(changelog, release1710).page, release1701);

  assert.deepEqual(page.match(/^## .+/gm), ['## 17.1.0', '## 17.0.1', '## 17.0.0', '## 2.4.1']);
});

test('S3 AC3: a release goes above its own prerelease', () => {
  const beta = { ...release1710, tagName: '17.1.0-beta.1' };

  const { page } = addEntry(addEntry(changelog, beta).page, release1710);

  assert.deepEqual(page.match(/^## 17\.1.+/gm), ['## 17.1.0', '## 17.1.0-beta.1']);
});

test('S3 AC5: the entries up to 17.0.0 keep their text', () => {
  const { page } = addEntry(real, { ...release1710, tagName: '99.0.0' });

  assert.match(page, /## 99\.0\.0/);
  assert.ok(page.endsWith(real.slice(real.indexOf('## 17.0.0'))));
});

test('S3 AC5: a version the changelog already has is not written again', () => {
  const edited = addEntry(changelog, release1710).page.replace('uSupport now tells', 'Now it tells');

  assert.match(edited, /Now it tells/);
  assert.equal(addEntry(edited, release1710).page, edited);
});

test('S3 AC6: the 17.0.0 entry warns that old email templates stop emails without a visible error', () => {
  const warned = real.split(/^## 17\.0\.0/m)[1].split(/^## /m)[0];

  // Without the empty line the warning styles the heading instead of the text
  assert.match(warned, /^\r?\n\r?\n\{: \.warning \}[^]*email templates[^]*emails stop without a visible error/);
});

// Runs the script as draft-docs.yml does, from the root of the docs and with another folder for missing.md
function runScript(t, release) {
  const root = mkdtempSync(join(tmpdir(), 'release-content-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const output = join(root, 'output');
  mkdirSync(output);
  mkdirSync(join(root, 'docs'));
  writeFileSync(join(root, 'docs/changelog.md'), '# Changelog\n\n## 2.4.1\n- Changed comment\n');
  writeFileSync(join(output, 'release.json'), JSON.stringify(release));

  const script = fileURLToPath(new URL('release-content.mjs', import.meta.url));
  execFileSync(process.execPath, [script, join(output, 'release.json'), output], { cwd: root });

  return file => readFileSync(join(root, file), 'utf8');
}

// uSync's 17.0.0 would count as already written beside uSupport's, so the page above only has 2.x
test('S3 AC7: a release without notes gets the version and a link to the release', t => {
  const read = runScript(t, uSync1700);

  assert.equal(
    read('docs/changelog.md'),
    `# Changelog\n\n## 17.0.0\n\n[Release on GitHub](${uSync1700.url})\n\n---\n\n## 2.4.1\n- Changed comment\n`);
});

test('S3 AC8: a release without notes is reported as missing them', t => {
  const read = runScript(t, uSync1700);

  assert.equal(read('output/missing.md'), '- The release has no notes, so the changelog entry only links to it.\n');
});

test('S3 AC8: a release with notes reports nothing missing', () => {
  const { page, missing } = addEntry(changelog, release1710);

  assert.match(page, /## 17\.1\.0/);
  assert.deepEqual(missing, []);
});
