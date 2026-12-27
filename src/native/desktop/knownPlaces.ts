import { path } from '@alef-runtime/api/path';

export type PlaceId = 'home' | 'desktop' | 'documents' | 'downloads';

export interface KnownPlace {
  id: PlaceId;
  path: string;
}

const IDS: readonly PlaceId[] = ['home', 'desktop', 'documents', 'downloads'];

/** One well-known folder with its name. */
async function lookUp(id: PlaceId): Promise<KnownPlace> {
  return { id, path: await path[id]() };
}

/** The well-known folders the system can name. */
export async function knownPlaces(): Promise<KnownPlace[]> {
  const found = await Promise.allSettled(IDS.map(lookUp));
  const places: KnownPlace[] = [];
  for (const result of found) {
    if (result.status === 'fulfilled') places.push(result.value);
  }
  return places;
}
