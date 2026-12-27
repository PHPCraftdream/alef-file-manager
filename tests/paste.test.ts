import assert from 'node:assert/strict';
import { test } from 'node:test';
import { numberedName } from '#src/logic/files/paste/numberedName.ts';
import { paste } from '#src/logic/files/paste/paste.ts';
import type { Operation } from '#src/logic/files/paste/types.ts';
import { isSamePath } from '#src/logic/files/paths/isSamePath.ts';
import { joinPath } from '#src/logic/files/paths/joinPath.ts';
import { nameOf } from '#src/logic/files/paths/nameOf.ts';

/** Whether the name says it is a folder. */
async function isFolder(path: string): Promise<boolean> {
  return path.endsWith('dir.d');
}

/** An entry begins: nothing to note. */
function started(): void {}

/** Pastes into a folder where `taken` names exist, and tells what went where. */
async function run(paths: readonly string[], operation: Operation, folder: string, taken: readonly string[] = []) {
  const done: [string, string][] = [];
  await paste({ paths, operation, folder }, {
    isFolder,
    started,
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

/** A system that refuses. */
async function denied(): Promise<void> {
  throw Object.assign(new Error('no'), { code: 'PERMISSION_DENIED' });
}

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
  const copy = { paths: ['/x/a', '/x/b'], operation: 'copy', folder: '/y' } as const;
  await assert.rejects(paste(copy, actions, controller.signal), { name: 'AbortError' });
  assert.deepEqual(done, ['/x/a']);

  const cut = { paths: ['/x/a'], operation: 'cut', folder: '/y' } as const;
  await assert.rejects(paste(cut, { ...actions, transfer: denied }, new AbortController().signal), {
    code: 'PERMISSION_DENIED',
  });
});
