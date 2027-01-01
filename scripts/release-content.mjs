import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const heading = /^ {0,3}(#{1,6})(?=\s|$)/;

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

  // Jekyll runs Liquid on the page, so every brace that would start a tag is printed by Liquid instead
  return lines.join('\n').replace(/\{(?=[{%])/g, '{{ "{" }}');
}

function isNewer(a, b) {
  const [version, pre] = a.split(/-(.*)/);
  const [other, otherPre] = b.split(/-(.*)/);
  const order = (x, y) => x.localeCompare(y, 'en', { numeric: true });

  return order(version, other) > 0 || (version === other && !!otherPre && (!pre || order(pre, otherPre) > 0));
}

if (import.meta.main) {
  const [releaseFile, outputFolder] = process.argv.slice(2);
  const changelog = 'docs/changelog.md';
  const release = JSON.parse(readFileSync(releaseFile, 'utf8'));
  const { page, missing } = addEntry(readFileSync(changelog, 'utf8'), release);

  writeFileSync(changelog, page);
  appendFileSync(join(outputFolder, 'missing.md'), missing.map(text => `- ${text}\n`).join(''));
}
