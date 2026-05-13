import raw from '@/seed.json';

export interface StickerRange {
  from: number;
  to: number;
  pad: number;
  globalIdPrefix: string;
}

export interface TeamEntry {
  id: string;
  name: string;
  shortName: string;
  stickers: { range: StickerRange };
}

export interface GroupEntry {
  id: string;
  name: string;
  shortName: string;
  sortOrder: number;
  teams: TeamEntry[];
}

export interface AlbumCatalog {
  version: number;
  albumId: string;
  albumName: string;
  teams: GroupEntry[];
}

export const catalog = raw as AlbumCatalog;

export function countStickerSlots(album: AlbumCatalog): number {
  let n = 0;
  for (const g of album.teams) {
    for (const t of g.teams) {
      const { from, to } = t.stickers.range;
      n += to - from + 1;
    }
  }
  return n;
}

export function countCountries(album: AlbumCatalog): number {
  let n = 0;
  for (const g of album.teams) {
    n += g.teams.length;
  }
  return n;
}
