import { appendFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const heading = /^ {0,3}(#{1,6})(?=\s|$)/;
const publicType = /\bpublic\s+(?:(?:static|abstract|sealed|partial|readonly|ref|unsafe|new)\s+)*(?:delegate\s+[^;]*?(?=\b\w+\s*(?:<[^<>()]*>)?\s*\()|(record(?:\s+(?:class|struct))?|class|interface|struct|enum)\s+)(\w+)/g;
const partialType = /\bpartial\s+(?:record(?:\s+(?:class|struct))?|class|struct|interface)\s+(\w+)/g;
// Comments, strings, characters and # lines, whose braces and words aren't code
const notCode = /\/\/.*|\/\*[\s\S]*?\*\/|("{3,})[\s\S]*?\1|\$*@\$*"(?:""|[^"])*"|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+'|^[ \t]*#.*/gm;

// Jekyll runs Liquid on pages and includes, so every brace that would start a tag is printed by Liquid instead
const showBraces = text => text.replace(/\{(?=[{%])/g, '{{ "{" }}');

// Text from Claude or the release goes in a pull request, where it could notify a person, close an issue, add a link
// or hide the rest in a comment or a code block. A zero width space breaks each of those and isn't seen
const harmless = text => text.replace(/\s+/g, ' ').trim()
  .replace(/[@#<&\\\]]|:(?=\/\/)|\/(?=\d)|www(?=\.)|GH(?=-\d)|^(?:`(?=``+[^`]*$)|~(?=~~))/gi, '$&\u200B');
const inCode = text => `\`${harmless(text)}\``;

const filesIn = (folder, extension) => readdirSync(folder, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name.endsWith(extension))
  .map(entry => relative(folder, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  .sort();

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

function updateListings(files, earlier, listed) {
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
      pleaseCheck.push(`${inCode(name)} has a listing but wasn't found in the release, so the listing is the old one.`);
    } else if (found.length > 1 || halves.length > 1 || found[0].listing === undefined) {
      for (const file of [...found.map(type => type.file), ...halves]) uncut.add(file);
    } else {
      listings.set(name, found[0].listing);
    }
  }

  const existed = new Set(earlier.flatMap(({ code }) => cutUp(code).declarations.map(({ name }) => name)));
  const newTypes = [...types.keys()].filter(name => !existed.has(name) && !listed.includes(name)).sort();

  const missing = [...uncut].map(file => `The script couldn't cut up ${inCode(file)}, so any listing from it is the old one.`);

  return { listings, missing, pleaseCheck, newTypes };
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

// Asked when the draft is written, so a type that Claude has just added to a page isn't named
function unshown(types) {
  // The changelog names what is new without showing it, and the 2.x pages are about the old version
  const pages = ['index.md', ...filesIn('docs', '.md').filter(file => file !== 'changelog.md' && !file.startsWith('2.x/')).map(file => `docs/${file}`)];
  const shown = pages.map(file => readFileSync(file, 'utf8')).join('\n');

  return types.filter(name => !new RegExp(`\\b${name}\\b`).test(shown));
}

function draftBody(tag, changed, answerFile, missing, pleaseCheck) {
  let answer;
  let raw = '';
  let wrong = 'it has no structured_output';
  try {
    raw = readFileSync(answerFile, 'utf8');
    const result = JSON.parse(raw);
    raw = result.result ?? raw;
    answer = result.structured_output;
  } catch (error) {
    // Never the error's own message: it can quote the answer, and GitHub runs a line in the log starting with ::
    if (error.code) wrong = `the file couldn't be opened (${error.code})`;
    else if (error instanceof SyntaxError) wrong = "it isn't JSON";
  }

  const named = (folder, extension) => changed
    .filter(file => file.startsWith(folder) && file.endsWith(extension))
    .map(file => file.slice(folder.length, -extension.length));
  const listings = named('_includes/usupport/', '.cs');
  const pictures = named('assets/', '.png').map(name => `the ${harmless(name.replaceAll('-', ' '))}`);
  const pages = changed.filter(file => file === 'index.md' || (file.startsWith('docs/') && file !== 'docs/changelog.md'));

  const whatChanged = [
    changed.includes('docs/changelog.md') && `**Changelog:** ${tag} added, copied from the GitHub release.`,
    listings.length && `**Code listings:** ${listings.map(inCode).join(', ')} updated to the code in ${tag}.`,
    pictures.length && `**Pictures:** ${pictures.length} changed: ${pictures.join(', ')}.`,
    // Which pages changed comes from git, and only the why from Claude
    ...pages.map(file => {
      const title = readFileSync(file, 'utf8').match(/^title:[ \t]*(.+?)\s*$/m)?.[1] ?? file;
      const why = answer?.pages.filter(({ page }) => page === file).map(({ change }) => harmless(change)).join(' ');

      return `**${harmless(title)}:** ${why || "changed, and Claude didn't say why."}`;
    }),
  ].filter(Boolean).map(text => `- ${text}\n`).join('');

  let check = pleaseCheck;
  if (answer) {
    check += answer.pleaseCheck.map(text => `- ${harmless(text)}\n`).join('');
  } else {
    // The draft is this script's output, so the log gets the other stream
    console.error(`Claude's answer couldn't be read: ${wrong}.`);
    check += "- Claude's answer couldn't be read, so check the page changes yourself.\n";
    // In a code block nothing is a mention. The fence is longer than any in the answer, so the answer can't end it
    const fence = '`'.repeat(Math.max(2, ...(raw.match(/`+/g) ?? []).map(ticks => ticks.length)) + 1);
    if (raw) check += `\n  ${fence}\n${raw.slice(0, 5000).trim().replace(/^/gm, '  ')}\n  ${fence}\n`;
  }

  return [
    missing && `⚠️ **Missing:**\n\n${missing}`,
    whatChanged && `**What changed**\n\n${whatChanged}`,
    check && `**Please check**\n\n${check}`,
    'Merging this puts it on the live site.\n',
  ].filter(Boolean).join('\n');
}

if (import.meta.main && process.argv[2] === '--prompt') {
  const [name, tag, folder, before] = process.argv.slice(3);
  const { body } = JSON.parse(readFileSync(join(folder, 'release.json'), 'utf8'));
  const changes = before ? readFileSync(join(folder, 'code.diff'), 'utf8') : 'There is no release before, so there are no code changes to read.';

  process.stdout.write([
    readFileSync(new URL('draft-prompt.md', import.meta.url), 'utf8'),
    `The release: ${name} ${tag}${before ? `, compared with ${before}` : ''}\n`,
    `<release-notes>\n${body}\n</release-notes>\n`,
    `<code-changes>\n${changes}\n</code-changes>\n`,
  ].join('\n'));
} else if (import.meta.main && process.argv[2] === '--draft') {
  const [tag, folder] = process.argv.slice(3);
  const read = file => (existsSync(join(folder, file)) ? readFileSync(join(folder, file), 'utf8') : '');
  const changed = read('changed.txt').split('\0').filter(Boolean);

  const types = unshown(read('new-types.txt').split('\n').filter(Boolean));
  const newTypes = types.length ? `- No page shows these new public types: ${types.map(inCode).join(', ')}.\n` : '';

  process.stdout.write(draftBody(tag, changed, join(folder, 'claude.json'), read('missing.md'), read('please-check.md') + newTypes));
} else if (import.meta.main && process.argv[2] === '--before') {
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
  const readSource = folder => filesIn(folder, '.cs').map(file => ({ file, code: readFileSync(join(folder, file), 'utf8') }));
  // A first release has nothing before it, so all its types are new
  const earlier = beforeFolder ? readSource(beforeFolder) : [];
  const listed = filesIn(includes, '.cs').map(file => file.slice(0, -'.cs'.length));
  const content = updateListings(readSource(sourceFolder), earlier, listed);

  for (const [name, listing] of content.listings) writeFileSync(join(includes, `${name}.cs`), listing);

  const report = (file, lines) => appendFileSync(join(outputFolder, file), lines.map(text => `- ${text}\n`).join(''));
  report('missing.md', [...missing, ...content.missing]);
  report('please-check.md', content.pleaseCheck);
  writeFileSync(join(outputFolder, 'new-types.txt'), content.newTypes.join('\n'));
}
