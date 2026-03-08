import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native'
import { router } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Colors, Shadows } from '@/src/constants/colors'
import { SPECIES_OPTIONS } from '@/src/constants/config'
import { petRepo } from '@/src/db/repositories/petRepo'
import { healthCheckRepo } from '@/src/db/repositories/healthCheckRepo'
import type { Species, ScaleRating } from '@/src/types'

const ONBOARDING_KEY = 'onboarding_complete'

export default function OnboardingScreen() {
  const [step, setStep] = useState(1)
  const [petName, setPetName] = useState('')
  const [species, setSpecies] = useState<Species>('dog')
  const [appetite, setAppetite] = useState<ScaleRating | null>(null)
  const [activity, setActivity] = useState<ScaleRating | null>(null)
  const [elimination, setElimination] = useState<ScaleRating | null>(null)
  const [saving, setSaving] = useState(false)

  const totalSteps = 5

  const handleNext = () => {
    if (step === 2 && !petName.trim()) {
      Alert.alert('Required', 'Please enter your pet\'s name')
      return
    }
    if (step === 3 && (!appetite || !activity || !elimination)) {
      Alert.alert('Required', 'Please complete all three health checks')
      return
    }
    setStep(step + 1)
  }

  const handleComplete = async () => {
    setSaving(true)
    try {
      // Create pet
      const pet = await petRepo.create({
        name: petName.trim(),
        species,
        weight_unit: 'kg',
      })

      // Create first health check
      const today = new Date().toISOString().split('T')[0]
      await healthCheckRepo.create({
        pet_id: pet.id,
        check_date: today,
        appetite: appetite!,
        activity: activity!,
        elimination: elimination!,
      })

      // Mark onboarding complete
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true')

      // Navigate to paywall or tabs
      router.replace('/paywall')
    } catch (e) {
      console.error('Onboarding save error:', e)
      Alert.alert('Error', 'Failed to save your data. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const skipToTabs = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true')
    router.replace('/(tabs)' as any)
  }

  return (
    <View style={styles.container}>
      {/* Progress indicator */}
      <View style={styles.progressBar}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              i + 1 <= step && styles.progressDotActive,
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Screen 1: Welcome */}
        {step === 1 && (
          <View style={styles.screen}>
            <Text style={styles.emoji}>🐾</Text>
            <Text style={styles.title}>Your senior pet deserves the best care</Text>
            <Text style={styles.subtitle}>
              Track health, medications, and vet visits — in 30 seconds a day
            </Text>
            <Pressable style={styles.primaryButton} onPress={handleNext}>
              <Text style={styles.primaryButtonText}>Get Started</Text>
            </Pressable>
          </View>
        )}

        {/* Screen 2: Pet Setup */}
        {step === 2 && (
          <View style={styles.screen}>
            <Text style={styles.emoji}>🐕🐈</Text>
            <Text style={styles.title}>Tell us about your pet</Text>
            <View style={styles.form}>
              <Text style={styles.label}>Name *</Text>
              <TextInput
                style={styles.input}
                value={petName}
                onChangeText={setPetName}
                placeholder="e.g. Buddy"
                placeholderTextColor={Colors.textMuted}
                autoFocus
              />

              <Text style={[styles.label, { marginTop: 20 }]}>Species</Text>
              <View style={styles.chipRow}>
                {SPECIES_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.value}
                    style={[styles.chip, species === opt.value && styles.chipActive]}
                    onPress={() => setSpecies(opt.value)}
                  >
                    <Text style={[styles.chipText, species === opt.value && styles.chipTextActive]}>
                      {opt.label === 'Dog' ? '🐕' : opt.label === 'Cat' ? '🐈' : '🐾'}{' '}
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Pressable style={styles.primaryButton} onPress={handleNext}>
              <Text style={styles.primaryButtonText}>Next</Text>
            </Pressable>
          </View>
        )}

        {/* Screen 3: First Health Check */}
        {step === 3 && (
          <View style={styles.screen}>
            <Text style={styles.emoji}>📋</Text>
            <Text style={styles.title}>How is {petName} doing today?</Text>
            <Text style={styles.subtitle}>A quick check-in for your family member — just 10 seconds</Text>

            <View style={styles.healthForm}>
              <HealthCheckItem
                label="Appetite"
                value={appetite}
                onChange={setAppetite}
              />
              <HealthCheckItem
                label="Activity"
                value={activity}
                onChange={setActivity}
              />
              <HealthCheckItem
                label="Elimination"
                value={elimination}
                onChange={setElimination}
              />
            </View>

            <Pressable style={styles.primaryButton} onPress={handleNext}>
              <Text style={styles.primaryButtonText}>Next</Text>
            </Pressable>
          </View>
        )}

        {/* Screen 4: Result + Value Preview */}
        {step === 4 && (
          <View style={styles.screen}>
            <Text style={styles.emoji}>✅</Text>
            <Text style={styles.title}>Done! Here's what PawSenior tracks for {petName}</Text>

            <View style={styles.resultCard}>
              <ResultItem label="Appetite" value={appetite!} />
              <ResultItem label="Activity" value={activity!} />
              <ResultItem label="Elimination" value={elimination!} />
            </View>

            <Text style={styles.previewTitle}>Premium features you'll unlock:</Text>
            <View style={styles.featureList}>
              <FeatureCard emoji="📊" text="Weight trends over time" />
              <FeatureCard emoji="💊" text="Medication reminders" />
              <FeatureCard emoji="🏥" text="Vet visit history" />
              <FeatureCard emoji="📄" text="CSV export for your vet" />
            </View>

            <Pressable style={styles.primaryButton} onPress={handleNext}>
              <Text style={styles.primaryButtonText}>Continue</Text>
            </Pressable>
          </View>
        )}

        {/* Screen 5: Paywall Transition */}
        {step === 5 && (
          <View style={styles.screen}>
            <Text style={styles.emoji}>🎉</Text>
            <Text style={styles.title}>Start your free 21-day trial</Text>
            <Text style={styles.subtitle}>
              Full access to all features. Cancel anytime.
            </Text>

            <View style={styles.benefitList}>
              <BenefitRow text="Track unlimited pets" />
              <BenefitRow text="Never miss a medication" />
              <BenefitRow text="Export data for your vet" />
              <BenefitRow text="Charts & trends" />
            </View>

            <Pressable
              style={[styles.primaryButton, saving && styles.primaryButtonDisabled]}
              onPress={handleComplete}
              disabled={saving}
            >
              <Text style={styles.primaryButtonText}>
                {saving ? 'Saving...' : 'Start Free Trial'}
              </Text>
            </Pressable>

            <Pressable style={styles.secondaryButton} onPress={skipToTabs}>
              <Text style={styles.secondaryButtonText}>Maybe later</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

// === Helper Components ===

const SCALE_EMOJIS = ['😟', '😕', '😐', '🙂', '😊'] as const
const SCALE_LABELS = ['Poor', 'Below Avg', 'Normal', 'Good', 'Excellent'] as const

function HealthCheckItem({
  label,
  value,
  onChange,
}: {
  label: string
  value: ScaleRating | null
  onChange: (v: ScaleRating) => void
}) {
  const scaleColors = [Colors.scale1, Colors.scale2, Colors.scale3, Colors.scale4, Colors.scale5]
  return (
    <View style={styles.healthItem}>
      <Text style={styles.healthLabel}>{label}</Text>
      <View style={styles.scaleRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            style={[
              styles.scaleCircle,
              value === n && { backgroundColor: scaleColors[n - 1], borderColor: scaleColors[n - 1] },
            ]}
            onPress={() => onChange(n as ScaleRating)}
          >
            <Text style={styles.scaleEmoji}>{SCALE_EMOJIS[n - 1]}</Text>
          </Pressable>
        ))}
      </View>
      {value && (
        <Text style={[styles.scaleSelectedLabel, { color: scaleColors[value - 1] }]}>
          {SCALE_LABELS[value - 1]}
        </Text>
      )}
    </View>
  )
}

function ResultItem({ label, value }: { label: string; value: ScaleRating }) {
  const labels = ['Poor', 'Below Average', 'Average', 'Good', 'Excellent']
  const scaleColors = [Colors.scale1, Colors.scale2, Colors.scale3, Colors.scale4, Colors.scale5]
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultLabel}>{label}</Text>
      <View style={styles.resultValueBox}>
        <View style={[styles.resultDot, { backgroundColor: scaleColors[value - 1] }]} />
        <Text style={styles.resultValue}>{value}/5 {labels[value - 1]}</Text>
      </View>
    </View>
  )
}

function FeatureCard({ emoji, text }: { emoji: string; text: string }) {
  return (
    <View style={styles.featureCard}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  )
}

function BenefitRow({ text }: { text: string }) {
  return (
    <View style={styles.benefitRow}>
      <Text style={styles.benefitCheck}>✓</Text>
      <Text style={styles.benefitText}>{text}</Text>
    </View>
  )
}

// === Styles ===

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  progressBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  progressDotActive: {
    backgroundColor: Colors.primary,
  },
  content: {
    flexGrow: 1,
    padding: 24,
  },
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 48,
    minWidth: 200,
    alignItems: 'center',
    ...Shadows.medium,
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    marginTop: 16,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: Colors.textMuted,
    fontSize: 15,
  },
  form: {
    width: '100%',
    marginBottom: 32,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.text,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surfaceVariant,
  },
  chipActive: {
    backgroundColor: Colors.primary,
  },
  chipText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: Colors.white,
  },
  healthForm: {
    width: '100%',
    gap: 20,
    marginBottom: 32,
  },
  healthItem: {
    gap: 8,
  },
  healthLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  scaleRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  scaleCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleEmoji: {
    fontSize: 24,
  },
  scaleSelectedLabel: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  resultCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    gap: 12,
    ...Shadows.medium,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  resultValueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resultDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  resultValue: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  featureList: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  featureCard: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 12,
    width: '48%',
    alignItems: 'center',
    ...Shadows.small,
  },
  featureEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  featureText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  benefitList: {
    width: '100%',
    marginBottom: 32,
    gap: 8,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitCheck: {
    fontSize: 18,
    color: Colors.success,
    marginRight: 12,
    fontWeight: '700',
  },
  benefitText: {
    fontSize: 16,
    color: Colors.text,
  },
})
