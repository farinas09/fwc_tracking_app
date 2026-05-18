import { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, View as RNView } from 'react-native';

import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useInventory } from '@/context/InventoryContext';
import { catalog, countStickerSlots } from '@/lib/catalog';
import { expandAlbum } from '@/lib/expandAlbum';
import {
  buildInventoryListSections,
  type InventoryListMode,
  type InventoryTeamRow,
} from '@/lib/inventoryLists';

type SectionShape = { title: string; groupId: string; data: InventoryTeamRow[] };

export default function ResumenScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const activeTabLabelColor = colorScheme === 'dark' ? '#111' : '#fff';
  const totalSlots = countStickerSlots(catalog);
  const { hydrated, counts } = useInventory();
  const rows = useMemo(() => expandAlbum(catalog), []);
  const [mode, setMode] = useState<InventoryListMode>('faltantes');

  const { conAlMenosUno, faltantes, excesoRepetidas } = useMemo(() => {
    if (!hydrated) {
      return { conAlMenosUno: 0, faltantes: totalSlots, excesoRepetidas: 0 };
    }
    let con = 0;
    let fal = 0;
    let exc = 0;
    for (const r of rows) {
      const q = counts[r.globalId] ?? 0;
      if (q >= 1) con += 1;
      else fal += 1;
      if (q > 1) exc += q - 1;
    }
    return { conAlMenosUno: con, faltantes: fal, excesoRepetidas: exc };
  }, [rows, counts, hydrated, totalSlots]);

  const sections: SectionShape[] = useMemo(() => {
    if (!hydrated) return [];
    return buildInventoryListSections(rows, counts, mode).map((s) => ({
      title: s.groupName,
      groupId: s.groupId,
      data: s.data,
    }));
  }, [rows, counts, mode, hydrated]);

  const emptyMessage =
    mode === 'faltantes'
      ? 'No tienes faltantes: todas las posiciones tienen al menos 1 cromo.'
      : 'No tienes repetidas: ninguna posición supera cantidad 1.';

  return (
    <View style={styles.root}>
      <View style={styles.statsBlock} lightColor="#f5f5f5" darkColor="rgba(255,255,255,0.06)">
        <Text style={styles.title}>Resumen</Text>
        {!hydrated ? (
          <Text style={styles.body}>Cargando inventario…</Text>
        ) : (
          <>
            <Text style={styles.stat}>
              Con al menos 1: {conAlMenosUno} / {totalSlots}
            </Text>
            <Text style={styles.stat}>Faltantes (posiciones en 0): {faltantes}</Text>
            <Text style={styles.stat}>Unidades repetidas (total): {excesoRepetidas}</Text>
          </>
        )}
      </View>

      <RNView style={styles.tabs}>
        <Pressable
          onPress={() => setMode('faltantes')}
          style={[
            styles.tab,
            mode === 'faltantes' && { backgroundColor: theme.tint },
            mode !== 'faltantes' && {
              borderWidth: 1,
              borderColor: theme.tabIconDefault,
            },
          ]}>
          <Text
            style={[
              styles.tabLabel,
              mode === 'faltantes' && { color: activeTabLabelColor },
              mode !== 'faltantes' && { color: theme.text },
            ]}>
            Faltantes
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('repetidas')}
          style={[
            styles.tab,
            mode === 'repetidas' && { backgroundColor: theme.tint },
            mode !== 'repetidas' && {
              borderWidth: 1,
              borderColor: theme.tabIconDefault,
            },
          ]}>
          <Text
            style={[
              styles.tabLabel,
              mode === 'repetidas' && { color: activeTabLabelColor },
              mode !== 'repetidas' && { color: theme.text },
            ]}>
            Repetidas
          </Text>
        </Pressable>
      </RNView>

      {!hydrated ? null : (
        <SectionList
          key={mode}
          sections={sections}
          keyExtractor={(item) => `${item.id}`}
          stickySectionHeadersEnabled
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader} lightColor="#e8e8e8" darkColor="rgba(255,255,255,0.1)">
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={styles.teamBlock} lightColor="#fff" darkColor="rgba(0,0,0,0.2)">
              <Text style={styles.teamHeading}>{item.heading}</Text>
              <Text style={styles.teamDetail}>{item.detail}</Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>{emptyMessage}</Text>
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  statsBlock: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  stat: {
    fontSize: 15,
    marginBottom: 4,
    textAlign: 'center',
    opacity: 0.95,
  },
  body: {
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.85,
  },
  tabs: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  sectionHeader: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  teamBlock: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128,128,128,0.35)',
  },
  teamHeading: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  teamDetail: {
    fontSize: 15,
    lineHeight: 22,
    opacity: 0.88,
  },
  listContent: {
    paddingBottom: 32,
  },
  empty: {
    padding: 24,
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.75,
  },
});
