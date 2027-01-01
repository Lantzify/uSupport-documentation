// Run after `bundle exec jekyll build`: these read the built site, not the source files
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../_site', import.meta.url));
const base = '/uSupport-documentation';

const addresses = readFileSync(new URL('live-addresses.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(line => line.startsWith('/'));

// The nine 2.x pages, in sidebar order, and the page on the same topic today
const topics = {
  overview: '/docs/overview/',
  ticket: '/docs/features/ticket/',
  ticketType: '/docs/features/ticketType/',
  ticketStatus: '/docs/features/ticketStatus/',
  comment: '/docs/features/comment/',
  settings: '/docs/features/settings/',
  extending: '/docs/extending/',
  tables: '/docs/references/tables/',
  services: '/docs/references/services/',
};
const oldPages = { '2.x': '/', ...topics };

const html = (address, root = site) => readFileSync(join(root, address, 'index.html'), 'utf8');
const main = name => html(`/docs/2.x/${name}/`).match(/<main>([\s\S]*)<\/main>/)[1];
const words = name => main(name).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');

// Names are compared with their case, as GitHub Pages does
function broken(root) {
  const files = new Set(readdirSync(root, { recursive: true }).map(file => `/${file.replaceAll('\\', '/')}`));

  return addresses.filter(address => {
    const [page, heading] = address.split('#');
    return !files.has(`${page}index.html`) || (heading && !html(page, root).includes(`id="${heading}"`));
  });
}

test('S6 AC1: the last group in the sidebar of every page lists the nine 2.x pages', () => {
  const group = />uSupport 2\.x \(Umbraco 13\)<\/a><ul class="nav-list">((?:(?!<ul)[\s\S])*)<\/ul><\/li><\/ul>\s*<\/nav>/;
  const expected = Object.keys(topics).map(name => `${base}/docs/2.x/${name}/`);

  for (const file of readdirSync(site, { recursive: true }).filter(file => file.endsWith('index.html'))) {
    const links = readFileSync(join(site, file), 'utf8').match(group)?.[1].matchAll(/href="([^"]*)"/g);
    assert.deepEqual(links && [...links].map(([, href]) => href), expected, file);
  }
});

test('S6 AC2: the link under Requirements on the Overview page opens the 2.x docs', () => {
  const requirements = html('/docs/overview/').match(/<h2 id="requirements">([\s\S]*?)<h[23] /)[1];

  assert.match(requirements, new RegExp(`href="${base}/docs/2\\.x/2\\.x/"`));
  assert.match(html('/docs/2.x/2.x/'), /<title>uSupport 2\.x \(Umbraco 13\) \| uSupport<\/title>/);
});

test('S6 AC3: every 2.x page starts with a notice that it is for 2.x and no longer updated', () => {
  const notice = /^\s*(<h1 [\s\S]*?<\/h1>\s*)?<p class="warning">This page is for <strong>uSupport 2\.x<\/strong> on Umbraco 13 and is no longer updated\./;

  for (const name of Object.keys(oldPages)) assert.match(main(name), notice, name);
});

test('S6 AC4: the current page link in the notice opens the same topic in the v17 docs', () => {
  for (const [name, current] of Object.entries(oldPages)) {
    const href = main(name).match(/<p class="warning">(?:(?!<\/p>)[\s\S])*<a href="([^"]*)">current [^<]*<\/a>/)?.[1];
    assert.equal(href, base + current, name);
    assert.ok(html(current), current);
  }
});

test('S6 AC5: no 2.x page is in the search data', () => {
  for (const name of Object.keys(oldPages)) assert.ok(main(name), name);
  const found = Object.values(JSON.parse(readFileSync(join(site, 'assets/js/search-data.json'), 'utf8'))).map(entry => entry.relUrl);

  assert.deepEqual(found.filter(url => url.startsWith('/docs/2.x/')), []);
});

// The copies in assets/2.x are of the old backoffice. The pictures in assets/ get replaced
test('S6 AC6: the pictures on the 2.x pages are the old ones', () => {
  const shown = Object.keys(oldPages).flatMap(name => [...main(name).matchAll(/<img src="([^"]*)"/g)].map(([, src]) => src));

  assert.deepEqual(shown, ['ticket-history.png', 'editTicket.PNG', 'ticketTypes.PNG', 'ticketStatus.PNG']
    .map(file => `${base}/assets/2.x/${file}`));
  for (const src of shown) assert.ok(readFileSync(join(site, src.slice(base.length))).length, src);
});

test('S6 AC7: the 2.x pages say settings are edited in the backoffice and appsettings.json is read once', () => {
  for (const name of ['overview', 'settings'])
    assert.match(words(name), /edited in the backoffice under uSupport (>|&gt;) Settings\. appsettings\.json is only read once, the first time 2\.4\.0 or later starts/, name);
});

test('R13: the 2.x pages give the folder the email templates have been in since 2.4.0', () => {
  for (const name of Object.keys(oldPages)) assert.doesNotMatch(words(name), /App_Plugins\/uSupport\/templates/, name);
  for (const [name, file] of [['settings', 'NewTicketEmail'], ['settings', 'UpdateTicketEmail'], ['extending', 'NewTicketEmail']])
    assert.ok(words(name).includes(`/Views/Partials/uSupport/Emails/${file}.cshtml`), `${name}: ${file}`);
});

test('S6 AC8: every address that works today still opens', () => {
  assert.deepEqual(broken(site), []);
});

test('S6 AC9: the check names a page or heading address that has disappeared', t => {
  const copy = mkdtempSync(join(tmpdir(), 'site-'));
  t.after(() => rmSync(copy, { recursive: true, force: true }));
  cpSync(site, copy, { recursive: true });
  renameSync(join(copy, 'docs/features/ticket'), join(copy, 'docs/features/tickets'));
  renameSync(join(copy, 'docs/changelog'), join(copy, 'docs/Changelog'));
  const tables = join(copy, 'docs/references/tables/index.html');
  writeFileSync(tables, readFileSync(tables, 'utf8').replace('id="usupporttypebase"', ''));

  assert.deepEqual(broken(copy), ['/docs/changelog/', '/docs/changelog/#1700', '/docs/features/ticket/', '/docs/references/tables/#usupporttypebase']);
});

test('S5 AC1: the docs show all ten pictures, and no page outside 2.x points to a missing one', () => {
  const spec = readFileSync(new URL('../screenshots/shots.spec.ts', import.meta.url), 'utf8');
  const taken = [...spec.matchAll(/'([\w-]+\.png)'/g)].map(([, name]) => `${base}/assets/${name}`);
  const files = readdirSync(site, { recursive: true }).map(file => file.replaceAll('\\', '/'));
  const shown = files.filter(file => file.endsWith('.html') && !file.startsWith('docs/2.x/'))
    .flatMap(file => [...readFileSync(join(site, file), 'utf8').matchAll(/<img src="([^"]*)"/g)].map(([, src]) => src));

  assert.equal(taken.length, 10);
  assert.deepEqual(taken.filter(src => !shown.includes(src)), [], 'not shown on a page');
  assert.deepEqual(shown.filter(src => !files.includes(src.slice(base.length + 1))), [], 'missing');
});
