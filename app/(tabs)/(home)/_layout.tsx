import { Stack } from 'expo-router'
import { Colors } from '@/src/constants/colors'

export default function HomeStack() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="pet-new" options={{ title: 'Add Pet' }} />
      <Stack.Screen name="pet/[id]" options={{ title: 'Pet Details' }} />
      <Stack.Screen name="med-new" options={{ title: 'Add Medication' }} />
      <Stack.Screen name="vet-new" options={{ title: 'Add Vet Visit' }} />
    </Stack>
  )
}
