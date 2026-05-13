import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import { catalog, countCountries, countStickerSlots } from '@/lib/catalog';

export default function InicioScreen() {
  const slots = countStickerSlots(catalog);
  const selecciones = countCountries(catalog);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{catalog.albumName}</Text>
      <Text style={styles.sub}>Uso personal · seguimiento de cromos</Text>
      <View style={styles.separator} lightColor="#eee" darkColor="rgba(255,255,255,0.12)" />
      <Text style={styles.line}>Catálogo v{catalog.version} (seed.json en la raíz del proyecto).</Text>
      <Text style={styles.line}>
        {selecciones} selecciones · {slots} cromos en el álbum
      </Text>
      <View style={styles.separator} lightColor="#eee" darkColor="rgba(255,255,255,0.12)" />
      <Text style={styles.hint}>
        Fase 2: inventario por cantidad. Fase 3: faltantes y repetidas. Fase 4: texto agrupado
        por equipo.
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
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  sub: {
    marginTop: 8,
    fontSize: 15,
    opacity: 0.75,
    textAlign: 'center',
  },
  separator: {
    marginVertical: 22,
    height: 1,
    width: '100%',
  },
  line: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  hint: {
    fontSize: 14,
    opacity: 0.65,
    textAlign: 'center',
    lineHeight: 20,
  },
});
