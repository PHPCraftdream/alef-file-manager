export type IconTarget = { extension: string } | { kind: 'folder' | 'file' | 'drive' };

export interface IconLoaderOptions {
  fetch: (key: string) => Promise<string>;
  isBusy: (error: unknown) => boolean;
  delay: (run: () => void, millis: number) => void;
  concurrency?: number;
}
