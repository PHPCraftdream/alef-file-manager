import { Carburetor, bind } from '@react-carburetor/core';
import type { Volume } from '@alef-runtime/api/types';
import { knownPlaces, type KnownPlace } from '#src/native/desktop/knownPlaces.ts';
import { listProjects, type ProjectFile } from '#src/native/prefs/projects/list.ts';
import { listVolumes } from '#src/native/fs/listVolumes.ts';
import { watchVolumes } from '#src/native/fs/watchVolumes.ts';

export interface PlacesState {
  places: KnownPlace[];
  volumes: Volume[];
  projects: ProjectFile[];
}

/** Takes the well-known folders. */
function name(draft: PlacesState, places: KnownPlace[]): void {
  draft.places = places;
}

/** Takes the disks. */
function mount(draft: PlacesState, volumes: Volume[]): void {
  draft.volumes = volumes;
}

/** Takes the saved projects. */
function shelve(draft: PlacesState, projects: ProjectFile[]): void {
  draft.projects = projects;
}

/** Whether the folder is the home one. */
function isHome({ id }: KnownPlace): boolean {
  return id === 'home';
}

/** A failure that leaves the list as it was: without the right to read there are no disks to show. */
function keep(): void {}

/** The well-known folders and the disks. */
export class PlacesStore extends Carburetor<PlacesState, { unmounted: string }> {
  #generation = 0;
  #started = false;

  /** Starts empty. */
  constructor() {
    super({ places: [], volumes: [], projects: [] });
  }

  /** Asks the system once and follows the disks. */
  start(): void {
    if (this.#started) return;
    this.#started = true;
    void knownPlaces().then(this.named);
    this.refresh();
    void watchVolumes(this.signal, this.changed).catch(keep);
  }

  /** The home folder, when the system named it. */
  home(): string | undefined {
    return this.data.places.find(isHome)?.path;
  }

  /** Asks for the disks again. */
  @bind
  refresh(): void {
    const mine = ++this.#generation;
    this.listProjects();
    void listVolumes(this.signal).then(this.mounted.bind(this, mine)).catch(keep);
  }

  /** Asks for the saved projects again. */
  @bind
  listProjects(): void {
    void listProjects().then(this.shelved).catch(keep);
  }

  /** The answer about the projects. */
  @bind
  private shelved(projects: ProjectFile[]): void {
    this.update(shelve, projects);
  }

  /** The answer about the folders. */
  @bind
  private named(places: KnownPlace[]): void {
    this.update(name, places);
  }

  /** An answer about the disks; a late one is dropped. */
  private mounted(generation: number, volumes: Volume[]): void {
    if (generation === this.#generation) this.update(mount, volumes);
  }

  /** A disk came or went. */
  @bind
  private changed(type: string, root: string): void {
    this.refresh();
    if (type === 'unmount') this.emit('unmounted', root);
  }
}
