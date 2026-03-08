import { View, Text, Pressable, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { Colors } from '@/src/constants/colors'

export default function PaywallScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🐾</Text>
      <Text style={styles.title}>PawSenior Premium</Text>
      <Text style={styles.subtitle}>
        Keep your senior pet healthy with full access to all features
      </Text>

      <View style={styles.features}>
        {[
          'Unlimited pets & medications',
          'Weight & symptom charts',
          'PDF/CSV export',
          'Priority notifications',
          'Data never held hostage',
        ].map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <Text style={styles.featureCheck}>✓</Text>
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      <View style={styles.plans}>
        <Pressable style={styles.planCard}>
          <Text style={styles.planPrice}>$29.99/year</Text>
          <Text style={styles.planNote}>21-day free trial</Text>
        </Pressable>
        <Pressable style={[styles.planCard, styles.planCardLifetime]}>
          <Text style={styles.planPrice}>$79.99</Text>
          <Text style={styles.planNote}>Lifetime - pay once</Text>
        </Pressable>
      </View>

      <Text style={styles.trialNote}>
        Start your 21-day free trial. Cancel anytime.
      </Text>

      <Pressable style={styles.closeButton} onPress={() => router.back()}>
        <Text style={styles.closeText}>Maybe later</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  features: {
    width: '100%',
    marginBottom: 32,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  featureCheck: {
    fontSize: 18,
    color: Colors.success,
    marginRight: 12,
    fontWeight: '700',
  },
  featureText: {
    fontSize: 16,
    color: Colors.text,
  },
  plans: {
    width: '100%',
    gap: 12,
    marginBottom: 16,
  },
  planCard: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  planCardLifetime: {
    borderColor: Colors.secondary,
  },
  planPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  planNote: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  trialNote: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 16,
  },
  closeButton: {
    padding: 12,
  },
  closeText: {
    fontSize: 15,
    color: Colors.textMuted,
  },
})
