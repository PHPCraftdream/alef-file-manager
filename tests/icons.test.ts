import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { setImmediate as tick } from 'node:timers/promises';
import { IconLoader } from '#src/logic/files/icons/IconLoader.ts';
import { iconKey } from '#src/logic/files/icons/iconKey.ts';
import { iconTarget } from '#src/logic/files/icons/iconTarget.ts';
import { pngUrl } from '#src/logic/files/icons/pngUrl.ts';
import { GLYPH_INK } from '#src/logic/view/format/glyphInk.ts';

test('icons are shared by kind and extension', () => {
  assert.equal(iconKey({ kind: 'dir', name: 'a.txt' }), 'folder');
  assert.equal(iconKey({ kind: 'file', name: 'a.TXT' }), '.txt');
  assert.equal(iconKey({ kind: 'file', name: 'a.ü' }), 'file');
  assert.deepEqual(iconTarget('.txt'), { extension: 'txt' });
  assert.equal(pngUrl(new Uint8Array([1, 2, 3])), 'data:image/png;base64,AQID');
});

test('few requests at a time, busy is retried, unwanted icons are not asked', async () => {
  const asked: string[] = [];
  const retries: (() => void)[] = [];
  let busy = true;
  const loader = new IconLoader({
    concurrency: 1,
    fetch: async (key) => {
      asked.push(key);
      if (busy) throw new Error('busy');
      return `url:${key}`;
    },
    isBusy: () => busy,
    delay: (run) => retries.push(run),
  });
  let ready = 0;
  loader.want('a', () => ready++);
  const drop = loader.want('b', () => ready++);
  await tick();
  assert.deepEqual(asked, ['a']);
  drop();
  busy = false;
  retries.shift()!();
  await tick();
  assert.deepEqual(asked, ['a', 'a']);
  assert.equal(loader.get('a'), 'url:a');
  assert.equal(loader.get('b'), undefined);
  assert.equal(ready, 1);
});

test('an icon that came after its wish was withdrawn is given to the next one who asks', async () => {
  const answers: ((url: string) => void)[] = [];
  const loader = new IconLoader({
    fetch: () => new Promise((resolve) => answers.push(resolve)), isBusy: () => false, delay: () => {},
  });
  let ready = 0;
  loader.want('a', () => ready++)();
  answers[0]('url:a');
  await tick();
  assert.equal(ready, 0);
  loader.want('a', () => ready++);
  assert.equal(ready, 1);
});

test('the glyph ink of every theme is the neutral ink of its palette', () => {
  const css = readFileSync(new URL('../src/styles/palette.css', import.meta.url), 'utf8');
  const found = [...css.matchAll(/(--palette-[\w-]+): (#[0-9a-f]+);/g)];
  const colours = Object.fromEntries(found.map((match) => [match[1], match[2]]));
  const inks = [...css.matchAll(/--color-neutral-ink: var\((--palette-[\w-]+)\);/g)].map((match) => colours[match[1]!]);
  assert.deepEqual(inks, [GLYPH_INK.dark, GLYPH_INK.light, GLYPH_INK.contrast]);
});
