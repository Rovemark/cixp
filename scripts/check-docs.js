// SPDX-License-Identifier: Apache-2.0
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import assert from 'node:assert/strict';
import { messages } from '../panel/messages.js';

const files = new Set(execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean));
const read = path => readFileSync(path, 'utf8');
let links = 0;
for (const file of files) {
  if (!file.endsWith('.md')) continue;
  for (const [, target] of read(file).matchAll(/(?:\]\(|src=")([^)"\s]+)/g)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const path = posix.join(posix.dirname(file), target.split('#')[0]);
    assert(files.has(path), file + ' points to a missing file ' + path);
    links++;
  }
}
for (const [lang, labels] of Object.entries(messages)) {
  const path = (lang === 'pt-BR' ? 'guia' : lang) + '.md';
  assert(read('docs/README.md').includes('](' + path + ')'), path);
  assert(read('README.md').includes('](docs/' + path + ')'), path);
  const guide = read('docs/' + path);
  for (const term of [labels.run, 'node research/reproduce.js', 'retract --dir', 'node lab.mjs', 'CIXP-Lab-v0.0.1-i18n.zip']) {
    assert(guide.includes(term), path + ' missing ' + term);
  }
}
console.log(links + ' local links and ' + Object.keys(messages).length + ' guides verified');
