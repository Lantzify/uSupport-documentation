import { appendFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const heading = /^ {0,3}(#{1,6})(?=\s|$)/;
const publicType = /\bpublic\s+(?:(?:static|abstract|sealed|partial|readonly|ref|unsafe|new)\s+)*(?:delegate\s+[^;]*?(?=\b\w+\s*(?:<[^<>()]*>)?\s*\()|(record(?:\s+(?:class|struct))?|class|interface|struct|enum)\s+)(\w+)/g;
const partialType = /\bpartial\s+(?:record(?:\s+(?:class|struct))?|class|struct|interface)\s+(\w+)/g;
// Comments, strings, characters and # lines, whose braces and words aren't code
const notCode = /\/\/.*|\/\*[\s\S]*?\*\/|("{3,})[\s\S]*?\1|\$*@\$*"(?:""|[^"])*"|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+'|^[ \t]*#.*/gm;

// Jekyll runs Liquid on pages and includes, so every brace that would start a tag is printed by Liquid instead
const showBraces = text => text.replace(/\{(?=[{%])/g, '{{ "{" }}');

export function addEntry(page, { tagName, body, url }) {
  const missing = body.trim() ? [] : ['The release has no notes, so the changelog entry only links to it.'];

  const entries = [...page.matchAll(/^## (?:Release )?(\d[\w.-]*)/gm)];
  if (entries.some(([, version]) => version === tagName)) return { page, missing };

  const eol = page.includes('\r\n') ? '\r\n' : '\n';
  const notes = body.trim() ? fitToPage(body) : `[Release on GitHub](${url})`;
  const entry = `## ${tagName}\n\n${notes}`.replaceAll('\n', eol);
  const line = `${eol}${eol}---${eol}${eol}`;
  const older = entries.find(([, version]) => isNewer(tagName, version));

  return {
    page: older
      ? page.slice(0, older.index) + entry + line + page.slice(older.index)
      : page.trimEnd() + line + entry + eol,
    missing,
  };
}

function fitToPage(body) {
  const lines = [];
  const headings = [];
  let fence;

  for (const line of body.replaceAll('\r\n', '\n').trim().split('\n')) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)/);
    if (fence) {
      if (marker?.[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
    } else if (marker) {
      fence = marker[1];
    } else if (/^ {0,3}(=+|-{2,})\s*$/.test(line) && /^(?!\s*([-*+>#|`~]|\d+\.))\s*\S/.test(lines.at(-1) ?? '')) {
      // A line underlined with = or - is a heading too
      headings.push(lines.length - 1);
      lines.push(`${line.trim()[0] === '=' ? '#' : '##'} ${lines.pop().trim()}`);
      continue;
    } else if (heading.test(line)) {
      headings.push(lines.length);
    }
    // A bare address with ... would be shown with … in it. Code is left as it is
    lines.push(fence ? line : line.replace(/(?<=^|\s)https?:\/\/\S+\.\.\.\S+/g, '<$&>'));
  }
  if (fence) lines.push(fence);

  const level = i => lines[i].match(heading)[1].length;
  const shift = Math.max(0, 3 - Math.min(...headings.map(level)));
  for (const i of headings) lines[i] = '#'.repeat(Math.min(6, level(i) + shift)) + lines[i].replace(heading, '');

  return showBraces(lines.join('\n'));
}

function isNewer(a, b) {
  const [version, pre] = a.split(/-(.*)/);
  const [other, otherPre] = b.split(/-(.*)/);
  const order = (x, y) => x.localeCompare(y, 'en', { numeric: true });

  return order(version, other) > 0 || (version === other && !!otherPre && (!pre || order(pre, otherPre) > 0));
}

// Not the one published last: a missed release can be drafted after newer ones
export function releaseBefore(tags, tag) {
  return tags
    .filter(other => /^\d/.test(other) && isNewer(tag, other))
    .sort((a, b) => (isNewer(a, b) ? -1 : 1))[0];
}

function updateListings(files, earlier, listed, pages) {
  const types = new Map();
  const uncut = new Set();
  const partials = new Map();

  for (const { file, code } of files) {
    const { broken, declarations, partialNames } = cutUp(code);
    if (broken) uncut.add(file);
    for (const { name, listing } of declarations) types.set(name, [...(types.get(name) ?? []), { file, listing }]);
    for (const name of partialNames) partials.set(name, [...(partials.get(name) ?? []), file]);
  }

  const listings = new Map();
  const pleaseCheck = [];
  for (const name of listed) {
    const found = types.get(name);
    // One file for each partial declaration, public or not
    const halves = partials.get(name) ?? [];
    if (!found) {
      pleaseCheck.push(`\`${name}\` has a listing but wasn't found in the release, so the listing is the old one.`);
    } else if (found.length > 1 || halves.length > 1 || found[0].listing === undefined) {
      for (const file of [...found.map(type => type.file), ...halves]) uncut.add(file);
    } else {
      listings.set(name, found[0].listing);
    }
  }

  const shown = pages.join('\n');
  const existed = new Set(earlier.flatMap(({ code }) => cutUp(code).declarations.map(({ name }) => name)));
  const unshown = [...types.keys()]
    .filter(name => !existed.has(name) && !listed.includes(name) && !new RegExp(`\\b${name}\\b`).test(shown))
    .sort();
  if (unshown.length) pleaseCheck.push(`No page shows these new public types: ${unshown.map(name => `\`${name}\``).join(', ')}.`);

  const missing = [...uncut].map(file => `The script couldn't cut up \`${file}\`, so any listing from it is the old one.`);

  return { listings, missing, pleaseCheck };
}

// The public types in a C# file, each with its members as a listing when they can be cut out
function cutUp(source) {
  const code = source.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
  // Same length as the code, so a position in one is the same position in the other
  const bare = code.replace(notCode, text => text.replace(/[^\n]/g, ' '));
  const closing = new Map();
  const open = [];
  let broken = /["']|\/\*/.test(bare);

  for (const { 0: brace, index } of bare.matchAll(/[{}]/g)) {
    if (brace === '{') open.push(index);
    else if (open.length) closing.set(open.pop(), index);
    else broken = true;
  }
  broken ||= open.length > 0;

  const declarations = [...bare.matchAll(publicType)].map(match => {
    const [declaration, kind, name] = match;
    const rest = bare.slice(match.index + declaration.length);
    const start = rest.search(/[{;]/);
    // A delegate has no members, and a record or primary constructor has some in the brackets after the name
    const cuttable = !broken && kind && rest[start] === '{' && !/^\s*(<[^>]*>)?\s*\(/.test(rest);
    const brace = match.index + declaration.length + start;

    return { name, listing: cuttable ? toListing(code.slice(brace + 1, closing.get(brace))) : undefined };
  });

  return { broken, declarations, partialNames: [...bare.matchAll(partialType)].map(([, name]) => name) };
}

function toListing(body) {
  const lines = body.split('\n').map(line => line.trimEnd());
  while (lines[0] === '') lines.shift();
  while (lines.at(-1) === '') lines.pop();

  const indent = width(lines.find(line => /^\s*[^\s#]/.test(line))?.match(/^\s*/)[0] ?? '');
  const listing = lines.map(line => outdent(line, indent)).join('\n');

  // A line starting with three backticks would end the page's code block, and the rest would be shown as Markdown
  return /^ {0,3}```/m.test(listing) ? undefined : showBraces(`${listing}\n`);
}

const width = space => space.replaceAll('\t', '    ').length;

function outdent(line, by) {
  let cut = 0;
  while (/^[ \t]/.test(line.slice(cut)) && width(line.slice(0, cut)) < by) cut++;
  return line.slice(cut);
}

if (import.meta.main && process.argv[2] === '--before') {
  const [tag, releasesFile] = process.argv.slice(3);
  const before = releaseBefore(JSON.parse(readFileSync(releasesFile, 'utf8')).map(release => release.tagName), tag);

  if (before) console.log(before);
} else if (import.meta.main) {
  const [releaseFile, outputFolder, sourceFolder, beforeFolder] = process.argv.slice(2);
  const changelog = 'docs/changelog.md';
  const release = JSON.parse(readFileSync(releaseFile, 'utf8'));
  const { page, missing } = addEntry(readFileSync(changelog, 'utf8'), release);

  writeFileSync(changelog, page);

  const includes = '_includes/usupport';
  const read = (folder, extension) => readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith(extension))
    .map(entry => relative(folder, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort();
  const readSource = folder => read(folder, '.cs').map(file => ({ file, code: readFileSync(join(folder, file), 'utf8') }));
  // A first release has nothing before it, so all its types are new
  const earlier = beforeFolder ? readSource(beforeFolder) : [];
  const listed = read(includes, '.cs').map(file => file.slice(0, -'.cs'.length));
  // The changelog names what is new without showing it
  const pages = ['index.md', ...read('docs', '.md').filter(file => file !== 'changelog.md').map(file => `docs/${file}`)];
  const content = updateListings(readSource(sourceFolder), earlier, listed, pages.map(file => readFileSync(file, 'utf8')));

  for (const [name, listing] of content.listings) writeFileSync(join(includes, `${name}.cs`), listing);

  const report = (file, lines) => appendFileSync(join(outputFolder, file), lines.map(text => `- ${text}\n`).join(''));
  report('missing.md', [...missing, ...content.missing]);
  report('please-check.md', content.pleaseCheck);
}
