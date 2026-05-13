import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';

export default function TextoScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Texto exportable</Text>
      <Text style={styles.body}>
        Listas de faltantes y repetidas en texto plano, agrupadas por equipo, con copiar y
        compartir (Fase 4).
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
