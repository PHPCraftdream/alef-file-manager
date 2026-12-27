import assert from 'node:assert/strict';
import { test } from 'node:test';
import { numberedName, paste, type Operation } from '../src/logic/paste.ts';
import { isSamePath, joinPath, nameOf } from '../src/logic/paths.ts';

async function run(paths: string[], operation: Operation, folder: string, taken: string[] = []) {
  const done: [string, string][] = [];
  await paste(paths, operation, folder, {
    isFolder: async path => path.endsWith('dir.d'),
    started: () => {},
    transfer: async (from, to) => {
      if (taken.includes(to)) throw Object.assign(new Error('taken'), { code: 'ALREADY_EXISTS' });
      done.push([from, to]);
    },
  }, new AbortController().signal);
  return done;
}

test('names and paths', () => {
  assert.equal(numberedName('a.tar.gz', 2, false), 'a.tar (2).gz');
  assert.equal(numberedName('.env', 2, false), '.env (2)');
  assert.equal(numberedName('v1.0', 3, true), 'v1.0 (3)');
  assert.equal(nameOf('C:\\Users\\a.txt'), 'a.txt');
  assert.equal(joinPath('C:\\', 'a'), 'C:\\a');
  assert.equal(joinPath('/home/u', 'a'), '/home/u/a');
  assert.equal(isSamePath('C:\\Users', 'c:\\users\\'), true);
  assert.equal(isSamePath('/a', '/a/b'), false);
});

test('a taken name gets a number, nothing is replaced', async () => {
  assert.deepEqual(await run(['/x/a.txt', '/x/dir.d'], 'copy', '/y', ['/y/a.txt', '/y/a (2).txt', '/y/dir.d']), [
    ['/x/a.txt', '/y/a (3).txt'],
    ['/x/dir.d', '/y/dir.d (2)'],
  ]);
});

test('next to the source a copy is numbered and a cut does nothing', async () => {
  assert.deepEqual(await run(['/x/a.txt'], 'copy', '/x'), [['/x/a.txt', '/x/a (2).txt']]);
  assert.deepEqual(await run(['/x/a.txt'], 'cut', '/x'), []);
});

test('other failures and an abort stop the paste', async () => {
  const controller = new AbortController();
  const done: string[] = [];
  const actions = {
    isFolder: async () => false,
    started: () => {},
    transfer: async (from: string) => {
      done.push(from);
      controller.abort();
    },
  };
  await assert.rejects(paste(['/x/a', '/x/b'], 'copy', '/y', actions, controller.signal), { name: 'AbortError' });
  assert.deepEqual(done, ['/x/a']);
  const denied = async () => { throw Object.assign(new Error('no'), { code: 'PERMISSION_DENIED' }); };
  await assert.rejects(paste(['/x/a'], 'cut', '/y', { ...actions, transfer: denied }, new AbortController().signal), { code: 'PERMISSION_DENIED' });
});
