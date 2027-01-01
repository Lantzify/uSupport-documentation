import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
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

// Runs the script as draft-docs.yml does, from the root of the docs and with other folders for the release's source and what the draft says
function runScript(t, release, { source = {}, before, listings = {}, pages = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'release-content-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (file, content) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  };
  for (const folder of ['output', 'source', '_includes/usupport']) mkdirSync(join(root, folder), { recursive: true });
  write('index.md', '# uSupport\n');
  write('docs/changelog.md', '# Changelog\n\n## 2.4.1\n- Changed comment\n');
  write('output/release.json', JSON.stringify(release));
  for (const [file, code] of Object.entries(source)) write(`source/${file}`, code);
  for (const [file, code] of Object.entries(before ?? {})) write(`before/${file}`, code);
  for (const [name, code] of Object.entries(listings)) write(`_includes/usupport/${name}.cs`, code);
  for (const [file, content] of Object.entries(pages)) write(file, content);

  const script = fileURLToPath(new URL('release-content.mjs', import.meta.url));
  const paths = ['output/release.json', 'output', 'source', ...(before ? ['before'] : [])];
  const args = [script, ...paths.map(path => join(root, path))];
  const run = () => execFileSync(process.execPath, args, { cwd: root });
  run();

  const read = file => readFileSync(join(root, file), 'utf8');
  read.listing = name => read(`_includes/usupport/${name}.cs`);
  read.run = run;
  return read;
}

// Real files from uSupport at 17.1.0, which start with a byte order mark, indent with tabs and end lines the Windows way
const csharp = (...lines) => `\uFEFF${lines.join('\r\n')}`;
const settingsService = csharp(
  'using uSupport.Dtos.Tables;',
  'using uSupport.Migrations.Schemas;',
  '',
  'namespace uSupport.Services.Interfaces',
  '{',
  '\tpublic interface IuSupportSettingsService',
  '\t{',
  '\t\tTask SendEmail(string toAddress, string subject, string templateViewPath, object model);',
  '\t\t/// <summary>',
  '\t\t/// Sends an email. A failure is logged and returned as false, never thrown.',
  '\t\t/// </summary>',
  '\t\tTask<bool> TrySendEmail(string toAddress, string subject, string templateViewPath, object model);',
  '\t}',
  '}');
const settingsMembers = `Task SendEmail(string toAddress, string subject, string templateViewPath, object model);
/// <summary>
/// Sends an email. A failure is logged and returned as false, never thrown.
/// </summary>
Task<bool> TrySendEmail(string toAddress, string subject, string templateViewPath, object model);
`;
const ticket = csharp(
  'using NPoco;',
  '',
  'namespace uSupport.Dtos.Tables',
  '{',
  '\tpublic class uSupportTicket',
  '\t{',
  '\t\t[ResultColumn]',
  '\t\tpublic uSupportUser? Author { get; set; }',
  '',
  '\t\t/// <summary>',
  '\t\t/// Set on the response when an update was asked to email the author; otherwise null.',
  '\t\t/// </summary>',
  '\t\t[ResultColumn]',
  '\t\tpublic bool? EmailSent { get; set; }',
  '\t}',
  '}');
const ticketStatus = csharp(
  'using System;',
  '',
  'namespace uSupport.Dtos.Tables',
  '{',
  '\tpublic class uSupportTicketStatus : uSupportTypeBase',
  '\t{',
  '\t\tpublic bool Default { get; set; }',
  '\t\tpublic bool Active { get; set; }',
  '\t}',
  '}');
const typeBase = csharp(
  'namespace uSupport.Dtos.Tables',
  '{',
  '\tpublic class uSupportTypeBase',
  '\t{',
  '\t\tpublic Guid Id { get; set; }',
  '\t\tpublic string? Icon { get; set; }',
  '\t}',
  '}');
const emailSent = csharp(
  'using Umbraco.Cms.Core.Notifications;',
  '',
  'namespace uSupport.Notifications.Tickets',
  '{',
  '\tpublic class EmailSentNotification : INotification',
  '\t{',
  '\t\tpublic Guid TicketId { get; }',
  '\t}',
  '}');
const old = 'public int Old { get; set; }\n';

test('S4 AC1: a listing has the members its type has at the tag', t => {
  const read = runScript(t, release1710, {
    source: { 'Services/Interfaces/IuSupportSettingsService.cs': settingsService, 'Dtos/Tables/uSupportTicket.cs': ticket },
    listings: { IuSupportSettingsService: old, uSupportTicket: old },
  });

  assert.equal(read.listing('IuSupportSettingsService'), settingsMembers);
  assert.equal(
    read.listing('uSupportTicket'),
    '[ResultColumn]\npublic uSupportUser? Author { get; set; }\n\n/// <summary>\n'
      + '/// Set on the response when an update was asked to email the author; otherwise null.\n'
      + '/// </summary>\n[ResultColumn]\npublic bool? EmailSent { get; set; }\n');
});

test('S4 AC1: braces in comments, strings and method bodies stay inside the type', t => {
  const members = [
    'public string Subject { get; set; } = "Ticket \'{ExternalTicketId}\' }";',
    '// a closing } and an unmatched "',
    '/* { */',
    'public char Open => \'{\';',
    'public string Path = @"C:\\";',
    'public string Json = """',
    '  { "a":',
    '  """;',
    '#region Bob\'s {',
    'public void Reset()',
    '{',
    '    Subject = $"{Open}";',
    '}',
    '#endregion',
  ];
  const source = `namespace A;\n\npublic class uSupportSettings\n{\n${members.map(line => `    ${line}`).join('\n')}\n}\n\npublic class Other { }\n`;
  const read = runScript(t, release1710, { source: { 'uSupportSettings.cs': source }, listings: { uSupportSettings: old } });

  assert.equal(read.listing('uSupportSettings'), `${members.join('\n')}\n`);
  assert.equal(read('output/missing.md'), '');
});

test('S4 AC1: C# that looks like Liquid is left for the site to show as text', t => {
  const source = 'public class uSupportSettings\n{\n\tpublic string A = "{{ site.title }} {% include x %}";\n}\n';
  const read = runScript(t, release1710, { source: { 'uSupportSettings.cs': source }, listings: { uSupportSettings: old } });

  assert.equal(read.listing('uSupportSettings'), 'public string A = "{{ "{" }}{ site.title }} {{ "{" }}% include x %}";\n');
});

test('S4 AC1: a second run changes nothing', t => {
  const read = runScript(t, release1710, {
    source: { 'IuSupportSettingsService.cs': settingsService },
    listings: { IuSupportSettingsService: old },
  });
  const first = [read.listing('IuSupportSettingsService'), read('docs/changelog.md')];

  read.run();

  assert.equal(first[0], settingsMembers);
  assert.deepEqual([read.listing('IuSupportSettingsService'), read('docs/changelog.md')], first);
});

test('S4 AC1: a listed type that the release no longer has is named and keeps its listing', t => {
  const read = runScript(t, release1710, { listings: { uSupportSettings: old } });

  assert.equal(read.listing('uSupportSettings'), old);
  assert.equal(
    read('output/please-check.md'),
    '- `uSupportSettings` has a listing but wasn\'t found in the release, so the listing is the old one.\n');
});

test('S4 AC2: a listing starts at the first member, without indentation', t => {
  const read = runScript(t, release1710, {
    source: { 'IuSupportSettingsService.cs': settingsService },
    listings: { IuSupportSettingsService: old },
  });

  assert.match(read.listing('IuSupportSettingsService'), /^Task SendEmail\([^\n]+\n\/\/\/ <summary>\n/);
  assert.doesNotMatch(read.listing('IuSupportSettingsService'), /using|namespace|interface|^\s/m);
});

// Real lines from uSupport 17.0.1, where a file indents with both tabs and 8 spaces
test('S4 AC2: tabs and 8 spaces are the same indentation', t => {
  const spacesFirst = csharp(
    '\tpublic class uSupportTicket',
    '\t{',
    '        public Guid Id { get; set; }',
    '\t\tpublic string Title { get; set; }',
    '',
    '\t\t[ResultColumn]',
    '\t\tpublic uSupportUser? Author { get; set; }',
    '        public DateTime Submitted { get; set; }',
    '\t}');
  const tabsFirst = csharp(
    '\tpublic class uSupportTicketType : uSupportTypeBase',
    '\t{',
    '\t\tpublic string? Description { get; set; }',
    '        public int PropertyId { get; set; }',
    '    }');
  const read = runScript(t, release1701, {
    source: { 'uSupportTicket.cs': spacesFirst, 'uSupportTicketType.cs': tabsFirst },
    listings: { uSupportTicket: old, uSupportTicketType: old },
  });

  assert.equal(
    read.listing('uSupportTicket'),
    'public Guid Id { get; set; }\npublic string Title { get; set; }\n\n[ResultColumn]\n'
      + 'public uSupportUser? Author { get; set; }\npublic DateTime Submitted { get; set; }\n');
  assert.equal(read.listing('uSupportTicketType'), 'public string? Description { get; set; }\npublic int PropertyId { get; set; }\n');
});

test('S4 AC3: a listing of a type that builds on uSupportTypeBase has only its own fields', t => {
  const read = runScript(t, release1710, {
    source: { 'uSupportTicketStatus.cs': ticketStatus, 'uSupportTypeBase.cs': typeBase },
    listings: { uSupportTicketStatus: old, uSupportTypeBase: old },
  });

  assert.equal(read.listing('uSupportTicketStatus'), 'public bool Default { get; set; }\npublic bool Active { get; set; }\n');
});

test('S4 AC3: the tables page links each type that builds on uSupportTypeBase to it', () => {
  const page = readFileSync(new URL('../docs/references/tables.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');

  for (const type of ['uSupportTicketType', 'uSupportTicketStatus']) {
    const intro = page.split(`## ${type}\n`)[1].split('```')[0];
    assert.match(intro, /\]\(#usupporttypebase\)/, type);
  }
});

const uncuttable = {
  'a record that takes its members as parameters': 'public record uSupportSettings(Guid Id, string Name)\n{\n\tpublic int A { get; set; }\n}\n',
  'a brace that never closes': 'public class uSupportSettings\n{\n\tpublic int A { get; set; }\n',
  'a comment that never closes': 'public class uSupportSettings\n{\n\t/* \n}\n',
  'a string that never closes': 'public class uSupportSettings\n{\n\tstring A = "x;\n}\n',
  'a type split over two declarations': 'public partial class uSupportSettings { }\npublic partial class uSupportSettings { }\n',
  'a line that would end the code block': 'public class uSupportSettings\n{\n\t/*\n```\n\t*/\n}\n',
};

for (const [what, source] of Object.entries(uncuttable)) {
  test(`S4 AC4: ${what} leaves the old listing`, t => {
    const read = runScript(t, release1710, {
      source: { 'uSupportSettings.cs': source, 'IuSupportSettingsService.cs': settingsService },
      listings: { uSupportSettings: old, IuSupportSettingsService: old },
    });

    assert.equal(read.listing('IuSupportSettingsService'), settingsMembers);
    assert.equal(read.listing('uSupportSettings'), old);
    assert.match(read('output/missing.md'), /uSupportSettings\.cs/);
  });
}

test('S4 AC5: a file the script can\'t cut up is named under Missing', t => {
  const read = runScript(t, release1710, {
    source: { 'Dtos/Tables/uSupportSettings.cs': uncuttable['a brace that never closes'] },
    listings: { uSupportSettings: old },
  });

  assert.equal(
    read('output/missing.md'),
    '- The script couldn\'t cut up `Dtos/Tables/uSupportSettings.cs`, so any listing from it is the old one.\n');
});

test('S4 AC5: a file is named when the break hides the type it lists', t => {
  // The string that never closes runs into the next one, and takes the declaration between them with it
  const source = '[Obsolete(@"Old)]\npublic class uSupportSettings\n{\n\tpublic string A = "x";\n}\n';
  const read = runScript(t, release1710, { source: { 'uSupportSettings.cs': source }, listings: { uSupportSettings: old } });

  assert.equal(read.listing('uSupportSettings'), old);
  assert.equal(read('output/missing.md'), '- The script couldn\'t cut up `uSupportSettings.cs`, so any listing from it is the old one.\n');
});

test('S4 AC5: a type with another partial half that isn\'t marked public keeps its listing, and both files are named', t => {
  const read = runScript(t, release1710, {
    source: {
      'uSupportSettings.cs': 'public partial class uSupportSettings\n{\n\tpublic int A { get; set; }\n}\n',
      'uSupportSettings.More.cs': 'partial class uSupportSettings\n{\n\tpublic int B { get; set; }\n}\n',
    },
    listings: { uSupportSettings: old },
  });

  assert.equal(read.listing('uSupportSettings'), old);
  for (const file of [/`uSupportSettings\.cs`/, /`uSupportSettings\.More\.cs`/]) assert.match(read('output/missing.md'), file);
});

test('S4 AC4: a class or struct with a primary constructor leaves the old listing', t => {
  const read = runScript(t, release1710, {
    source: {
      'uSupportSettings.cs': 'public class uSupportSettings(int id)\n{\n\tpublic int Id => id;\n}\n',
      'uSupportUser.cs': 'public readonly struct uSupportUser<T> (T id)\n{\n\tpublic T Id => id;\n}\n',
      // Brackets after the colon aren't a constructor of the type itself
      'uSupportTicket.cs': 'public class uSupportTicket<T> : Base<(int, string)> where T : new()\n{\n\tpublic T? A { get; set; }\n}\n',
    },
    listings: { uSupportSettings: old, uSupportUser: old, uSupportTicket: old },
  });

  assert.equal(read.listing('uSupportSettings'), old);
  assert.equal(read.listing('uSupportUser'), old);
  assert.equal(read.listing('uSupportTicket'), 'public T? A { get; set; }\n');
  assert.match(read('output/missing.md'), /uSupportSettings\.cs[^]*uSupportUser\.cs/);
  assert.doesNotMatch(read('output/missing.md'), /uSupportTicket/);
});

test('S2 AC5: a generic delegate is named by its own name, not by what it returns', t => {
  const source = 'public delegate Task<T> Loader<T>(int id);\npublic delegate Dictionary<string, List<T>> Grouper<in T> (T item);\npublic delegate Task<(int, string)> Splitter(int id);\n';
  const read = runScript(t, release1710, { source: { 'Loader.cs': source } });

  assert.equal(read('output/please-check.md'), '- No page shows these new public types: `Grouper`, `Loader`, `Splitter`.\n');
});

test('S2 AC5: a name in another type\'s listing doesn\'t count as shown', t => {
  const read = runScript(t, release1710, {
    source: {
      'uSupportTicket.cs': 'public class uSupportTicket\n{\n\tpublic Priority Priority { get; set; }\n}\n',
      'Priority.cs': 'public enum Priority { Low }\n',
      // Has a listing of its own, which no page includes yet
      'uSupportUser.cs': 'public class uSupportUser\n{\n\tpublic int Id { get; set; }\n}\n',
    },
    before: { 'uSupportTicket.cs': 'public class uSupportTicket { }\n' },
    listings: { uSupportTicket: old, uSupportUser: old },
    pages: { 'docs/references/tables.md': '{% include usupport/uSupportTicket.cs %}\n' },
  });

  assert.equal(read('output/please-check.md'), '- No page shows these new public types: `Priority`.\n');
});

test('S2 AC5: a new type that no page shows is named under Please check', t => {
  const read = runScript(t, release1710, {
    source: {
      'uSupportTicketStatus.cs': ticketStatus,
      'uSupportTypeBase.cs': typeBase,
      'EmailSentNotification.cs': emailSent,
      'IuSupportSettingsService.cs': settingsService,
      'Old.cs': 'public static class uSupportOldHelper { }\n',
      'Other.cs': 'public static class uSupportPageHelper { }\npublic delegate Task<int> Sender(string to);\npublic enum Kind { A }\n'
        + 'public record struct Point(int X);\ninternal class Hidden { }\n// public class Commented { }\n',
    },
    // The type that was already there has moved to another file since
    before: {
      'Dtos/Tables/uSupportTicketStatus.cs': ticketStatus,
      'Old/Helper.cs': 'public static class uSupportOldHelper { }\ninternal class uSupportPageHelper { }\n',
    },
    listings: { uSupportTicketStatus: old },
    // The changelog gets the new type's name from the release notes, which doesn't describe it
    pages: {
      'docs/references/tables.md': '## uSupportTicketStatus\n',
      'docs/features/settings.md': 'Uses `IuSupportSettingsService` and uSupportTypeBase.\n',
    },
  });

  assert.match(read('docs/changelog.md'), /EmailSentNotification/);
  assert.equal(
    read('output/please-check.md'),
    '- No page shows these new public types: `EmailSentNotification`, `Kind`, `Point`, `Sender`, `uSupportPageHelper`.\n');
  assert.equal(read('output/missing.md'), '');
});

test('S2 AC5: without a release before, every type that no page shows is new', t => {
  const read = runScript(t, release1710, { source: { 'EmailSentNotification.cs': emailSent } });

  assert.equal(read('output/please-check.md'), '- No page shows these new public types: `EmailSentNotification`.\n');
});

test('S2 AC5: the release before is the closest lower version, not the one published last', t => {
  const root = mkdtempSync(join(tmpdir(), 'release-content-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const releases = join(root, 'releases.json');
  // As `gh release list --json tagName` returns them, newest published first. 17.0.1 was published late
  const tags = ['17.0.1', '17.1.0', '17.1.0-beta.1', '17.0.0', '2.4.1', 'v2.0.0'];
  writeFileSync(releases, JSON.stringify(tags.map(tagName => ({ tagName }))));
  const script = fileURLToPath(new URL('release-content.mjs', import.meta.url));
  const before = tag => execFileSync(process.execPath, [script, '--before', tag, releases], { cwd: root, encoding: 'utf8' });

  assert.equal(before('17.1.0'), '17.1.0-beta.1\n');
  assert.equal(before('17.1.0-beta.1'), '17.0.1\n');
  assert.equal(before('17.0.1'), '17.0.0\n');
  assert.equal(before('17.0.0'), '2.4.1\n');
  assert.equal(before('2.4.1'), '');
});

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
