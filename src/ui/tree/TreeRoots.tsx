import { bind } from '@react-carburetor/core';
import type { Volume } from '@alef-runtime/api/types';
import type { ReactNode } from 'react';
import { nameOf } from '#src/logic/files/paths/nameOf.ts';
import { formatSize } from '#src/logic/view/format/formatSize.ts';
import type { KnownPlace } from '#src/native/desktop/knownPlaces.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ScrollArea } from './ScrollArea.tsx';
import { TreeNode } from './TreeNode.tsx';

interface Section {
  title: string;
  items: ReactNode[];
}

/** Keeps a number readable inside a sentence of the other direction. */
function isolated(text: string): string {
  return `\u2066${text}\u2069`;
}

/** The sections of the tree: places, pinned folders and disks. */
export class TreeRoots extends AppComponent {
  /** Draws the sections that are turned on. */
  render() {
    const settings = this.useCarburetor(this.resolve(settingsToken));
    const { places, volumes } = this.useCarburetor(this.resolve(placesToken));
    const sections: Section[] = [];
    if (settings.showPlaces) sections.push({ title: 'places', items: places.map(this.renderPlace) });
    if (settings.showPinned && settings.pinned.length > 0) {
      sections.push({ title: 'pinned', items: settings.pinned.map(this.renderPinned) });
    }
    if (settings.showDisks) sections.push({ title: 'disks', items: volumes.map(this.renderVolume) });
    return <ScrollArea>{sections.map(this.renderSection)}</ScrollArea>;
  }

  /** A titled list of roots. */
  @bind
  private renderSection({ title, items }: Section, at: number) {
    return (
      <nav key={title} aria-label={this.translate(title)} className={at === 0 ? 'lead-section' : 'tree-section'}>
        <p className="section-title">{this.translate(title)}</p>
        <ul className="tree-list">{items}</ul>
      </nav>
    );
  }

  /** A well-known folder. */
  @bind
  private renderPlace({ id, path }: KnownPlace) {
    return <TreeNode key={id} root={path} path={path} label={this.translate(id)} depth={0} />;
  }

  /** A folder the user keeps. */
  @bind
  private renderPinned(path: string) {
    return <TreeNode key={path} root={path} path={path} label={nameOf(path)} depth={0} pinned />;
  }

  /** A disk with its free space. */
  @bind
  private renderVolume({ root, label, free, total }: Volume) {
    const detail = free === undefined || total === undefined
      ? undefined
      : this.translate('freeSpace', { free: isolated(formatSize(free)), total: isolated(formatSize(total)) });
    return (
      <TreeNode key={root} root={root} path={root} label={label ? `${label} (${root})` : root} detail={detail}
        depth={0} />
    );
  }
}
