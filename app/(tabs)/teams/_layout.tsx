import { Stack } from 'expo-router';

export default function TeamsStackLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Por equipo', headerShown: true }} />
      <Stack.Screen
        name="[teamId]"
        options={{
          title: 'Selección',
          headerShown: true,
          headerBackTitle: 'Volver',
        }}
      />
    </Stack>
  );
}
