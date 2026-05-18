import type { StickerRow } from "@/lib/expandAlbum";
import {
  buildInventoryListSections,
  type InventoryListMode,
} from "@/lib/inventoryLists";

type CountMap = Record<string, number>;

export function buildInventoryExportText(
  albumName: string,
  rows: StickerRow[],
  counts: CountMap,
  mode: InventoryListMode,
): string {
  const sections = buildInventoryListSections(rows, counts, mode);
  const title = mode === "faltantes" ? "FALTANTES" : "REPETIDAS";
  const lines: string[] = [`=== ${title} ===`];

  if (sections.length === 0) {
    lines.push(
      mode === "faltantes"
        ? "(No hay faltantes: todas las posiciones tienen al menos 1 cromo.)"
        : "(No hay repetidas: ninguna cantidad supera 1.)",
    );
    return lines.join("\n");
  }

  for (const sec of sections) {
    for (const row of sec.data) {
      lines.push(`  ${row.heading}`);
      lines.push(`  ${row.detail}`);
      lines.push("");
    }
  }

  return lines.join("\n").trimEnd();
}
