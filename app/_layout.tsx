import { Stack, useRouter, useSegments } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getDatabase } from '@/src/db/database'
import { Colors } from '@/src/constants/colors'

export { ErrorBoundary } from 'expo-router'

SplashScreen.preventAutoHideAsync()

const ONBOARDING_KEY = 'onboarding_complete'

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false)
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null)
  const router = useRouter()
  const segments = useSegments()

  useEffect(() => {
    async function init() {
      try {
        await getDatabase()
        const complete = await AsyncStorage.getItem(ONBOARDING_KEY)
        setOnboardingComplete(complete === 'true')
        setDbReady(true)
      } catch (e) {
        console.error('Init failed:', e)
      } finally {
        SplashScreen.hideAsync()
      }
    }
    init()
  }, [])

  useEffect(() => {
    if (!dbReady) return

    async function guard() {
      const complete = await AsyncStorage.getItem(ONBOARDING_KEY)
      const isComplete = complete === 'true'
      setOnboardingComplete(isComplete)

      const inOnboarding = segments[0] === 'onboarding'

      if (!isComplete && !inOnboarding) {
        router.replace('/onboarding' as any)
      } else if (isComplete && inOnboarding) {
        router.replace('/(tabs)' as any)
      }
    }
    guard()
  }, [dbReady, segments])

  if (!dbReady || onboardingComplete === null) return null

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="paywall"
        options={{ title: '', presentation: 'modal', headerShown: false }}
      />
    </Stack>
  )
}
