import assert from 'node:assert/strict';
import { test } from 'node:test';
import { goBack, goForward, startHistory, visit } from '../src/logic/history.ts';
import { crumbs, expandHome, isWithin, parentOf } from '../src/logic/paths.ts';

test('history remembers the cursor of the folder left', () => {
  const second = visit(startHistory('/a'), '/a/b', '/a/b');
  const back = goBack(second, '/a/b/c');
  assert.deepEqual(back.current, { path: '/a', focus: '/a/b' });
  assert.deepEqual(goForward(back, null).current, { path: '/a/b', focus: '/a/b/c' });
  assert.equal(visit(back, '/a', null), back);
  assert.equal(visit(back, '/z', null).forward.length, 0);
  assert.equal(goBack(back, null), back);
});

test('crumbs of drives, shares and posix paths', () => {
  assert.deepEqual(crumbs('C:\\a\\b').map(crumb => crumb.path), ['C:\\', 'C:\\a', 'C:\\a\\b']);
  assert.deepEqual(crumbs('\\\\srv\\share\\a').map(crumb => crumb.path), ['\\\\srv\\share', '\\\\srv\\share\\a']);
  assert.deepEqual(crumbs('/a/b').map(crumb => crumb.path), ['/', '/a', '/a/b']);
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
