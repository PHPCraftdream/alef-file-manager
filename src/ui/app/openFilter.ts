import type { Part } from '#src/stores/folder/types.ts';
import type { Stores } from './runCommand.ts';

/** Opens the filter of the list that has the keys, or gives the keys to the open one. */
export function openFilter({ app, tabs }: Pick<Stores, 'app' | 'tabs'>): void {
  const pane = tabs.current();
  if (!pane) return;
  const half = document.activeElement?.closest<HTMLElement>('[data-part]')?.dataset.part;
  const part = pane.parts === 'mixed' ? 'all' : half === 'files' ? 'files' : 'dirs';
  tabs.setFilter(part satisfies Part, pane.filters[part] ?? '');
  app.askFilter(tabs.focused(), part);
}
