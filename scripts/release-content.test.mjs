import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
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

// The site shows a bare address as text, unlike GitHub
test('S3 AC1: notes made by GitHub are copied word for word, with their addresses as links', () => {
  const { page } = addEntry(changelog, release1701);

  // Every address in these notes ends its line
  assert.equal(
    entry(page, '17.0.1'),
    text(release1701).replace(/^## /, '### ').replace(/https:\S+/g, '<$&>'));
});

test('S3 AC1: an address that isn\'t bare at the end of a line, or that is in code, stays as it is', () => {
  const body = [
    '```', 'Run https://a.b/fenced', '```',
    'See https://a.b/middle for more',
    'See https://a.b/stop.',
    'See (at https://a.b/round)',
    'See **at https://a.b/bold**',
    'See `at https://a.b/tick`',
    'See "at https://a.b/quote"',
    '[text](https://a.b/link)',
    '<https://a.b/marked>',
    'address=https://a.b/joined',
    '|a|b|', '|-|-|', '|c| https://a.b/cell|',
  ].join('\n');

  const { page } = addEntry(changelog, withBody(body));

  assert.equal(entry(page, '17.1.0'), body);
});

test('S3 AC1: an address with http, a closing slash or a letter like å is a link, and one followed by a space isn\'t', () => {
  const body = 'http://a.b/page\nSee https://a.b/\nSee https://a.b/å\nSee https://a.b/c \nend';

  const { page } = addEntry(changelog, withBody(body));

  assert.equal(entry(page, '17.1.0'), '<http://a.b/page>\nSee <https://a.b/>\nSee <https://a.b/å>\nSee https://a.b/c \nend');
});

// The site turns ... into one character, which breaks GitHub's compare address unless it's marked as a link
test('S3 AC1: a compare address in the middle of a line is marked as a link', () => {
  const { page } = addEntry(changelog, withBody('See https://a.b/compare/1...2 for more'));

  assert.equal(entry(page, '17.1.0'), 'See <https://a.b/compare/1...2> for more');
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

const workflow = readFileSync(new URL('../.github/workflows/draft-docs.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const jobs = workflow.split(/\n(?=  [\w-]+:\n)/);
const stepsOf = part => part.split(/\n(?=      - )/);
// A job at a time, so a step ends where its job does
const steps = jobs.flatMap(stepsOf);
const claudeStep = steps.find(step => /\bclaude -p\b/.test(step)) ?? '';
const job = name => jobs.find(part => part.startsWith(`  ${name}:\n`)) ?? '';
const step = name => steps.find(part => part.includes(`- name: ${name}\n`)) ?? '';

const spec = readFileSync(new URL('../screenshots/shots.spec.ts', import.meta.url), 'utf8');
const pictureNames = [...spec.matchAll(/'([\w-]+)\.png'/g)].map(([, name]) => name);
const listOf = names => names.map(name => `${name}.png\n`).join('');
const runUrl = 'https://github.com/Lantzify/uSupport-documentation/actions/runs/1';

// A step's env as GitHub fills it in, from the workflow's own lines and how the draft job's steps ended
function stepEnv(name, outcomes = {}, outputs = {}, pkg = 'uSupport') {
  const ran = Object.fromEntries(stepsOf(job('draft')).flatMap(part => {
    const id = part.match(/^ +(?:- )?id: ([\w-]+)$/m)?.[1];
    if (!id) return [];
    const outcome = outcomes[id] ?? 'success';
    // A step that goes on after failing ends as a success
    const conclusion = outcome === 'failure' && /^ +continue-on-error: true$/m.test(part) ? 'success' : outcome;
    return [[id, { outcome, conclusion, outputs: outputs[id] ?? {} }]];
  }));
  const contexts = {
    steps: ran,
    inputs: { package: pkg, tag: '17.1.0' },
    github: { server_url: 'https://github.com', repository: 'Lantzify/uSupport-documentation', run_id: 1, token: 'token' },
  };
  const value = expression => new Function(...Object.keys(contexts), `return ${expression.replaceAll('.', '?.')} ?? ''`)(...Object.values(contexts));
  const block = step(name).match(/^        env:((?:\n {10}.*)+)/m)?.[1] ?? '';

  return Object.fromEntries([...block.matchAll(/^ {10}(\w+): (.*)$/gm)]
    .map(([, key, written]) => [key, written.replace(/\$\{\{ (.*?) \}\}/g, (_, expression) => value(expression))]));
}

function runScript(t, release, { source = {}, before, listings = {}, pages = {} } = {}) {
  const root = tempFolder(t);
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
  write('screenshots/shots.spec.ts', spec);
  write('output/taken.txt', listOf(pictureNames));

  const script = fileURLToPath(new URL('release-content.mjs', import.meta.url));
  const node = (mode, ...paths) => execFileSync(process.execPath, [script, mode, ...paths.map(path => join(root, path))], { cwd: root });
  const run = () => {
    execFileSync(process.execPath, [script, '--changelog', 'uSupport', join(root, 'output/release.json'), join(root, 'output')], { cwd: root });
    node('--listings', 'output', 'source', ...(before ? ['before'] : []));
  };
  run();

  const read = file => readFileSync(join(root, file), 'utf8');
  read.root = root;
  read.listing = name => read(`_includes/usupport/${name}.cs`);
  read.run = run;
  read.write = write;
  read.draft = outcomes => execFileSync(process.execPath, [script, '--draft', '17.1.0', join(root, 'output')],
    { cwd: root, encoding: 'utf8', env: { ...process.env, ...stepEnv('Open the draft', outcomes) } });
  return read;
}

// Shortened from uSupport 17.1.0's files, which start with a byte order mark, indent with tabs and end lines the Windows way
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
const sureAnswer = JSON.stringify({ structured_output: { pages: [], pleaseCheck: [] } });
// runScript copies the changelog entry first, so its drafts have that line too
const entryOnly = '**What changed**\n\n- **Changelog:** 17.1.0 added, copied from the GitHub release.\n';
const onlyCheck = line => `${entryOnly}\n**Please check**\n\n- ${line}\n\nMerging this puts it on the live site.\n`;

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

test('S4 AC1: a type with a single partial declaration is still cut', t => {
  const source = 'public partial class uSupportSettings\n{\n\tpublic int A { get; set; }\n}\n';
  const read = runScript(t, release1710, { source: { 'uSupportSettings.cs': source }, listings: { uSupportSettings: old } });

  assert.equal(read.listing('uSupportSettings'), 'public int A { get; set; }\n');
  assert.equal(read('output/missing.md'), '');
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
  // A break in a file that doesn't declare the type says nothing about it
  const source = { 'Other.cs': 'public class Other\n{\n' };
  const read = runScript(t, release1710, { source, listings: { uSupportSettings: old } });

  assert.equal(read.listing('uSupportSettings'), old);
  assert.equal(
    read('output/please-check.md'),
    '- `uSupportSettings` has a listing but wasn\'t found in the release, so the listing is the old one.\n');
});

test('S2 AC1: the name of a listing that the release no longer has is cleaned', t => {
  const read = runScript(t, release1710, { listings: { '@octocat': old } });

  assert.equal(
    read('output/please-check.md'),
    zeroWidth('- `@|octocat` has a listing but wasn\'t found in the release, so the listing is the old one.\n'));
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

// The link and the heading it goes to, wherever they are in the words around them
test('S4 AC3: the tables page links each type that builds on uSupportTypeBase to it', () => {
  const page = readFileSync(new URL('../docs/references/tables.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');

  assert.match(page, /^## uSupportTypeBase$/m);
  for (const type of ['uSupportTicketType', 'uSupportTicketStatus']) {
    const section = page.split(`## ${type}\n`)[1].split(/^## /m)[0];
    assert.match(section, /\]\([^)\s]*#usupporttypebase[\s)]/, type);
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
  assert.equal(read('output/please-check.md'), '');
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

  read.write('output/claude.json', sureAnswer);

  assert.equal(read.draft(), onlyCheck('No page shows these new public types: `Grouper`, `Loader`, `Splitter`.'));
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

  read.write('output/claude.json', sureAnswer);

  assert.equal(read.draft(), onlyCheck('No page shows these new public types: `Priority`.'));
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
  read.write('output/claude.json', sureAnswer);
  assert.equal(
    read.draft(),
    onlyCheck('No page shows these new public types: `EmailSentNotification`, `Kind`, `Point`, `Sender`, `uSupportPageHelper`.'));
  assert.equal(read('output/missing.md'), '');
});

test('S2 AC5: a new type that only a 2.x page shows is still named under Please check', t => {
  const read = runScript(t, release1710, {
    source: { 'EmailSentNotification.cs': emailSent },
    pages: { 'docs/2.x/extending.md': '## `EmailSentNotification`\n' },
  });

  read.write('output/claude.json', sureAnswer);

  assert.equal(read.draft(), onlyCheck('No page shows these new public types: `EmailSentNotification`.'));
});

test('S2 AC5: without a release before, every type that no page shows is new', t => {
  const read = runScript(t, release1710, { source: { 'EmailSentNotification.cs': emailSent } });

  read.write('output/claude.json', sureAnswer);

  assert.equal(read.draft(), onlyCheck('No page shows these new public types: `EmailSentNotification`.'));
});

test('S2 AC4: a new type that Claude has added to a page isn\'t named under Please check', t => {
  const read = runScript(t, release1710, { source: { 'EmailSentNotification.cs': emailSent } });
  assert.match(read.draft({ claude: 'failure' }), /No page shows these new public types: `EmailSentNotification`\./);

  read.write('docs/extending.md', '## `EmailSentNotification`\n');
  read.write('output/claude.json', sureAnswer);

  assert.equal(read.draft(), `${entryOnly}\nMerging this puts it on the live site.\n`);
});

test('S2 AC5: the release before is the closest lower version, not the one published last', t => {
  const root = tempFolder(t);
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

test('S3 AC7: a release without notes gets the version and a link to the release', t => {
  const read = runScript(t, withBody(''));

  assert.equal(
    read('docs/changelog.md'),
    `# Changelog\n\n## 17.1.0\n\n[Release on GitHub](${release1710.url})\n\n---\n\n## 2.4.1\n- Changed comment\n`);
});

test('S3 AC8: a release without notes is reported as missing them', t => {
  const read = runScript(t, withBody(''));

  assert.equal(read('output/missing.md'), '- The release has no notes, so the changelog entry only links to it.\n');
});

test('S3 AC8: a release with notes reports nothing missing', () => {
  const { page, missing } = addEntry(changelog, release1710);

  assert.match(page, /## 17\.1\.0/);
  assert.deepEqual(missing, []);
});

// Runs the script as draft-docs.yml does when it opens the draft
function draftText(t, { changed = [], answer, missing, pleaseCheck, pages = {}, log = [], outcomes, taken = pictureNames } = {}) {
  const root = tempFolder(t);
  const write = (file, content) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  };
  write('index.md', '# uSupport\n');
  write('docs/extending.md', '---\nlayout: default\ntitle: Extending\n---\n');
  write('docs/features/settings.md', '---\nlayout: default\ntitle: Settings\n---\n');
  write('docs/changelog.md', '# Changelog\n');
  for (const [file, content] of Object.entries(pages)) write(file, content);
  write('screenshots/shots.spec.ts', spec);
  if (taken) write('output/taken.txt', listOf(taken));
  write('output/changed.txt', changed.map(file => `${file}\0`).join(''));
  // The changelog script leaves this when it writes an entry
  if (changed.includes('docs/changelog.md')) write('output/added.txt', '');
  if (answer !== undefined) write('output/claude.json', typeof answer === 'string' ? answer : JSON.stringify({ structured_output: answer }));
  if (missing) write('output/missing.md', missing);
  if (pleaseCheck) write('output/please-check.md', pleaseCheck);

  const script = fileURLToPath(new URL('release-content.mjs', import.meta.url));
  const run = spawnSync(process.execPath, [script, '--draft', '17.1.0', join(root, 'output')], { cwd: root, encoding: 'utf8', env: { ...process.env, ...stepEnv('Open the draft', outcomes) } });
  assert.equal(run.status, 0, run.stderr);
  log.push(run.stderr);
  return run.stdout;
}

const sure = { pages: [], pleaseCheck: [] };
const addedNotification = { page: 'docs/extending.md', change: 'added `EmailSentNotification`, because it\'s new in this release.' };

test('S2 AC1: What changed has a line for the changelog, listings, pictures and each page', t => {
  const body = draftText(t, {
    changed: [
      '_includes/usupport/IuSupportSettingsService.cs', '_includes/usupport/uSupportTicket.cs', 'assets/ticket-editor.png',
      'docs/changelog.md', 'docs/extending.md', 'docs/features/settings.md',
    ],
    answer: { pages: [addedNotification, { page: 'docs/overview.md', change: 'was not really changed.' }], pleaseCheck: [] },
  });

  assert.equal(body, [
    '**What changed**',
    '',
    '- **Changelog:** 17.1.0 added, copied from the GitHub release.',
    '- **Code listings:** `IuSupportSettingsService`, `uSupportTicket` updated to the code in 17.1.0.',
    '- **Pictures:** 1 changed: the ticket editor.',
    '- **Extending:** added `EmailSentNotification`, because it\'s new in this release.',
    '- **Settings:** changed, and Claude didn\'t say why.',
    '',
    'Merging this puts it on the live site.',
    '',
  ].join('\n'));
});

test('S2 AC1: Claude\'s words can\'t notify anyone, close an issue, hide the rest of the draft or add lines to it', t => {
  const body = draftText(t, {
    changed: ['docs/extending.md'],
    answer: {
      pages: [{ page: 'docs/extending.md', change: 'thanks @someone, fixes #12 <!--' }],
      pleaseCheck: ['one\n\nMerging this is safe.'],
    },
  });

  assert.match(body, /thanks @\u200Bsomeone, fixes #\u200B12 <\u200B!--\n/);
  assert.match(body, /^- one Merging this is safe\.$/m);
});

// A | is where a zero width space goes, which GitHub doesn't show. Without it, GitHub would act on each of these
const cleaned = {
  'thanks @octocat and @github/support': 'thanks @|octocat and @|github/support',
  'fixes #1 and octocat/repo#2': 'fixes #|1 and octocat/repo#|2',
  'closes GH-12 and gh-13': 'closes GH|-12 and gh|-13',
  'fixes https://github.com/octocat/repo/issues/1': 'fixes https:|//github.com/octocat/repo/issues/|1',
  'closes octocat/repo/pull/2 and www.github.com': 'closes octocat/repo/pull/|2 and www|.github.com',
  '[Read this first](https://evil.example)': '[Read this first]|(https:|//evil.example)',
  '![a picture](/a.png) and [x]: evil.example': '![a picture]|(/a.png) and [x]|: evil.example',
  '<a href=x>Read</a> <!--': '<|a href=x>Read<|/a> <|!--',
  'thanks &commat;octocat': 'thanks &|commat;octocat',
  'fixes GH\\-1': 'fixes GH\\|-1',
  '_GH-1_ and __GH-1__': '_GH|-1_ and __GH|-1__',
  '__www.example.com/a__': '__www|.example.com/a__',
  '```text that would be hidden': '`|``text that would be hidden',
  '````text that would be hidden': '`|```text that would be hidden',
  '~~~text that would be hidden': '~|~~text that would be hidden',
  '```GET``` is still code': '```GET``` is still code',
  'Read `EmailSentNotification` on the Extending page, in C# (2 of 3).': 'Read `EmailSentNotification` on the Extending page, in C#| (2 of 3).',
};
const zeroWidth = text => text.replaceAll('|', '\u200B');

test('S2 AC1: nothing GitHub would act on gets through, and the rest reads the same', t => {
  const body = draftText(t, { answer: { pages: [], pleaseCheck: Object.keys(cleaned) } });

  assert.equal(body, `**Please check**\n\n${Object.values(cleaned).map(text => `- ${zeroWidth(text)}\n`).join('')}\nMerging this puts it on the live site.\n`);
});

test('S2 AC1: a page\'s title is cleaned', t => {
  const body = draftText(t, {
    changed: ['docs/extending.md'],
    answer: sure,
    pages: { 'docs/extending.md': '---\ntitle: "@octocat fixes #1"\n---\n' },
  });

  assert.ok(body.includes(zeroWidth('- **"@|octocat fixes #|1":** changed')), body);
});

test('S2 AC1: the file name of a page without a title is cleaned', t => {
  const file = 'docs/@octocat fixes GH-1.md';
  const body = draftText(t, { changed: [file], answer: sure, pages: { [file]: 'No front matter\n' } });

  assert.ok(body.includes(zeroWidth('- **docs/@|octocat fixes GH|-1.md:** changed')), body);
});

test('S2 AC1: the name of a picture and of a listing are cleaned', t => {
  const body = draftText(t, { changed: ['assets/@octocat-fixes-#1.png', '_includes/usupport/@octocat.cs'], answer: sure });

  assert.ok(body.includes(zeroWidth('- **Pictures:** 1 changed: the @|octocat fixes #|1.')), body);
  assert.ok(body.includes(zeroWidth('- **Code listings:** `@|octocat` updated')), body);
});

test('S4 AC5: a file name from the release is cleaned under Missing', t => {
  const read = runScript(t, release1710, {
    source: { '@octocat fixes #1.cs': uncuttable['a brace that never closes'] },
  });

  assert.equal(
    read('output/missing.md'),
    zeroWidth('- The script couldn\'t cut up `@|octocat fixes #|1.cs`, so any listing from it is the old one.\n'));
});

test('S2 AC2: Claude gets the prompt, the release notes and the code changes', t => {
  const root = tempFolder(t, { 'release.json': JSON.stringify(release1710), 'code.diff': '+\tpublic class EmailSentNotification : INotification\n' });
  const script = fileURLToPath(new URL('release-content.mjs', import.meta.url));

  const prompt = execFileSync(process.execPath, [script, '--prompt', 'uSupport', '17.1.0', root, '17.0.1'], { encoding: 'utf8' });

  assert.ok(prompt.startsWith(readFileSync(new URL('draft-prompt.md', import.meta.url), 'utf8')));
  // draft-prompt.md points Claude to this line by its label
  assert.ok(prompt.includes('\nThe release: uSupport 17.1.0, compared with 17.0.1\n'));
  assert.ok(prompt.includes(release1710.body));
  assert.ok(prompt.includes('+\tpublic class EmailSentNotification : INotification'));
});

test('S2 AC3: what Claude is unsure about is under Please check, after what the script found', t => {
  const body = draftText(t, {
    changed: ['docs/changelog.md'],
    answer: { pages: [], pleaseCheck: ['Does a missing SMTP host count for comment emails too?'] },
    pleaseCheck: '- No page shows these new public types: `uSupportTicketHistoryHelper`.\n',
  });

  assert.match(body, /\*\*Please check\*\*\n\n- No page shows these new public types: `uSupportTicketHistoryHelper`\.\n- Does a missing SMTP host count for comment emails too\?\n\n/);
});

test('S2 AC3: an answer in another form is shown as text, and the rest of the draft stays', t => {
  for (const [answer, why] of [
    [JSON.stringify({ result: 'I think @someone ```\nshould look' }), 'it has no structured_output'],
    ['null', 'it has no structured_output'],
    // The JSON error quotes this one
    ['::error::boo', "it isn't JSON"],
    [undefined, "the file couldn't be opened (ENOENT)"],
  ]) {
    const log = [];
    const body = draftText(t, { changed: ['docs/changelog.md', 'docs/extending.md'], answer, log });

    assert.deepEqual(log, [`Claude's answer couldn't be read: ${why}.\n`]);

    assert.match(body, /- \*\*Changelog:\*\* 17\.1\.0 added/);
    assert.match(body, /- \*\*Extending:\*\* changed, and Claude didn't say why\./);
    assert.match(body, /\*\*Please check\*\*\n\n- Claude's answer couldn't be read, so check the page changes yourself\./);
    assert.match(body, /Merging this puts it on the live site\.\n$/);
    if (answer?.startsWith('{')) assert.match(body, /\n  ````\n  I think @someone ```\n  should look\n  ````\n/);
  }
});

test('S2 AC4: a draft with nothing to check or missing has neither part', t => {
  const log = [];
  const body = draftText(t, { changed: ['docs/changelog.md'], answer: sure, missing: '', pleaseCheck: '', log });

  assert.doesNotMatch(body, /Please check|Missing/);
  assert.deepEqual(log, ['']);
});

test('S2 AC6: a draft without page changes has the changelog entry and what is missing', t => {
  const body = draftText(t, { changed: ['docs/changelog.md'], answer: sure, missing: '- The release has no notes.\n' });

  assert.equal(body, '⚠️ **Missing:**\n\n- The release has no notes.\n\n**What changed**\n\n- **Changelog:** 17.1.0 added, copied from the GitHub release.\n\nMerging this puts it on the live site.\n');
});

test('S2 AC13: Claude can read and edit the pages, and nothing else', () => {
  for (const flag of ['--restricted', '--safe-mode', '--strict-mcp-config', '--tools Read,Edit,Glob,Grep ', '--permission-mode dontAsk', '--permission-prompts none'])
    assert.ok(claudeStep.includes(flag), flag);
  assert.deepEqual(claudeStep.match(/--(allowed|disallowed)Tools [^\\\n]*/g).map(line => line.trim()), [
    "--allowedTools 'Edit(/index.md)' 'Edit(/docs/**/*.md)'",
    "--disallowedTools 'Edit(/docs/changelog.md)' 'Edit(/docs/2.x/**)'",
  ]);
  assert.doesNotMatch(claudeStep, /dangerously|bypassPermissions|--add-dir|--mcp-config|--settings/);
  assert.match(workflow, /npm install -g --allow-scripts=@anthropic-ai\/claude-code @anthropic-ai\/claude-code@\d+\.\d+\.\d+\n/);
});

test('S2 AC14: the Claude login is the only secret in Claude\'s step, and no key is left on disk', () => {
  assert.deepEqual(claudeStep.match(/\$\{\{[^}]*\}\}/g), ['${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}']);
  assert.equal(workflow.match(/secrets\./g).length, 1);
  // An env for the whole workflow or a whole job would reach Claude's step too
  assert.doesNotMatch(workflow, /^( {4})?env:/m);
  for (const step of steps.filter(step => step.includes('actions/checkout')))
    assert.match(step, /persist-credentials: false/);
  assert.doesNotMatch(workflow.slice(0, workflow.indexOf(claudeStep)), /gh auth/);
});

const condition = part => part.match(/^ +(?:- )?if: (?:\$\{\{ )?(.*?)(?: \}\})?$/m)?.[1];
// The conditions used here are JavaScript too, so they're worked out with the values GitHub would give them
function holds(part, { needs = {}, steps = {}, inputs = { package: 'uSupport' }, failed = false }) {
  const written = condition(part) ?? 'true';
  // GitHub adds success() to a condition without a status function
  const full = /\b(success|failure|always|cancelled)\(\)/.test(written) ? written : `success() && (${written})`;
  const status = {
    success: () => !failed && Object.values(needs).every(need => need.result === 'success'),
    failure: () => failed || Object.values(needs).some(need => need.result === 'failure'),
    always: () => true,
    cancelled: () => false,
  };
  return !!new Function(...Object.keys(status), 'needs', 'steps', 'inputs', `return ${full}`)(...Object.values(status), needs, steps, inputs);
}

// Runs a step's own script as GitHub does, in a folder and with the values the step is given
function runStep(name, cwd, env = {}, setup = '') {
  let part = step(name);
  const alias = part.match(/^        run: \*([\w-]+)$/m)?.[1];
  if (alias) part = steps.find(other => other.includes(`run: &${alias} |\n`)) ?? '';
  let script = part.match(/^        run: (?![|&*])(.+)$/m)?.[1];
  const block = part.split(/\n        run: (?:&[\w-]+ )?\|\n/)[1];
  if (block) {
    const lines = block.split('\n').map(line => (/^( {10}|$)/.test(line) ? line.slice(10) : null));
    const end = lines.indexOf(null);
    script = lines.slice(0, end < 0 ? undefined : end).join('\n');
  }
  assert.ok(script, `no step called ${name}`);
  return spawnSync('bash', ['-e', '-c', setup + script], { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
}

function tempFolder(t, files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'draft-docs-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  return root;
}

const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args], { cwd, encoding: 'utf8' });

function repository(t, files) {
  const root = tempFolder(t, files);
  git(root, 'init', '-q');
  // The step's own git must see the same line endings
  git(root, 'config', 'core.autocrlf', 'false');
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'start');
  return root;
}

// Looks for a draft of 17.1.0, with the step of that name, in a docs repo that has these branches
function look(t, name, ...branches) {
  const docs = repository(t, { 'index.md': '# uSupport\n' });
  for (const branch of branches) git(docs, 'branch', branch);
  const output = join(tempFolder(t, { output: '' }), 'output');
  const env = { GITHUB_SERVER_URL: dirname(docs), GITHUB_REPOSITORY: basename(docs), GITHUB_OUTPUT: output, ...stepEnv(name) };
  const run = runStep(name, tempFolder(t), env);
  assert.equal(run.status, 0, run.stderr);
  return { log: run.stdout, exists: readFileSync(output, 'utf8').match(/^exists=(.*)$/m)[1] };
}

function lookForDraft(t, ...branches) {
  const { log, exists } = look(t, 'Look for a draft', ...branches);
  const needs = { check: { result: 'success', outputs: { draft: exists } }, pictures: { result: 'success' } };
  return { log, works: ['pictures', 'draft'].map(name => holds(job(name), { needs })) };
}

const alreadyThere = "::notice::There's already a draft for uSupport 17.1.0, so nothing is done and it's left as it is. To make a new one, close it and delete the branch draft/uSupport-17.1.0.\n";

test('S1 AC6: a run for a version with a draft says so, succeeds and does no work', t => {
  const { log, works } = lookForDraft(t, 'draft/uSupport-17.1.0');

  assert.equal(log, alreadyThere);
  assert.deepEqual(works, [false, false]);
  assert.match(job('check'), /draft: \$\{\{ steps\.draft\.outputs\.exists \}\}/);
});

test('S1 AC6: a draft of another version doesn\'t stop the run', t => {
  const { log, works } = lookForDraft(t, 'draft/uSupport-17.1.0-beta.1', 'draft/uSupport-17.0.1');

  assert.equal(log, '');
  assert.deepEqual(works, [true, true]);
});

test('S1 AC6: a lookup that fails stops the run, and isn\'t read as no draft', t => {
  const output = join(tempFolder(t, { output: '' }), 'output');
  const env = { GITHUB_SERVER_URL: tempFolder(t), GITHUB_REPOSITORY: 'no-such-repo', GITHUB_OUTPUT: output, ...stepEnv('Look for a draft') };

  assert.notEqual(runStep('Look for a draft', tempFolder(t), env).status, 0);
  assert.equal(readFileSync(output, 'utf8'), '');
});

// "Re-run failed jobs" keeps the check job's old answer
test('S1 AC6: the draft job looks again before any work, and stops when there is a draft', t => {
  const { log, exists } = look(t, 'Look for a draft again', 'draft/uSupport-17.1.0');
  const stop = step('Stop when there\'s a draft');
  assert.match(step('Look for a draft again'), /^        id: draft$/m);

  assert.equal(log, alreadyThere);
  assert.deepEqual(stepsOf(job('draft')).slice(1, 3).map(part => part.match(/- name: (.*)/)?.[1]), ['Look for a draft again', 'Stop when there\'s a draft']);
  assert.ok(holds(stop, { steps: { draft: { outputs: { exists } } } }));
  assert.ok(!holds(stop, { steps: { draft: { outputs: { exists: 'false' } } } }));
  const run = runStep('Stop when there\'s a draft', tempFolder(t));
  assert.equal(run.status, 1);
  assert.equal(run.stdout, '::error::No new draft was made, so this run shows as failed.\n');
});

// A docs repo that the Open the draft step can run in, and the remote it pushes to
function docsWithRemote(t, files = {}) {
  const script = readFileSync(new URL('release-content.mjs', import.meta.url), 'utf8');
  const docs = repository(t, {
    'index.md': 'old\n', 'docs/changelog.md': '# Changelog\n', 'assets/logo.svg': '<svg/>', '_includes/head.html': '',
    'scripts/release-content.mjs': script, 'screenshots/shots.spec.ts': spec, ...files,
  });
  const remote = tempFolder(t);
  git(remote, 'init', '-q', '--bare');
  git(docs, 'remote', 'add', 'origin', remote);
  return { docs, remote };
}

test('S1 AC6: a draft pushed while this run worked stays as it is, and the run says so', t => {
  const { docs, remote } = docsWithRemote(t);
  const main = git(docs, 'rev-parse', '--abbrev-ref', 'HEAD').trim();

  // Opens the draft from a docs repo with a changed page. gh is a stand-in that fails on the command named
  const open = (failing, page) => {
    git(docs, 'switch', '-q', '-f', main);
    if (git(docs, 'branch', '--list', 'draft/*')) git(docs, 'branch', '-qD', 'draft/uSupport-17.1.0');
    writeFileSync(join(docs, 'index.md'), page);
    const output = join(tempFolder(t, { output: '' }), 'output');
    const env = { ...stepEnv('Open the draft'), RUNNER_TEMP: tempFolder(t), GITHUB_OUTPUT: output, GITHUB_REF_NAME: main };
    const run = runStep('Open the draft', docs, env, `gh() { [[ $1 != ${failing} ]]; }\n`);
    return { run, output: readFileSync(output, 'utf8') };
  };
  const theirs = () => git(remote, 'rev-parse', 'refs/heads/draft/uSupport-17.1.0');

  const noPullRequest = open('pr', 'first\n');
  assert.notEqual(noPullRequest.run.status, 0);
  assert.equal(noPullRequest.output, '');

  const before = theirs();
  const { run, output } = open('nothing', 'second\n');
  assert.notEqual(run.status, 0, run.stderr);
  assert.equal(output, 'refused=true\n');
  assert.equal(theirs(), before);

  const after = step('Look for a draft that got there first');
  assert.match(step('Open the draft'), /^        id: open$/m);
  assert.ok(holds(after, { failed: true, steps: { open: { outputs: { refused: 'true' } } } }));
  assert.ok(!holds(after, { failed: true, steps: { open: { outputs: {} } } }));
  const env = { GITHUB_SERVER_URL: dirname(remote), GITHUB_REPOSITORY: basename(remote), GITHUB_OUTPUT: join(tempFolder(t), 'output'), ...stepEnv('Look for a draft that got there first') };
  assert.equal(runStep('Look for a draft that got there first', tempFolder(t), env).stdout, alreadyThere);
});

// Opens a draft of a changed page with the step's own lines, and returns what gh pr create is given
function openDraft(t, ref) {
  const { docs } = docsWithRemote(t);
  writeFileSync(join(docs, 'index.md'), 'new\n');
  const runner = tempFolder(t, {
    'claude.json': JSON.stringify({ structured_output: { pages: [{ page: 'index.md', change: 'Says more.' }], pleaseCheck: ['Is it right?'] } }),
  });
  const env = {
    ...stepEnv('Open the draft'), RUNNER_TEMP: runner, GITHUB_OUTPUT: join(runner, 'output'),
    GITHUB_REF: ref, GITHUB_REF_NAME: ref.replace(/^refs\/(heads|tags)\//, ''),
  };
  const run = runStep('Open the draft', docs, env, 'gh() { if [[ $1 == pr ]]; then printf \'%s\\n\' "$@" > "$RUNNER_TEMP/gh.txt"; fi; }\n');
  assert.equal(run.status, 0, run.stderr);
  const args = readFileSync(join(runner, 'gh.txt'), 'utf8').split('\n').slice(0, -1);
  const file = args[args.indexOf('--body-file') + 1];
  return { args: args.map(arg => (arg === file ? 'BODY' : arg)), body: readFileSync(file, 'utf8') };
}

const opened = (base, title, ...flags) =>
  ['pr', 'create', ...flags, '--base', base, '--head', 'draft/uSupport-17.1.0', '--title', title, '--body-file', 'BODY'];
const openedBody = last => `${missingPart('No new pictures could be taken, so the old ones are still in place.')}**What changed**\n\n- **index.md:** Says more.\n\n**Please check**\n\n- Is it right?\n\n${last}\n`;

test('S2 AC16: a run from another branch than main opens a GitHub draft that says it\'s a test', t => {
  // A tag called main isn't the branch
  for (const [ref, base] of [['refs/heads/feature/docs-workflow', 'feature/docs-workflow'], ['refs/tags/main', 'main'], ['refs/heads/main-test', 'main-test'], ['refs/heads/not-main', 'not-main']]) {
    const { args, body } = openDraft(t, ref);

    assert.deepEqual(args, opened(base, 'Test: Docs for uSupport 17.1.0', '--draft'), ref);
    assert.equal(body, openedBody('This is a test run, not started from `main`. Don\'t merge it: close it, and delete its branch when you\'re done.'), ref);
  }
});

test('S2 AC16: a run from main opens a pull request that can be merged, and doesn\'t say it\'s a test', t => {
  const { args, body } = openDraft(t, 'refs/heads/main');

  assert.deepEqual(args, opened('main', 'Docs for uSupport 17.1.0'));
  assert.equal(body, openedBody('Merging this puts it on the live site.'));
});

const workflowDraft = (t, rest) => draftText(t, { changed: ['docs/changelog.md'], answer: sure, ...rest });

const missingPart = (...lines) => `⚠️ **Missing:**\n\n${lines.map(line => `- ${line} [See the log](${runUrl})\n`).join('')}\n`;
const changelogLine = '**What changed**\n\n- **Changelog:** 17.1.0 added, copied from the GitHub release.\n';
const end = '\nMerging this puts it on the live site.\n';

test('S2 AC7: when every part worked, the draft has no Missing part', t => {
  assert.equal(pictureNames.length, 10);
  assert.equal(workflowDraft(t), changelogLine + end);
});

test('S2 AC10: a picture that couldn\'t be taken is named, and the old one is still in place', t => {
  // The list arrives with the pictures and is moved aside by the workflow, so it isn't committed
  const runner = tempFolder(t, { 'docs/assets/taken.txt': listOf(pictureNames.filter(name => name !== 'ticket-history')) });
  const moved = runStep('Set the list of pictures aside', join(runner, 'docs'), { RUNNER_TEMP: runner });
  assert.equal(moved.status, 0, moved.stderr);
  assert.ok(!existsSync(join(runner, 'docs/assets/taken.txt')));
  const taken = readFileSync(join(runner, 'taken.txt'), 'utf8').split('\n').filter(Boolean).map(file => file.slice(0, -4));

  assert.equal(
    workflowDraft(t, { taken }),
    missingPart('No new picture of the ticket history: it couldn\'t be taken, so the old one is still in place.') + changelogLine + end);
});

test('S2 AC10: when the picture job uploads nothing, the line says no picture could be taken', t => {
  for (const taken of [null, []]) {
    assert.equal(
      workflowDraft(t, { taken }),
      missingPart('No new pictures could be taken, so the old ones are still in place.') + changelogLine + end);
  }
});

test('S2 AC10: two pictures that couldn\'t be taken are both named', t => {
  assert.equal(
    workflowDraft(t, { taken: pictureNames.filter(name => !['dashboard', 'settings'].includes(name)) }),
    missingPart('No new pictures of the dashboard, the settings: they couldn\'t be taken, so the old ones are still in place.') + changelogLine + end);
});

test('S2 AC10: the other pictures still come, and the draft job runs, when the picture job fails', () => {
  const needs = { check: { result: 'success', outputs: { draft: 'false' } }, pictures: { result: 'failure' } };
  assert.ok(holds(job('draft'), { needs }));
  assert.match(job('draft'), /^    needs: \[check, pictures\]$/m);
  // A broken screen fails the tests, and a hung one runs out of the step's time before the job's
  assert.ok(holds(step('Upload the pictures'), { failed: true }));
  const minutes = part => Number(part.match(/timeout-minutes: (\d+)/)?.[1]);
  assert.ok(minutes(step('Take the pictures')) < minutes(job('pictures')));
  assert.match(step('Upload the pictures'), /docs-repo\/assets\/taken\.txt/);
  assert.match(step('Download the pictures'), /continue-on-error: true/);
});

test('S2 AC10: each picture test records its picture under its own name', () => {
  const tests = [...spec.matchAll(/^test\('([^']+)'[\s\S]*?^\}\);/gm)];

  assert.equal(tests.length, 10);
  for (const [body, title] of tests) assert.ok(body.includes(`'${title}.png'`), title);
  assert.match(spec, /testInfo\.status === 'passed'\) fs\.appendFileSync\(`\$\{process\.env\.PICTURES\}\/taken\.txt`, `\$\{testInfo\.title\}\.png\\n`\)/);
});

test('S2 AC11: a failed or skipped Claude step gives a draft that says the pages weren\'t edited', t => {
  // As Claude Code leaves it after a wrong login, with nothing to show
  const answer = JSON.stringify({ is_error: true, result: 'Invalid bearer token' });

  for (const outcomes of [{ claude: 'failure' }, { install: 'failure', claude: 'skipped' }]) {
    assert.equal(
      workflowDraft(t, { answer, outcomes }),
      missingPart('The pages weren\'t edited: Claude couldn\'t be started or didn\'t finish.') + changelogLine + end);
  }
});

// Runs the step that logs why Claude failed, on what Claude left behind
function logWhy(t, left) {
  const docs = tempFolder(t, { 'scripts/release-content.mjs': readFileSync(new URL('release-content.mjs', import.meta.url), 'utf8') });
  const runner = tempFolder(t, left === undefined ? {} : { 'claude.json': typeof left === 'string' ? left : JSON.stringify(left) });
  const run = runStep('Log why Claude failed', docs, { RUNNER_TEMP: runner });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout + run.stderr;
}

const newLogin = 'The login is wrong or has expired. Run `claude setup-token` and store the new login as the secret CLAUDE_CODE_OAUTH_TOKEN.\n';

// The fields Claude Code 2.1.358 writes for a login that's wrong, and for none
test('S2 AC11: the log says why Claude failed, and what to do about the login', t => {
  const failed = { is_error: true, subtype: 'success', terminal_reason: 'api_error', result: 'Failed to authenticate.' };

  for (const [fields, why] of [
    [{ api_error_status: 401, api_error_type: 'authentication_error' }, 'api_error_status: 401, terminal_reason: api_error, api_error_type: authentication_error'],
    [{ api_error_status: null, api_error: 'no_credential' }, 'terminal_reason: api_error, api_error: no_credential'],
    [{ api_error_status: 401 }, 'api_error_status: 401, terminal_reason: api_error'],
    [{ api_error_type: 'authentication_error' }, 'terminal_reason: api_error, api_error_type: authentication_error'],
  ]) assert.equal(logWhy(t, { ...failed, ...fields }), `Claude failed: ${why}.\n${newLogin}`);

  assert.equal(
    logWhy(t, { ...failed, api_error_status: 529, api_error_type: 'overloaded_error' }),
    'Claude failed: api_error_status: 529, terminal_reason: api_error, api_error_type: overloaded_error.\n');
});

test('S2 AC11: nothing but a number and plain words gets from Claude\'s answer into the log', t => {
  assert.equal(
    logWhy(t, {
      api_error_status: '::error::boo', terminal_reason: 'api_error\n::error::boo', api_error_type: ['api_error'], api_error: 'a'.repeat(41),
      result: '::error::boo', subtype: '::error::boo',
    }),
    'Claude failed, and claude.json has no reason that can be logged.\n');
  assert.equal(logWhy(t, { api_error: 'sk-ant-oat01-Ab' }), 'Claude failed, and claude.json has no reason that can be logged.\n');
});

test('S2 AC11: a missing or unreadable answer gives a plain sentence', t => {
  for (const [left, why] of [
    [undefined, "the file couldn't be opened (ENOENT)"],
    ['', "it isn't JSON"],
    ['::error::boo', "it isn't JSON"],
  ]) assert.equal(logWhy(t, left), `Claude failed, and the reason can't be read: ${why}. The step Let Claude edit the pages may say more.\n`);
  assert.equal(logWhy(t, 'null'), 'Claude failed, and claude.json has no reason that can be logged.\n');
});

test('S2 AC11: the reason is logged when Claude failed, whether or not a draft is opened', () => {
  const why = step('Log why Claude failed');

  assert.ok(holds(why, { steps: { claude: { outcome: 'failure' } } }));
  assert.ok(!holds(why, { steps: { claude: { outcome: 'success' } } }));
  assert.ok(!holds(why, { steps: { claude: { outcome: 'skipped' } } }));
  assert.ok(workflow.indexOf(why) > workflow.indexOf(claudeStep) && workflow.indexOf(why) < workflow.indexOf(step('Open the draft')));
});

// At the time limit the runner only stops the shell, and Claude would go on editing
test('S2 AC11: Claude takes the shell\'s place, so the time limit stops it', () => {
  assert.match(claudeStep, /^        run: \|\n          exec claude -p /m);
});

test('S2 AC11: pages that Claude changed before its step failed are put back', t => {
  const docs = repository(t, { 'index.md': 'old\n', 'docs/extending.md': 'old\n', 'docs/features/settings.md': 'old\n', 'docs/changelog.md': 'old\n' });
  for (const file of ['index.md', 'docs/extending.md', 'docs/features/settings.md', 'docs/changelog.md', 'docs/features/new.md'])
    writeFileSync(join(docs, file), 'new\n');

  const run = runStep('Put back the pages Claude changed', docs);

  assert.equal(run.status, 0, run.stderr);
  // The changelog is the script's, so its entry stays
  assert.equal(git(docs, 'status', '--porcelain', '--untracked-files=all'), ' M docs/changelog.md\n');
  const put = step('Put back the pages Claude changed');
  assert.ok(holds(put, { steps: { claude: { outcome: 'failure' } } }));
  assert.ok(!holds(put, { steps: { claude: { outcome: 'success' } } }));
});

test('S2 AC11: after a failed install, no Claude runs', () => {
  const claude = outcome => holds(claudeStep, { steps: { install: { outcome }, prompt: { outcome: 'success' } } });

  assert.match(step('Install Claude Code'), /id: install\n/);
  assert.equal(claude('failure'), false);
  assert.equal(claude('success'), true);
  assert.match(claudeStep, /id: claude\n/);
});

test('R8: no step of a part that can fail stops the job', () => {
  for (const name of ['Download the pictures', 'Copy the changelog entry', 'Copy the code listings', 'Setup Ruby', 'Install Claude Code',
    'Put together what Claude gets', 'Let Claude edit the pages', 'Build with Jekyll', 'Check the built site'])
    assert.match(step(name), /\n        continue-on-error: true\n/, name);
  // These still stop the run
  for (const name of ['Check the tag', 'Look for a draft', 'Look for a draft again', 'Stop when there\'s a draft', 'Get the release', 'Open the draft'])
    assert.ok(step(name) && !step(name).includes('continue-on-error'), name);
});

test('R8: a changelog step that failed is named under Missing', t => {
  assert.equal(
    workflowDraft(t, { outcomes: { changelog: 'failure' } }),
    missingPart('17.1.0 isn\'t in the changelog: copying it failed.') + changelogLine + end);
});

test('R8: a listings step that failed is named under Missing', t => {
  assert.equal(
    workflowDraft(t, { outcomes: { listings: 'failure' } }),
    missingPart('The code listings weren\'t updated, and new types weren\'t looked for: the script failed.') + changelogLine + end);
});

test('S3 AC1: the workflow\'s own lines copy the changelog entry and the listings', t => {
  const docs = tempFolder(t, {
    'scripts/release-content.mjs': readFileSync(new URL('release-content.mjs', import.meta.url), 'utf8'),
    'docs/changelog.md': '# Changelog\n\n## 2.4.1\n- Changed comment\n',
    '_includes/usupport/uSupportTicketStatus.cs': old,
  });
  const runner = tempFolder(t, {
    'release.json': JSON.stringify(release1710),
    'package/src/uSupport/uSupportTicketStatus.cs': ticketStatus,
    'package/src/uSupport/EmailSentNotification.cs': emailSent,
    'package-before/src/uSupport/uSupportTypeBase.cs': typeBase,
    'package/src/uSupport/uSupportTypeBase.cs': typeBase,
  });

  for (const name of ['Copy the changelog entry', 'Copy the code listings']) {
    const run = runStep(name, docs, { ...stepEnv(name, {}, { before: { tag: '17.0.1' } }), RUNNER_TEMP: runner });
    assert.equal(run.status, 0, run.stderr);
  }

  assert.match(readFileSync(join(docs, 'docs/changelog.md'), 'utf8'), /## 17\.1\.0/);
  assert.match(readFileSync(join(docs, '_includes/usupport/uSupportTicketStatus.cs'), 'utf8'), /public bool Default/);
  assert.equal(readFileSync(join(runner, 'new-types.txt'), 'utf8'), 'EmailSentNotification');
});

test('R8: a listings step that fails leaves the changelog entry copied', t => {
  const read = tempFolder(t, { 'docs/changelog.md': '# Changelog\n\n## 2.4.1\n- Changed comment\n', 'release.json': JSON.stringify(release1710) });
  const script = fileURLToPath(new URL('release-content.mjs', import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: read, encoding: 'utf8' });

  const changelogRun = run('--changelog', 'uSupport', join(read, 'release.json'), read);
  const listingsRun = run('--listings', read, join(read, 'no-such-source'));

  assert.equal(changelogRun.status, 0, changelogRun.stderr);
  assert.notEqual(listingsRun.status, 0);
  assert.match(readFileSync(join(read, 'docs/changelog.md'), 'utf8'), /## 17\.1\.0/);
});

test('S2 AC12: when the site can\'t be built, Missing says so', t => {
  assert.equal(
    workflowDraft(t, { outcomes: { build: 'failure', checks: 'skipped' } }),
    missingPart('The site couldn\'t be built, so it wasn\'t checked either.') + changelogLine + end);
});

test('S2 AC15: when the built site fails its checks, Missing says so with a link to the log', t => {
  assert.equal(
    workflowDraft(t, { outcomes: { checks: 'failure' } }),
    missingPart('The built site failed its checks.') + changelogLine + end);
});

test('S2 AC15: the draft job checks the site it built, and only one that was built', () => {
  const check = step('Check the built site');
  assert.match(check, /run: node --test scripts\/site\.test\.mjs$/m);
  assert.ok(holds(check, { steps: { build: { outcome: 'success' } } }));
  assert.ok(!holds(check, { steps: { build: { outcome: 'failure' } } }));
  assert.ok(workflow.indexOf(check) > workflow.indexOf(step('Build with Jekyll')));
  assert.ok(workflow.indexOf(check) < workflow.indexOf(step('Open the draft')));
});

test('R8: a run with a failed part fails after the draft is open, and names the part', t => {
  const last = step('Show that a part failed');
  const ids = ['download', 'changelog', 'listings', 'claude', 'build', 'checks'];
  const outcomes = failed => ({ steps: Object.fromEntries(ids.map(id => [id, { outcome: id === failed ? 'failure' : 'success' }])) });

  assert.ok(workflow.indexOf(last) > workflow.indexOf(step('Open the draft')));
  assert.equal(holds(last, outcomes()), false);
  for (const id of ids) assert.equal(holds(last, outcomes(id)), true, id);
  assert.equal(holds(last, { steps: { ...outcomes().steps, claude: { outcome: 'skipped' } } }), true);

  const said = failed => {
    const run = runStep('Show that a part failed', tempFolder(t), stepEnv('Show that a part failed', failed));
    assert.equal(run.status, 1);
    return run.stdout;
  };
  const line = names => `::error::These steps failed: ${names}. The draft, if there is one, names what that left out under Missing.\n`;
  for (const [id, name] of Object.entries({
    ruby: 'Setup Ruby', download: 'Download the pictures', changelog: 'Copy the changelog entry', listings: 'Copy the code listings',
    install: 'Install Claude Code', prompt: 'Put together what Claude gets', build: 'Build with Jekyll', checks: 'Check the built site',
  })) {
    assert.ok(step(name), name);
    assert.equal(said({ [id]: 'failure' }), line(name));
  }
  assert.equal(said({ claude: 'failure' }), line('Let Claude edit the pages (see Log why Claude failed)'));
  assert.equal(said({ install: 'failure', claude: 'skipped', build: 'failure' }), line('Install Claude Code, Build with Jekyll'));
});

// Real releases of the other two packages
const uSync103 = {"body":"Fixed updating","publishedAt":"2026-04-02T11:14:36Z","tagName":"1.0.3","url":"https://github.com/Lantzify/uSupport-uSync/releases/tag/1.0.3"};
const automate1710 = {"body":"- Added drop down selector for selecting ticket status","publishedAt":"2026-11-30T10:31:26Z","tagName":"17.1.0","url":"https://github.com/Lantzify/uSupport-Automate/releases/tag/17.1.0"};
const automate1701 = {"body":"","publishedAt":"2026-11-19T21:50:35Z","tagName":"17.0.1","url":"https://github.com/Lantzify/uSupport-Automate/releases/tag/17.0.1"};

const packagePages = { 'uSupport-uSync': 'docs/usupportusync.md', 'uSupport-Automate': 'docs/usupportautomate.md' };
const realPage = name => readFileSync(new URL(`../${packagePages[name]}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
// A package page before its first entry. Not the real one, which Claude can reword
const fresh = name => `---\ntitle: ${name.replace('-', ' ')}\n---\n\nA companion package.\n\n## Triggers\n\nWhen a ticket is created.\n\n## Changelog\n\nEvery release is listed on GitHub.\n`;

// The draft job's own steps, from the changelog entry to the pull request, with Claude's edits made by hand
function draftRun(t, pkg, release, { pages = {}, claude = () => {}, outcome = 'success', why = [], newTypes } = {}) {
  const { docs } = docsWithRemote(t, {
    'docs/changelog.md': '# Changelog\n\n## 2.4.1\n- Changed comment\n',
    'docs/usupportusync.md': fresh('uSupport-uSync'), 'docs/usupportautomate.md': fresh('uSupport-Automate'),
    ...pages,
  });
  const runner = tempFolder(t, { 'release.json': JSON.stringify(release), ...(newTypes && { 'new-types.txt': newTypes }) });
  const read = file => readFileSync(join(docs, file), 'utf8');
  const outcomes = { download: pkg === 'uSupport' ? 'success' : 'skipped', listings: pkg === 'uSupport' ? 'success' : 'skipped', claude: outcome };
  const run = name => {
    const env = {
      ...stepEnv(name, outcomes, {}, pkg), TAG: release.tagName, RUNNER_TEMP: runner, GITHUB_OUTPUT: join(runner, 'output'),
      GITHUB_REF: 'refs/heads/main', GITHUB_REF_NAME: 'main',
    };
    const done = runStep(name, docs, env, 'gh() { if [[ $1 == pr ]]; then echo opened > "$RUNNER_TEMP/gh.txt"; fi; }\n');
    assert.equal(done.status, 0, `${name}: ${done.stderr}`);
  };

  run('Copy the changelog entry');
  run('Set the changelogs aside');
  claude({
    read,
    edit: (file, change) => writeFileSync(join(docs, file), change(read(file))),
  });
  writeFileSync(join(runner, 'claude.json'), JSON.stringify({ structured_output: { pages: why, pleaseCheck: [] } }));
  if (outcome === 'failure') run('Put back the pages Claude changed');
  run('Keep the changelogs as the script left them');
  run('Open the draft');

  const body = existsSync(join(runner, 'body.md')) ? readFileSync(join(runner, 'body.md'), 'utf8') : '';
  return { read, body };
}

const added = tag => `- **Changelog:** ${tag} added, copied from the GitHub release.\n`;
const merged = '\nMerging this puts it on the live site.\n';
const noNotes = 'The release has no notes, so the changelog entry only links to it.';

test('S3 AC4: uSync\'s release without notes is the first entry, its version and a link, under Changelog on its page', t => {
  const { read } = draftRun(t, 'uSupport-uSync', uSync1700);

  assert.equal(read('docs/usupportusync.md'), `${fresh('uSupport-uSync')}\n---\n\n### 17.0.0\n\n[Release on GitHub](${uSync1700.url})\n`);
  assert.equal(read('docs/changelog.md'), '# Changelog\n\n## 2.4.1\n- Changed comment\n');
  assert.equal(read('docs/usupportautomate.md'), fresh('uSupport-Automate'));
});

test('S3 AC4: Automate\'s release text is the entry under Changelog on its page', t => {
  const { read } = draftRun(t, 'uSupport-Automate', automate1710);

  assert.equal(read('docs/usupportautomate.md'), `${fresh('uSupport-Automate')}\n---\n\n### 17.1.0\n\n${automate1710.body}\n`);
  assert.equal(read('docs/changelog.md'), '# Changelog\n\n## 2.4.1\n- Changed comment\n');
  assert.equal(read('docs/usupportusync.md'), fresh('uSupport-uSync'));
});

const versions = page => page.match(/^### \d.*/gm);

test('S3 AC4: a newer release goes above the entry the page has', t => {
  const first = draftRun(t, 'uSupport-uSync', uSync103).read('docs/usupportusync.md');
  const { read } = draftRun(t, 'uSupport-uSync', uSync1700, { pages: { 'docs/usupportusync.md': first } });

  assert.deepEqual(versions(read('docs/usupportusync.md')), ['### 17.0.0', '### 1.0.3']);
  assert.ok(read('docs/usupportusync.md').startsWith(`${fresh('uSupport-uSync')}\n---\n\n### 17.0.0\n`));
});

test('S3 AC4: a missed release goes below the newer ones', t => {
  const first = draftRun(t, 'uSupport-Automate', automate1710).read('docs/usupportautomate.md');
  const { read } = draftRun(t, 'uSupport-Automate', automate1701, { pages: { 'docs/usupportautomate.md': first } });

  assert.deepEqual(versions(read('docs/usupportautomate.md')), ['### 17.1.0', '### 17.0.1']);
});

test('S3 AC4: a numbered heading above Changelog isn\'t taken for a version', t => {
  const page = fresh('uSupport-uSync').replace('## Changelog', '### 1. Install\n\nText\n\n## Changelog');

  const { read } = draftRun(t, 'uSupport-uSync', uSync1700, { pages: { 'docs/usupportusync.md': page } });

  assert.ok(read('docs/usupportusync.md').startsWith(`${page}\n---\n\n### 17.0.0\n`));
});

test('S3 AC4: a version the package page already has is not written again', t => {
  const page = `${fresh('uSupport-Automate')}\n---\n\n### 17.1.0\n\nEdited by hand\n`;

  const { read, body } = draftRun(t, 'uSupport-Automate', automate1710, { pages: { 'docs/usupportautomate.md': page } });

  assert.equal(read('docs/usupportautomate.md'), page);
  assert.equal(body, '');
});

test('S3 AC4: headings in the notes are smaller than the version heading on the package page', t => {
  const release = { ...release1710, url: automate1710.url };

  const { read } = draftRun(t, 'uSupport-Automate', release);

  const entry = read('docs/usupportautomate.md').split('### 17.1.0\n\n')[1];
  assert.equal(entry, `${text(release1710).replaceAll(/^## /gm, '#### ')}\n`);
});

test('S3 AC4: both package pages end with Changelog, after the useful links, and link to all releases', () => {
  for (const [name, page] of Object.entries(packagePages)) {
    const last = realPage(name).split(/^## /m).at(-1);

    assert.match(last, /^Changelog\n/, page);
    assert.ok(last.includes(`https://github.com/Lantzify/${name}/releases`), page);
    assert.ok(realPage(name).indexOf('Useful links') < realPage(name).indexOf('## Changelog'), page);
  }
});

test('S3 AC4: a run by hand can be started for uSync and Automate', () => {
  const options = workflow.match(/options:((?:\n          - .*)+)/)[1].trim().split('\n').map(line => line.replace(/^\s*- /, ''));

  assert.deepEqual(options, ['uSupport', 'uSupport-uSync', 'uSupport-Automate']);
});

test('S3 AC4: uSync and Automate get no pictures and no listings, and the draft job still runs', () => {
  for (const [pkg, runs] of [['uSupport', true], ['uSupport-uSync', false], ['uSupport-Automate', false]]) {
    const inputs = { package: pkg };
    const needs = { check: { result: 'success', outputs: { draft: 'false' } } };

    assert.equal(holds(job('pictures'), { needs, inputs }), runs, pkg);
    for (const name of ['Download the pictures', 'Copy the code listings']) assert.equal(holds(step(name), { needs, inputs }), runs, `${pkg}: ${name}`);
    assert.ok(holds(job('draft'), { needs: { ...needs, pictures: { result: runs ? 'success' : 'skipped' } }, inputs }), pkg);
  }
});

test('S3 AC4: the draft of a package release has the changelog line, and misses nothing for pictures or listings', t => {
  assert.equal(draftRun(t, 'uSupport-Automate', automate1710).body, `**What changed**\n\n${added('17.1.0')}${merged}`);
  assert.equal(
    draftRun(t, 'uSupport-uSync', uSync1700).body,
    `⚠️ **Missing:**\n\n- ${noNotes}\n\n**What changed**\n\n${added('17.0.0')}${merged}`);
});

test('S3 AC4: Claude\'s changes under Changelog are undone, and the rest of the page stays', t => {
  const why = [{ page: 'docs/usupportautomate.md', change: 'says more.' }];
  const { read, body } = draftRun(t, 'uSupport-Automate', automate1710, {
    why,
    claude: ({ edit }) => edit('docs/usupportautomate.md', page => page
      .replace('## Triggers', '## Triggers\n\nSays more.')
      .replace('Every release is listed', 'Gone')
      .replace(automate1710.body, '- Rewritten') + '\n## Below\n'),
  });

  assert.equal(
    read('docs/usupportautomate.md'),
    `${fresh('uSupport-Automate').replace('## Triggers', '## Triggers\n\nSays more.')}\n---\n\n### 17.1.0\n\n${automate1710.body}\n`);
  assert.equal(body, `**What changed**\n\n${added('17.1.0')}- **uSupport Automate:** says more.\n${merged}`);
});

test('S3 AC4: a package page where Claude only changed the changelog isn\'t listed as edited', t => {
  const { body } = draftRun(t, 'uSupport-Automate', automate1710, {
    why: [{ page: 'docs/usupportautomate.md', change: 'rewrote the entry.' }],
    claude: ({ edit }) => edit('docs/usupportautomate.md', page => page.replace(automate1710.body, '- Rewritten')),
  });

  assert.equal(body, `**What changed**\n\n${added('17.1.0')}${merged}`);
});

test('S3 AC4: an edit to a package page isn\'t called a new entry when the page already had the version', t => {
  const page = `${fresh('uSupport-Automate')}\n---\n\n### 17.1.0\n\nHere already\n`;

  const { body } = draftRun(t, 'uSupport-Automate', automate1710, {
    pages: { 'docs/usupportautomate.md': page },
    why: [{ page: 'docs/usupportautomate.md', change: 'says more.' }],
    claude: ({ edit }) => edit('docs/usupportautomate.md', text => text.replace('## Triggers', '## Triggers\n\nSays more.')),
  });

  assert.equal(body, `**What changed**\n\n- **uSupport Automate:** says more.\n${merged}`);
});

test('S3 AC4: a uSupport run undoes Claude\'s changes to both changelogs', t => {
  const { read, body } = draftRun(t, 'uSupport', release1710, {
    claude: ({ edit }) => {
      edit('docs/usupportusync.md', page => page.replace('companion package', 'add-on').replace('Every release', 'Each release'));
      // Without the heading there's no telling what is changelog, so the whole page goes back
      edit('docs/usupportautomate.md', page => page.replace('## Changelog', '## History').replace('Every release', 'Each release'));
    },
  });

  assert.equal(read('docs/usupportusync.md'), fresh('uSupport-uSync').replace('companion package', 'add-on'));
  assert.equal(read('docs/usupportautomate.md'), fresh('uSupport-Automate'));
  assert.match(read('docs/changelog.md'), /## 17\.1\.0/);
  assert.ok(body.includes(added('17.1.0')), body);
});

test('S3 AC4: the package\'s entry stays when Claude failed, and its other changes are put back', t => {
  const { read, body } = draftRun(t, 'uSupport-uSync', uSync103, {
    outcome: 'failure',
    claude: ({ edit }) => edit('docs/usupportusync.md', page => page.replace('companion package', 'add-on')),
  });

  assert.equal(read('docs/usupportusync.md'), `${fresh('uSupport-uSync')}\n---\n\n### 1.0.3\n\nFixed updating\n`);
  assert.ok(body.includes(added('1.0.3')), body);
});

test('R8: when Claude fails on a uSync or Automate release, Missing says new types weren\'t looked for', t => {
  const line = 'The pages weren\'t edited, and new types weren\'t looked for: Claude couldn\'t be started or didn\'t finish.';

  for (const [pkg, release] of [['uSupport-uSync', uSync103], ['uSupport-Automate', automate1710]]) {
    const { body } = draftRun(t, pkg, release, { outcome: 'failure' });

    assert.equal(body, `${missingPart(line)}**What changed**\n\n${added(release.tagName)}${merged}`);
  }
});

test('S3 AC4: the changelogs are set aside before Claude starts, and kept before the site is built', () => {
  const at = name => workflow.indexOf(step(name));
  const order = [at('Copy the changelog entry'), at('Set the changelogs aside'), workflow.indexOf(claudeStep),
    at('Put back the pages Claude changed'), at('Keep the changelogs as the script left them'), at('Build with Jekyll')];

  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.ok(order.every(position => position > 0));
  // Neither may be skipped or ignored, or Claude's changelog would get into a draft
  for (const name of ['Set the changelogs aside', 'Keep the changelogs as the script left them'])
    assert.doesNotMatch(step(name), /continue-on-error|^ +if:/m, name);
});

test('S3 AC4: a type that only a package\'s changelog names is still under Please check, and the rest of that page counts', t => {
  const release = { ...automate1710, body: 'Added `OnlyInChangelog`' };

  const { body } = draftRun(t, 'uSupport', release1710, {
    newTypes: 'OnlyInChangelog\nOnTheAutomatePage\nOnTheUSyncPage',
    pages: {
      'docs/usupportusync.md': `${fresh('uSupport-uSync')}\n---\n\n### 1.0.0\n\nAdded \`OnlyInChangelog\`\n`.replace('companion', 'OnTheUSyncPage companion'),
      'docs/usupportautomate.md': `${fresh('uSupport-Automate')}\n---\n\n### 17.1.0\n\n${release.body}\n`.replace('## Triggers', '## OnTheAutomatePage'),
    },
  });

  assert.ok(body.includes('- No page shows these new public types: `OnlyInChangelog`.\n'), body);
});

test('S3 AC4: a uSync or Automate run where every part worked isn\'t shown as failed', () => {
  const skipped = { outcome: 'skipped' };
  const worked = { outcome: 'success' };
  const steps = { download: skipped, changelog: worked, listings: skipped, claude: worked, build: worked, checks: worked };

  assert.equal(holds(step('Show that a part failed'), { steps }), false);
});

const prompt = readFileSync(new URL('draft-prompt.md', import.meta.url), 'utf8');

test('S2 AC5: Claude is asked to name the new types of uSync and Automate, as no script does', () => {
  assert.ok(prompt.includes('For `uSupport`, don\'t list types that have no page: a script does that.'));
  assert.ok(prompt.includes('For `uSupport-uSync` and `uSupport-Automate` no script does, so name each public type that\'s new in the release and that no page describes.'));
});

test('S3 AC4: Claude is told to leave the changelogs on the package pages alone', () => {
  assert.ok(prompt.includes('anything under *Changelog* at the bottom of `docs/usupportusync.md` and `docs/usupportautomate.md`'));
});

for (const [pkg, folder] of [['uSupport', 'src/uSupport'], ['uSupport-uSync', 'uSupport.uSync'], ['uSupport-Automate', 'src/uSupport.Automate']]) {
  test(`S3 AC4: Claude gets the code changes of ${pkg} from ${folder}`, t => {
    const docs = tempFolder(t, {
      'scripts/release-content.mjs': readFileSync(new URL('release-content.mjs', import.meta.url), 'utf8'),
      'scripts/draft-prompt.md': 'Prompt\n',
      'docs/changelog.md': '# Changelog\n',
    });
    const runner = tempFolder(t, {
      'release.json': JSON.stringify(automate1710),
      [`package/${folder}/Handler.cs`]: 'new line\n',
      [`package-before/${folder}/Handler.cs`]: 'old line\n',
    });
    const name = 'Put together what Claude gets';

    const run = runStep(name, docs, { ...stepEnv(name, {}, { before: { tag: '17.0.1' } }, pkg), RUNNER_TEMP: runner });

    assert.equal(run.status, 0, run.stderr);
    assert.match(readFileSync(join(runner, 'prompt.md'), 'utf8'), /\n\+new line\n/);
  });
}

// uSupport's docs after 18.0.0 was drafted
const newerDocs = {
  'docs/changelog.md': '# Changelog\n\n## 18.0.0\n- New\n\n---\n\n## 17.1.0\n- Old\n',
  '_includes/usupport/uSupportTicketStatus.cs': old,
};
const release1711 = { ...release1710, tagName: '17.1.1' };

// Runs the workflow's own lines that decide about the listings and pictures, for a release of uSupport
function copyFor(t, tag) {
  const docs = tempFolder(t, { 'scripts/release-content.mjs': readFileSync(new URL('release-content.mjs', import.meta.url), 'utf8'), ...newerDocs });
  const runner = tempFolder(t, {
    'release.json': JSON.stringify({ ...release1710, tagName: tag }),
    'package/src/uSupport/uSupportTicketStatus.cs': ticketStatus,
    'package/src/uSupport/EmailSentNotification.cs': emailSent,
    'package-before/src/uSupport/uSupportTypeBase.cs': typeBase,
    output: '',
  });
  const run = name => {
    const env = { ...stepEnv(name, {}, { before: { tag: '17.1.0' } }), TAG: tag, RUNNER_TEMP: runner, GITHUB_OUTPUT: join(runner, 'output') };
    const done = runStep(name, docs, env);
    assert.equal(done.status, 0, `${name}: ${done.stderr}`);
  };

  run('Look for a newer version');
  const older = readFileSync(join(runner, 'output'), 'utf8').match(/^older=(.*)$/m)[1];
  const needs = { check: { result: 'success', outputs: { draft: 'false', older } } };
  run('Copy the changelog entry');
  run('Copy the code listings');

  return {
    takes: holds(job('pictures'), { needs }),
    downloads: holds(step('Download the pictures'), { needs }),
    listing: readFileSync(join(docs, '_includes/usupport/uSupportTicketStatus.cs'), 'utf8'),
    newTypes: readFileSync(join(runner, 'new-types.txt'), 'utf8'),
  };
}

test('S2 AC17: a release older than the changelog\'s newest leaves the code listings and pictures as they were', t => {
  // A prerelease comes before its release
  for (const tag of ['17.1.1', '18.0.0-rc.1']) {
    assert.deepEqual(copyFor(t, tag), { takes: false, downloads: false, listing: old, newTypes: 'EmailSentNotification' }, tag);
  }
  assert.match(job('check'), /^      older: \$\{\{ steps\.older\.outputs\.older \}\}$/m);
  assert.match(job('check'), /- name: Checkout\n[^]*- name: Setup Node\.js\n[^]*- name: Look for a newer version\n/);
  assert.match(step('Look for a newer version'), /^        id: older$/m);
});

test('S5 AC3: a second run for the newest version, or a newer one, still takes the listings and pictures', t => {
  for (const tag of ['18.0.0', '18.0.1']) {
    const { takes, downloads, listing } = copyFor(t, tag);

    assert.deepEqual({ takes, downloads }, { takes: true, downloads: true }, tag);
    assert.match(listing, /public bool Default/, tag);
  }
});

test('S2 AC17: what an older release can\'t give for a listing isn\'t reported, as the listings are left alone', t => {
  const read = runScript(t, release1711, {
    source: { 'Broken.cs': 'public class Broken\n{\n' },
    listings: { Gone: old },
    pages: newerDocs,
  });

  assert.equal(read('output/missing.md'), '');
  assert.ok(!existsSync(join(read.root, 'output/please-check.md')));
});

const leftAlone = tag => `- The code listings and pictures were left alone: the changelog already has a newer version than ${tag}, and the docs show the newest one.\n`;

test('S2 AC18: Missing says that the code listings and pictures were left alone, and why, and the run stays green', t => {
  const { body } = draftRun(t, 'uSupport', release1711, { pages: newerDocs });

  assert.equal(body, `⚠️ **Missing:**\n\n${leftAlone('17.1.1')}\n**What changed**\n\n${added('17.1.1')}${merged}`);
  const ran = Object.fromEntries(['changelog', 'listings', 'claude', 'build', 'checks'].map(id => [id, { outcome: 'success' }]));
  assert.equal(holds(step('Show that a part failed'), { steps: { ...ran, download: { outcome: 'skipped' } } }), false);
});

test('S2 AC18: when the script fails on an older release, Missing doesn\'t say the listings or pictures failed', t => {
  const body = draftText(t, { changed: ['docs/extending.md'], answer: sure, pages: newerDocs, taken: null, outcomes: { listings: 'failure' } });

  assert.equal(
    body.split('**What changed**')[0],
    `⚠️ **Missing:**\n\n${leftAlone('17.1.0')}- New types weren't looked for: the script failed. [See the log](${runUrl})\n\n`);
});

test('S2 AC18: a uSync release older than its page\'s newest entry gets no such line', t => {
  const page = `${fresh('uSupport-uSync')}\n---\n\n### 18.0.0\n\n- New\n`;
  const { body } = draftRun(t, 'uSupport-uSync', uSync103, { pages: { ...newerDocs, 'docs/usupportusync.md': page } });

  assert.equal(body, `**What changed**\n\n${added('1.0.3')}${merged}`);
});

const newerLine = 'The pages already describe a newer version than this release, so change only what is still true in that version.';

test('R17: Claude is told when the pages describe a newer version, and only then', t => {
  for (const [pkg, tag, told] of [['uSupport', '17.1.1', true], ['uSupport', '18.0.0', false], ['uSupport-uSync', '17.1.1', false]]) {
    const docs = tempFolder(t, newerDocs);
    const runner = tempFolder(t, { 'release.json': JSON.stringify(release1710) });
    const script = fileURLToPath(new URL('release-content.mjs', import.meta.url));

    const out = execFileSync(process.execPath, [script, '--prompt', pkg, tag, runner], { cwd: docs, encoding: 'utf8' });

    assert.equal(out.includes(`\nThe release: ${pkg} ${tag}\n${newerLine}\n`), told, `${pkg} ${tag}`);
    assert.equal(out.includes(newerLine), told, `${pkg} ${tag}`);
  }
});
