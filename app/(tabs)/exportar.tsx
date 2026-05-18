import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View as RNView,
} from 'react-native';

import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useInventory } from '@/context/InventoryContext';
import { catalog } from '@/lib/catalog';
import { expandAlbum } from '@/lib/expandAlbum';
import { buildInventoryExportText } from '@/lib/exportText';
import type { InventoryListMode } from '@/lib/inventoryLists';

export default function TextoScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const activeTabLabelColor = colorScheme === 'dark' ? '#111' : '#fff';
  const { hydrated, counts } = useInventory();
  const rows = useMemo(() => expandAlbum(catalog), []);
  const [mode, setMode] = useState<InventoryListMode>('faltantes');

  const text = useMemo(() => {
    if (!hydrated) return '';
    return buildInventoryExportText(catalog.albumName, rows, counts, mode);
  }, [hydrated, rows, counts, mode]);

  const modeLabel = mode === 'faltantes' ? 'Faltantes' : 'Repetidas';

  async function onCopy() {
    try {
      await Clipboard.setStringAsync(text);
      Alert.alert('Listo', 'Texto copiado al portapapeles.');
    } catch {
      Alert.alert('Error', 'No se pudo copiar el texto.');
    }
  }

  async function onShare() {
    try {
      await Share.share({
        message: text,
        title: `${catalog.albumName} — ${modeLabel}`,
      });
    } catch {
      Alert.alert('Error', 'No se pudo abrir el menú de compartir.');
    }
  }

  return (
    <View style={styles.root}>
      <Text style={styles.subtitle}>
        Mismo agrupado que en Resumen: por grupo del álbum y selección.
      </Text>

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

      <RNView style={styles.actions}>
        <Pressable
          onPress={onCopy}
          disabled={!hydrated}
          style={({ pressed }) => [
            styles.actionBtn,
            { borderColor: theme.tint, opacity: !hydrated ? 0.45 : pressed ? 0.75 : 1 },
          ]}>
          <Text style={[styles.actionBtnText, { color: theme.tint }]}>Copiar</Text>
        </Pressable>
        <Pressable
          onPress={onShare}
          disabled={!hydrated}
          style={({ pressed }) => [
            styles.actionBtn,
            styles.actionBtnPrimary,
            { backgroundColor: theme.tint, opacity: !hydrated ? 0.45 : pressed ? 0.85 : 1 },
          ]}>
          <Text style={[styles.actionBtnText, { color: activeTabLabelColor }]}>Compartir</Text>
        </Pressable>
      </RNView>

      {!hydrated ? (
        <Text style={styles.loading}>Cargando inventario…</Text>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.mono} selectable>
            {text}
          </Text>
        </ScrollView>
      )}

      {Platform.OS === 'web' ? (
        <Text style={styles.webHint}>En web, «Compartir» depende del navegador; «Copiar» suele ser lo más fiable.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: 12,
  },
  subtitle: {
    fontSize: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    opacity: 0.8,
    textAlign: 'center',
  },
  tabs: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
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
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  actionBtnPrimary: {
    borderWidth: 0,
  },
  actionBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  loading: {
    padding: 24,
    textAlign: 'center',
    fontSize: 15,
    opacity: 0.75,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  mono: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 13,
    lineHeight: 20,
  },
  webHint: {
    fontSize: 12,
    opacity: 0.65,
    paddingHorizontal: 16,
    paddingBottom: 12,
    textAlign: 'center',
  },
});
