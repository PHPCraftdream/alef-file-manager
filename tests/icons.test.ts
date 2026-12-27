import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setImmediate as tick } from 'node:timers/promises';
import { IconLoader } from '#src/logic/files/icons/IconLoader.ts';
import { iconKey } from '#src/logic/files/icons/iconKey.ts';
import { iconTarget } from '#src/logic/files/icons/iconTarget.ts';
import { pngUrl } from '#src/logic/files/icons/pngUrl.ts';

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
