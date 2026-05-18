import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import { useInventory } from '@/context/InventoryContext';
import { catalog } from '@/lib/catalog';
import { expandAlbum } from '@/lib/expandAlbum';

export default function PorEquipoListScreen() {
  const router = useRouter();
  const sorted = useMemo(
    () => [...catalog.teams].sort((a, b) => a.sortOrder - b.sortOrder),
    [],
  );
  const rows = useMemo(() => expandAlbum(catalog), []);
  const { counts } = useInventory();

  const progressByTeam = useMemo(() => {
    const map = new Map<string, { owned: number; total: number }>();
    for (const g of sorted) {
      for (const t of g.teams) {
        let total = 0;
        let owned = 0;
        for (const r of rows) {
          if (r.teamId !== t.id) continue;
          total += 1;
          if ((counts[r.globalId] ?? 0) >= 1) owned += 1;
        }
        map.set(t.id, { owned, total });
      }
    }
    return map;
  }, [sorted, rows, counts]);

  function openTeam(id: string) {
    router.push(`/teams/${id}`);
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.lead}>
        Toca un país o FWC. En la siguiente pantalla marca cada cromo en la cuadrícula o con No / Sí
        / − / +.
      </Text>
      {sorted.map((g) => (
        <View key={g.id} style={styles.card} lightColor="#f5f5f5" darkColor="rgba(255,255,255,0.06)">
          <Text style={styles.groupTitle}>
            {g.name} ({g.shortName})
          </Text>
          {g.teams.map((t) => {
            const p = progressByTeam.get(t.id);
            const progText = p ? `${p.owned}/${p.total}` : '0/0';
            return (
              <Pressable
                key={t.id}
                onPress={() => openTeam(t.id)}
                style={({ pressed }) => [styles.teamRow, pressed && styles.teamRowPressed]}
                accessibilityRole="button"
                accessibilityLabel={`${t.name}, progreso ${progText}`}>
                <Text style={styles.teamText}>
                  {t.shortName} — {t.name}
                </Text>
                <Text style={styles.progress}>{progText}</Text>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    paddingBottom: 32,
  },
  lead: {
    fontSize: 15,
    marginBottom: 16,
    opacity: 0.85,
  },
  card: {
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  groupTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 8,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  teamRowPressed: {
    opacity: 0.65,
  },
  teamText: {
    fontSize: 15,
    flex: 1,
    opacity: 0.95,
    marginRight: 8,
  },
  progress: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.75,
    marginRight: 4,
    minWidth: 44,
    textAlign: 'right',
  },
  chevron: {
    fontSize: 22,
    opacity: 0.45,
  },
});
