import type { AlbumCatalog } from '@/lib/catalog';

export interface StickerRow {
  globalId: string;
  displayNo: string;
  teamId: string;
  teamName: string;
  teamShortName: string;
  groupId: string;
  groupName: string;
}

function padNum(value: number, pad: number): string {
  return String(Math.trunc(value)).padStart(pad, '0');
}

export function expandAlbum(album: AlbumCatalog): StickerRow[] {
  const rows: StickerRow[] = [];
  const groups = [...album.teams].sort((a, b) => a.sortOrder - b.sortOrder);

  for (const g of groups) {
    for (const t of g.teams) {
      const { from, to, pad, globalIdPrefix } = t.stickers.range;
      for (let i = from; i <= to; i++) {
        const displayNo = padNum(i, pad);
        rows.push({
          globalId: `${globalIdPrefix}${displayNo}`,
          displayNo,
          teamId: t.id,
          teamName: t.name,
          teamShortName: t.shortName,
          groupId: g.id,
          groupName: g.name,
        });
      }
    }
  }
  return rows;
}

export function getStickersForTeam(album: AlbumCatalog, teamId: string): StickerRow[] {
  return expandAlbum(album).filter((r) => r.teamId === teamId);
}
