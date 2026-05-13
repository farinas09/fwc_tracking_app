import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';

export default function ResumenScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Resumen</Text>
      <Text style={styles.body}>
        Aquí verás el progreso del álbum, total de faltantes y repetidas cuando tengamos el
        inventario guardado (Fase 2–3).
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    opacity: 0.85,
  },
});
