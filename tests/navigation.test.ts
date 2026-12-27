import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crumbs } from '#src/logic/files/paths/crumbs.ts';
import { expandHome } from '#src/logic/files/paths/expandHome.ts';
import { isWithin } from '#src/logic/files/paths/isWithin.ts';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { goBack } from '#src/logic/nav/history/goBack.ts';
import { goForward } from '#src/logic/nav/history/goForward.ts';
import { startHistory } from '#src/logic/nav/history/startHistory.ts';
import { visit } from '#src/logic/nav/history/visit.ts';
import { commandOf } from '#src/logic/nav/shortcuts/commandOf.ts';
import { toRootedPath } from '#src/logic/files/paths/os/toRootedPath.ts';
import { toSystemPath } from '#src/logic/files/paths/os/toSystemPath.ts';
import { toUnixPath } from '#src/logic/files/paths/os/toUnixPath.ts';
import { toWindowsPath } from '#src/logic/files/paths/os/toWindowsPath.ts';

const keys = { key: '', code: '', altKey: false, ctrlKey: false, metaKey: false, shiftKey: false };

test('history remembers the cursor of the folder left', () => {
  const second = visit(startHistory('/a'), { path: '/a/b', leaving: '/a/b' });
  const back = goBack(second, '/a/b/c');
  assert.deepEqual(back.current, { path: '/a', focus: '/a/b' });
  assert.deepEqual(goForward(back, null).current, { path: '/a/b', focus: '/a/b/c' });
  assert.equal(visit(back, { path: '/a', leaving: null }), back);
  assert.equal(visit(back, { path: '/z', leaving: null }).forward.length, 0);
  assert.equal(goBack(back, null), back);
});

test('crumbs of drives, shares and posix paths', () => {
  assert.deepEqual(crumbs('C:\\a\\b').map((crumb) => crumb.path), ['C:\\', 'C:\\a', 'C:\\a\\b']);
  assert.deepEqual(crumbs('\\\\srv\\share\\a').map((crumb) => crumb.path), ['\\\\srv\\share', '\\\\srv\\share\\a']);
  assert.deepEqual(crumbs('/a/b').map((crumb) => crumb.path), ['/', '/a', '/a/b']);
  assert.equal(parentOf('C:\\'), null);
  assert.equal(parentOf('/'), null);
  assert.equal(parentOf('/a'), '/');
});

test('what lies within a volume', () => {
  assert.ok(isWithin('e:\\music', 'E:\\'));
  assert.ok(isWithin('/media/usb/a', '/media/usb'));
  assert.ok(!isWithin('/media/usb2', '/media/usb'));
});

test('the tilde stands for the home folder', () => {
  assert.equal(expandHome(' ~/a ', '/home/u'), '/home/u/a');
  assert.equal(expandHome('~', '/home/u'), '/home/u');
  assert.equal(expandHome('~a', '/home/u'), '~a');
});

test('keys stand for commands, a text field keeps its own', () => {
  assert.deepEqual(commandOf({ ...keys, altKey: true, key: 'ArrowUp' }, false), { name: 'up' });
  assert.deepEqual(commandOf({ ...keys, ctrlKey: true, code: 'KeyT' }, true), { name: 'newTab' });
  assert.deepEqual(commandOf({ ...keys, ctrlKey: true, code: 'Digit3' }, false), { name: 'tab', index: 2 });
  assert.deepEqual(commandOf({ ...keys, ctrlKey: true, shiftKey: true, key: 'Tab' }, false), { name: 'previousTab' });
  assert.deepEqual(commandOf({ ...keys, ctrlKey: true, code: 'KeyC' }, false), { name: 'copy' });
  assert.equal(commandOf({ ...keys, ctrlKey: true, code: 'KeyC' }, true), null);
  assert.equal(commandOf({ ...keys, key: 'Backspace' }, true), null);
});

test('F3 splits the tab and F6 goes to the other pane', () => {
  assert.deepEqual(commandOf({ ...keys, key: 'F3' }, false), { name: 'split' });
  assert.deepEqual(commandOf({ ...keys, key: 'F6' }, true), { name: 'otherPane' });
});

test('a path is written with the separators that are asked for', () => {
  assert.equal(toUnixPath('D:\\dev\\a b'), 'D:/dev/a b');
  assert.equal(toUnixPath('\\\\server\\share'), '//server/share');
  assert.equal(toWindowsPath('D:/dev/a'), 'D:\\dev\\a');
});

test('a path is copied from a single root and read back in any spelling', () => {
  assert.equal(toRootedPath('C:\\Windows'), '/C/Windows');
  assert.equal(toRootedPath('D:\\'), '/D');
  assert.equal(toRootedPath('/home/a'), '/home/a');
  for (const spelling of ['C:\\Windows', 'C:/Windows', '/C/Windows', '/c/Windows', '"C:\\Windows"']) {
    assert.equal(toSystemPath(spelling, true), 'C:\\Windows');
  }
  assert.equal(toSystemPath('/C', true), 'C:\\');
  assert.equal(toSystemPath('//server/share', true), '\\\\server\\share');
  assert.equal(toSystemPath('~/notes', true), '~/notes');
  assert.equal(toSystemPath('/C/Windows', false), '/C/Windows');
});
