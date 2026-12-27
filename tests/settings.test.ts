import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaultSettings } from '#src/stores/settings/defaultSettings.ts';
import { restoreSettings } from '#src/stores/settings/restoreSettings.ts';
import { foldersOf } from '#src/stores/tree/foldersOf.ts';
import { rootOf } from '#src/stores/tree/rootOf.ts';

test('saved settings are taken only when they fit', () => {
  const saved = { language: 'he', theme: 'neon', view: 'icons', sidebarWidth: 9000, pinned: ['/a', 1] };
  const settings = restoreSettings(saved, defaultSettings());
  assert.equal(settings.language, 'he');
  assert.equal(settings.view, 'icons');
  assert.equal(settings.theme, 'light');
  assert.equal(settings.sidebarWidth, 224);
  assert.deepEqual(settings.pinned, []);
});

test('the tree takes folders only, and the deepest root that holds a path', () => {
  const entry = { size: 0, hidden: false, readonly: false };
  const folders = foldersOf([
    { ...entry, name: 'b', path: '/b', kind: 'dir' },
    { ...entry, name: 'f', path: '/f', kind: 'file' },
    { ...entry, name: 'a', path: '/a', kind: 'dir' },
  ]);
  assert.deepEqual(folders.map((folder) => folder.name), ['a', 'b']);
  assert.equal(rootOf(['/', '/home/u'], '/home/u/docs'), '/home/u');
  assert.equal(rootOf(['/x'], '/y'), null);
});
