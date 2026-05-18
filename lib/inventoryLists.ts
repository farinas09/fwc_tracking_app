import type { StickerRow } from '@/lib/expandAlbum';

export type InventoryListMode = 'faltantes' | 'repetidas';

export interface InventoryTeamRow {
  id: string;
  heading: string;
  detail: string;
}

export interface InventoryGroupSection {
  groupId: string;
  groupName: string;
  sortOrder: number;
  data: InventoryTeamRow[];
}

type CountMap = Record<string, number>;

interface TeamAgg {
  teamId: string;
  teamName: string;
  teamShortName: string;
  missing: string[];
  duplicateExcess: Map<string, number>;
}

function sortDisplayNos(nums: string[]): string[] {
  return [...nums].sort((a, b) => {
    const na = Number.parseInt(a, 10);
    const nb = Number.parseInt(b, 10);
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
    return a.localeCompare(b);
  });
}

function aggregateByGroup(rows: StickerRow[], counts: CountMap): Map<string, Map<string, TeamAgg>> {
  const groups = new Map<string, Map<string, TeamAgg>>();

  for (const r of rows) {
    const q = counts[r.globalId] ?? 0;
    let teams = groups.get(r.groupId);
    if (!teams) {
      teams = new Map();
      groups.set(r.groupId, teams);
    }
    let agg = teams.get(r.teamId);
    if (!agg) {
      agg = {
        teamId: r.teamId,
        teamName: r.teamName,
        teamShortName: r.teamShortName,
        missing: [],
        duplicateExcess: new Map(),
      };
      teams.set(r.teamId, agg);
    }
    if (q === 0) {
      agg.missing.push(r.displayNo);
    }
    if (q > 1) {
      agg.duplicateExcess.set(r.displayNo, q - 1);
    }
  }

  return groups;
}

function groupSortOrder(rows: StickerRow[], groupId: string): number {
  const first = rows.find((r) => r.groupId === groupId);
  if (!first) return 999;
  const idx = rows.indexOf(first);
  return idx >= 0 ? idx : 999;
}

export function buildInventoryListSections(
  rows: StickerRow[],
  counts: CountMap,
  mode: InventoryListMode,
): InventoryGroupSection[] {
  const grouped = aggregateByGroup(rows, counts);
  const sections: InventoryGroupSection[] = [];

  for (const [groupId, teams] of grouped) {
    const data: InventoryTeamRow[] = [];
    const teamList = [...teams.values()].sort((a, b) =>
      a.teamShortName.localeCompare(b.teamShortName),
    );

    for (const t of teamList) {
      if (mode === 'faltantes') {
        if (t.missing.length === 0) continue;
        const sorted = sortDisplayNos(t.missing);
        data.push({
          id: t.teamId,
          heading: `${t.teamShortName} · ${t.teamName}`,
          detail: sorted.join(', '),
        });
      } else {
        if (t.duplicateExcess.size === 0) continue;
        const parts = sortDisplayNos([...t.duplicateExcess.keys()]).map((no) => {
          const ex = t.duplicateExcess.get(no) ?? 0;
          return `${no} ×${ex}`;
        });
        data.push({
          id: t.teamId,
          heading: `${t.teamShortName} · ${t.teamName}`,
          detail: parts.join(', '),
        });
      }
    }

    if (data.length === 0) continue;

    const groupName = rows.find((r) => r.groupId === groupId)?.groupName ?? groupId;
    sections.push({
      groupId,
      groupName,
      sortOrder: groupSortOrder(rows, groupId),
      data,
    });
  }

  sections.sort((a, b) => a.sortOrder - b.sortOrder);
  return sections;
}
