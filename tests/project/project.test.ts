import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileName } from '#src/logic/project/fileName.ts';
import { projectText } from '#src/logic/project/projectText.ts';
import { readProject } from '#src/logic/project/readProject.ts';
import { defaultSettings } from '#src/stores/settings/defaultSettings.ts';
import { newPane } from '#src/stores/tabs/newPane.ts';
import { tabsOf } from '#src/stores/tabs/tabsOf.ts';

/** A list on the folder, shown the given way. */
function pane(path: string, look: object = {}) {
  return newPane(path, { ...defaultSettings(), ...look });
}

test('a saved project brings back the tabs, the halves and the look of every list', () => {
  const files = { view: 'list', group: 'day', sort: { column: 'size', descending: true } };
  const halves = { dirs: { ...files, view: 'icons' }, files };
  const two = [pane('/two/inner', { view: 'icons', group: 'week', parts: 'stacked', halves }), pane('/three')];
  const tabs = { one: { id: 'one', focus: 0, panes: [pane('/one')] }, two: { id: 'two', focus: 1, panes: two } };
  const state = { order: ['one', 'two'], active: 'two', tabs, serial: 2 };
  const project = readProject(projectText(state, { ...defaultSettings(), showHidden: true }));
  assert.ok(project);
  assert.deepEqual([project.active, project.showHidden, project.tabs.length], [1, true, 2]);
  const [, restored] = tabsOf(project.tabs, 7);
  const [first] = restored.panes;
  assert.deepEqual([restored.id, restored.focus], ['tab-9', 1]);
  assert.deepEqual([first.history.current.path, first.view, first.group, first.parts],
    ['/two/inner', 'icons', 'week', 'stacked']);
  assert.deepEqual([first.halves, restored.panes[1].halves], [halves, null]);
});

test('a file that is not a project is refused, a bad part of one is dropped', () => {
  assert.equal(readProject('not json'), null);
  assert.equal(readProject('{"alefProject":2,"tabs":[]}'), null);
  assert.equal(readProject('{"alefProject":1,"tabs":[{"panes":[{"path":""}]}]}'), null);
  const project = readProject(JSON.stringify({
    alefProject: 1, active: 9, sidebarWidth: -1,
    tabs: [null, { focus: 1, panes: [{ path: '/a', view: 'globe', group: 7 }] }],
  }));
  const [tab] = project?.tabs ?? [];
  const { view, group } = tab?.panes[0] ?? {};
  assert.deepEqual([project?.tabs.length, tab?.focus, view, group], [1, 0, 'table', 'none']);
  assert.deepEqual([project?.active, project?.sidebarWidth], [0, 224]);
});

test('the settings tab is left out of a project, and the tab before it counts as shown', () => {
  const tabs = {
    one: { id: 'one', focus: 0, panes: [pane('/one')] },
    two: { id: 'two', focus: 0, panes: [pane('/two')] },
    set: { id: 'set', focus: 0, panes: [], page: 'settings' as const },
    three: { id: 'three', focus: 0, panes: [pane('/three')] },
  };
  const state = { order: ['one', 'two', 'set', 'three'], active: 'set', tabs, serial: 4 };
  const project = readProject(projectText(state, defaultSettings()));
  assert.deepEqual([project?.tabs.length, project?.active], [3, 1]);
});

test('a project name keeps what a file name may hold', () => {
  assert.equal(fileName('  Work: a/b?  '), 'Work ab');
  assert.equal(fileName('..'), '');
});
