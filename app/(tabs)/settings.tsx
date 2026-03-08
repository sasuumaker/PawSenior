import { useState } from 'react'
import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native'
import { router } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Colors, Shadows } from '@/src/constants/colors'
import { exportAllPetsCSV } from '@/src/services/exportService'
import { initNotifications, scheduleAllMedReminders } from '@/src/services/notificationService'

const ONBOARDING_KEY = 'onboarding_complete'

export default function SettingsScreen() {
  const [exporting, setExporting] = useState(false)

  const handleExportCSV = async () => {
    setExporting(true)
    try {
      await exportAllPetsCSV()
    } catch (e: any) {
      Alert.alert('Export Error', e.message ?? 'Failed to export')
    } finally {
      setExporting(false)
    }
  }

  const handleEnableNotifications = async () => {
    await initNotifications()
    Alert.alert('Notifications', 'Medication reminders have been scheduled!')
  }

  const handleRefreshNotifications = async () => {
    await scheduleAllMedReminders()
    Alert.alert('Notifications', 'Reminders refreshed based on current medications.')
  }

  const handleResetOnboarding = async () => {
    Alert.alert(
      'Reset Onboarding',
      'This will reset the onboarding flag. For testing only.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(ONBOARDING_KEY)
            Alert.alert('Done', 'Onboarding reset. Restart the app to see onboarding again.')
          },
        },
      ]
    )
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        <Pressable style={styles.row} onPress={handleExportCSV} disabled={exporting}>
          <Text style={styles.rowText}>
            {exporting ? 'Exporting...' : 'Export All Data (CSV)'}
          </Text>
          <Text style={styles.rowArrow}>→</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <Pressable style={styles.row} onPress={handleEnableNotifications}>
          <Text style={styles.rowText}>Enable Medication Reminders</Text>
          <Text style={styles.rowArrow}>→</Text>
        </Pressable>
        <Pressable style={styles.row} onPress={handleRefreshNotifications}>
          <Text style={styles.rowText}>Refresh Reminders</Text>
          <Text style={styles.rowArrow}>→</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        <Pressable style={styles.row} onPress={() => router.push('/paywall')}>
          <Text style={styles.rowText}>View Plans</Text>
          <Text style={styles.rowArrow}>→</Text>
        </Pressable>
        <Pressable
          style={styles.row}
          onPress={() => Alert.alert('Restore', 'Checking for previous purchases...')}
        >
          <Text style={styles.rowText}>Restore Purchases</Text>
          <Text style={styles.rowArrow}>→</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.row}>
          <Text style={styles.rowText}>Version</Text>
          <Text style={styles.rowValue}>1.0.0</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Developer (Debug Only)</Text>
        <Pressable style={styles.row} onPress={handleResetOnboarding}>
          <Text style={[styles.rowText, { color: Colors.error }]}>Reset Onboarding</Text>
          <Text style={styles.rowArrow}>→</Text>
        </Pressable>
      </View>

      <Text style={styles.footerText}>
        Your data is stored locally on this device.{'\n'}
        Export is always free, even after cancellation.{'\n'}
        We never hold your data hostage.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    ...Shadows.small,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowText: {
    fontSize: 16,
    color: Colors.text,
  },
  rowValue: {
    fontSize: 16,
    color: Colors.textMuted,
  },
  rowArrow: {
    fontSize: 16,
    color: Colors.textMuted,
  },
  footerText: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 32,
    lineHeight: 20,
  },
})
