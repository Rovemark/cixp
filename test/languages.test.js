// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { messages } from '../panel/messages.js';

test('each panel language supplies every label and result variable', () => {
  const html = readFileSync(new URL('../panel/index.html', import.meta.url), 'utf8');
  const options = Array.from(html.matchAll(/<option value="([^"]+)"/g), match => match[1]);
  assert.deepEqual(options, ['en', 'pt-BR', 'es', 'fr', 'de', 'ja', 'zh-CN']);
  for (const [, key] of html.matchAll(/data-copy="([^"]+)"/g)) assert.ok(messages.en[key]);
  for (const locale of options) {
    const copy = messages[locale];
    assert.deepEqual(Object.keys(copy).sort(), Object.keys(messages.en).sort(), locale);
    for (const [key, text] of Object.entries(copy)) {
      assert.ok(text.trim(), locale + ':' + key);
      const fields = value => (value.match(/\{\w+\}/g) ?? []).sort();
      assert.deepEqual(fields(text), fields(messages.en[key]), locale + ':' + key);
    }
  }
});
