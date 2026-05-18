import { useMemo } from "react";
import { StyleSheet } from "react-native";

import { Text, View } from "@/components/Themed";
import { useInventory } from "@/context/InventoryContext";
import { catalog, countCountries, countStickerSlots } from "@/lib/catalog";
import { expandAlbum } from "@/lib/expandAlbum";

export default function InicioScreen() {
  const slots = countStickerSlots(catalog);
  const selecciones = countCountries(catalog);
  const { hydrated, counts } = useInventory();
  const rows = useMemo(() => expandAlbum(catalog), []);

  const conAlMenosUno = useMemo(() => {
    if (!hydrated) return 0;
    let n = 0;
    for (const r of rows) {
      if ((counts[r.globalId] ?? 0) >= 1) n += 1;
    }
    return n;
  }, [rows, counts, hydrated]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{catalog.albumName}</Text>
      <Text style={styles.sub}>Seguimiento de stickers del Mundial 2026</Text>
      <View
        style={styles.separator}
        lightColor="#eee"
        darkColor="rgba(255,255,255,0.12)"
      />
      <Text style={styles.line}>{slots} stickers en el álbum</Text>
      {!hydrated ? (
        <Text style={styles.lineMuted}>Cargando inventario…</Text>
      ) : (
        <Text style={styles.lineHighlight}>
          Colección actual: {conAlMenosUno} / {slots}
        </Text>
      )}
      <View
        style={styles.separator}
        lightColor="#eee"
        darkColor="rgba(255,255,255,0.12)"
      />
      <Text style={styles.hint}>
        Listas en «Resumen» y texto en «Texto» (copiar / compartir).
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  sub: {
    marginTop: 8,
    fontSize: 15,
    opacity: 0.75,
    textAlign: "center",
  },
  separator: {
    marginVertical: 22,
    height: 1,
    width: "100%",
  },
  line: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: "center",
  },
  lineMuted: {
    fontSize: 15,
    marginTop: 4,
    textAlign: "center",
    opacity: 0.65,
  },
  lineHighlight: {
    fontSize: 16,
    marginTop: 4,
    fontWeight: "600",
    textAlign: "center",
  },
  hint: {
    fontSize: 14,
    opacity: 0.65,
    textAlign: "center",
    lineHeight: 20,
  },
});
