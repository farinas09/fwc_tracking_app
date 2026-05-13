import { ScrollView, StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import { catalog } from '@/lib/catalog';

export default function PorEquipoScreen() {
  const sorted = [...catalog.teams].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.lead}>
        Vista por grupo y selección. Aquí irá el editor de cantidades (Fase 2).
      </Text>
      {sorted.map((g) => (
        <View key={g.id} style={styles.card} lightColor="#f5f5f5" darkColor="rgba(255,255,255,0.06)">
          <Text style={styles.groupTitle}>
            {g.name} ({g.shortName})
          </Text>
          {g.teams.map((t) => (
            <Text key={t.id} style={styles.teamRow}>
              {t.shortName} — {t.name}
            </Text>
          ))}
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
    opacity: 0.8,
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
    fontSize: 14,
    marginVertical: 3,
    opacity: 0.9,
  },
});
