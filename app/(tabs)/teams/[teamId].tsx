import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useLayoutEffect, useMemo } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  TouchableOpacity,
  View as RNView,
} from 'react-native';

import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useInventory } from '@/context/InventoryContext';
import { catalog } from '@/lib/catalog';
import { getStickersForTeam } from '@/lib/expandAlbum';

const GRID_COLS = 5;
const GRID_GAP = 8;
const SCROLL_H_PAD = 16;

function gridCellSize(): number {
  const w = Dimensions.get('window').width - SCROLL_H_PAD * 2;
  return Math.max(48, Math.floor((w - GRID_GAP * (GRID_COLS - 1)) / GRID_COLS));
}

export default function TeamDetailScreen() {
  const router = useRouter();
  const { teamId: teamIdParam } = useLocalSearchParams<{ teamId: string }>();
  const teamId = Array.isArray(teamIdParam) ? teamIdParam[0] : teamIdParam;
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const { getQuantity, setQuantity, bumpQuantity } = useInventory();

  const rows = useMemo(() => (teamId ? getStickersForTeam(catalog, teamId) : []), [teamId]);
  const cell = useMemo(() => gridCellSize(), []);

  useLayoutEffect(() => {
    const title = rows.length > 0 ? rows[0].teamName : teamId ? 'No encontrado' : 'Selección';
    navigation.setOptions({ title });
  }, [navigation, rows, teamId]);

  if (!teamId || rows.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Selección no encontrada.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
          <Text style={styles.backLinkText}>Volver a la lista</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      nestedScrollEnabled>
      <View style={styles.legend} lightColor="#eef6fc" darkColor="rgba(47,149,220,0.12)">
        <Text style={styles.legendTitle}>Marcar cromos</Text>
        <RNText style={styles.legendPlain}>
          Toca un número en la cuadrícula: sin color = no lo tienes (0); resaltado = tienes al
          menos uno. Toca otra vez para quitar.
        </RNText>
        <RNText style={styles.legendPlain}>
          Usa <RNText style={styles.legendBold}>No</RNText> / <RNText style={styles.legendBold}>Sí</RNText> y{' '}
          <RNText style={styles.legendBold}>−</RNText> / <RNText style={styles.legendBold}>+</RNText> abajo para
          cantidades y repetidas.
        </RNText>
      </View>

      <Text style={styles.sectionLabel}>Cuadrícula (toca el número)</Text>
      <RNView style={styles.grid}>
        {rows.map((row) => {
          const qty = getQuantity(row.globalId);
          const has = qty >= 1;
          const fill = has
            ? colorScheme === 'dark'
              ? 'rgba(255,255,255,0.14)'
              : 'rgba(47,149,220,0.22)'
            : 'transparent';

          return (
            <TouchableOpacity
              key={row.globalId}
              activeOpacity={0.65}
              accessibilityRole="button"
              accessibilityLabel={`Cromo ${row.displayNo}, cantidad ${qty}`}
              accessibilityHint="Toca para alternar entre no tengo y tengo al menos uno"
              hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
              onPress={() => setQuantity(row.globalId, has ? 0 : 1)}
              style={[
                styles.cell,
                { width: cell, height: cell },
                has ? styles.cellHave : styles.cellEmpty,
                has && { borderColor: theme.tint, backgroundColor: fill },
              ]}>
              <RNText
                pointerEvents="none"
                style={[styles.cellNo, { color: has ? theme.tint : theme.text }]}>
                {row.displayNo}
              </RNText>
              {qty > 1 ? (
                <RNView pointerEvents="none" style={[styles.badge, { backgroundColor: theme.tint }]}>
                  <RNText style={[styles.badgeText, colorScheme === 'dark' && { color: '#111' }]}>
                    {qty}
                  </RNText>
                </RNView>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </RNView>

      <Text style={styles.sectionLabel}>Cantidad exacta</Text>
      {rows.map((row) => {
        const qty = getQuantity(row.globalId);
        return (
          <View
            key={`list-${row.globalId}`}
            style={styles.row}
            lightColor="#f5f5f5"
            darkColor="rgba(255,255,255,0.07)">
            <RNText style={[styles.stickerLabel, { color: theme.text }]} pointerEvents="none">
              {row.teamShortName} {row.displayNo}
            </RNText>
            <RNView style={styles.rowRight}>
              <RNView style={styles.chips}>
                <Pressable
                  onPress={() => setQuantity(row.globalId, 0)}
                  hitSlop={6}
                  style={({ pressed }) => {
                    const fill =
                      qty === 0
                        ? colorScheme === 'dark'
                          ? 'rgba(255,255,255,0.12)'
                          : 'rgba(47,149,220,0.22)'
                        : undefined;
                    return [
                      styles.chip,
                      qty === 0 && styles.chipActive,
                      qty === 0 && { borderColor: theme.tint, backgroundColor: fill },
                      pressed && styles.chipPressed,
                    ];
                  }}>
                  <RNText style={[styles.chipTxt, { color: theme.text }, qty === 0 && { fontWeight: '700' }]}>
                    No
                  </RNText>
                </Pressable>
                <Pressable
                  onPress={() => {
                    if (qty < 1) setQuantity(row.globalId, 1);
                  }}
                  hitSlop={6}
                  style={({ pressed }) => {
                    const fill =
                      qty >= 1
                        ? colorScheme === 'dark'
                          ? 'rgba(255,255,255,0.12)'
                          : 'rgba(47,149,220,0.22)'
                        : undefined;
                    return [
                      styles.chip,
                      qty >= 1 && styles.chipActive,
                      qty >= 1 && { borderColor: theme.tint, backgroundColor: fill },
                      pressed && styles.chipPressed,
                    ];
                  }}>
                  <RNText style={[styles.chipTxt, { color: theme.text }, qty >= 1 && { fontWeight: '700' }]}>
                    Sí
                  </RNText>
                </Pressable>
              </RNView>
              <RNView style={styles.controls}>
                <Pressable
                  onPress={() => bumpQuantity(row.globalId, -1)}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.btn,
                    { borderColor: theme.text, opacity: pressed ? 0.6 : 1 },
                  ]}>
                  <RNText style={[styles.btnText, { color: theme.text }]}>−</RNText>
                </Pressable>
                <RNText style={[styles.qty, { color: theme.text }]}>{qty}</RNText>
                <Pressable
                  onPress={() => bumpQuantity(row.globalId, 1)}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.btn,
                    { borderColor: theme.text, opacity: pressed ? 0.6 : 1 },
                  ]}>
                  <RNText style={[styles.btnText, { color: theme.text }]}>+</RNText>
                </Pressable>
              </RNView>
            </RNView>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  scroll: {
    paddingHorizontal: SCROLL_H_PAD,
    paddingBottom: 40,
    paddingTop: 8,
  },
  muted: {
    fontSize: 15,
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 16,
  },
  backLink: {
    padding: 12,
  },
  backLinkText: {
    fontSize: 16,
    fontWeight: '600',
  },
  legend: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  legendPlain: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.92,
    marginBottom: 8,
  },
  legendBold: {
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 4,
    opacity: 0.9,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
    marginBottom: 20,
  },
  cell: {
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellEmpty: {
    borderColor: 'rgba(128,128,128,0.5)',
  },
  cellHave: {
    borderWidth: 2,
  },
  cellNo: {
    fontSize: 16,
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 8,
    gap: 8,
  },
  stickerLabel: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
    flex: 1,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    gap: 6,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.45)',
  },
  chipActive: {
    borderWidth: 2,
  },
  chipPressed: {
    opacity: 0.75,
  },
  chipTxt: {
    fontSize: 14,
    fontWeight: '500',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 22,
    fontWeight: '600',
  },
  qty: {
    fontSize: 17,
    fontWeight: '700',
    minWidth: 28,
    textAlign: 'center',
  },
});
