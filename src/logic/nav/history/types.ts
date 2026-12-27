export interface Place {
  path: string;
  /** The entry to select when the folder is shown. */
  focus: string | null;
}

export interface History {
  back: readonly Place[];
  current: Place;
  forward: readonly Place[];
}
