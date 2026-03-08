import { useCallback, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native'
import { useFocusEffect } from 'expo-router'
import { medRepo, doseLogRepo } from '@/src/db/repositories'
import { Colors, Shadows } from '@/src/constants/colors'
import type { Medication } from '@/src/types'

type MedWithPet = Medication & { pet_name: string }
type DoseState = Record<string, { count: number; total: number }>

export default function MedsScreen() {
  const [meds, setMeds] = useState<MedWithPet[]>([])
  const [doseStates, setDoseStates] = useState<DoseState>({})
  const [refreshing, setRefreshing] = useState(false)

  const loadData = useCallback(async () => {
    const activeMeds = await medRepo.findAllActive()
    setMeds(activeMeds)

    const states: DoseState = {}
    for (const med of activeMeds) {
      const count = await doseLogRepo.countTodayByMedication(med.id)
      states[med.id] = { count, total: med.schedule_times.length || 1 }
    }
    setDoseStates(states)
  }, [])

  useFocusEffect(
    useCallback(() => {
      loadData()
    }, [loadData])
  )

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }, [loadData])

  const handleTakeDose = async (med: MedWithPet) => {
    const state = doseStates[med.id]
    if (state && state.count >= state.total) {
      Alert.alert(
        'Duplicate Dose Warning',
        `${med.pet_name} has already received all ${state.total} dose(s) of ${med.name} today. Are you sure?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Log Anyway',
            style: 'destructive',
            onPress: () => logDose(med),
          },
        ]
      )
      return
    }
    await logDose(med)
  }

  const logDose = async (med: MedWithPet) => {
    const now = new Date().toISOString()
    await doseLogRepo.create({
      medication_id: med.id,
      scheduled_time: now,
      actual_time: now,
      status: 'taken',
    })
    await loadData()
  }

  const isDone = (medId: string) => {
    const state = doseStates[medId]
    return state ? state.count >= state.total : false
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={meds}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={meds.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>💊</Text>
            <Text style={styles.emptyTitle}>No medications</Text>
            <Text style={styles.emptyText}>
              Add medications from your pet's profile page
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const done = isDone(item.id)
          const state = doseStates[item.id]
          return (
            <View style={[styles.medCard, done && styles.medCardDone]}>
              <View style={styles.medHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.medName}>{item.name}</Text>
                  <Text style={styles.petName}>{item.pet_name}</Text>
                </View>
                <Text style={styles.doseCount}>
                  {state?.count ?? 0}/{state?.total ?? 0}
                </Text>
              </View>
              <Text style={styles.medDosage}>{item.dosage}</Text>
              <View style={styles.scheduleRow}>
                {item.schedule_times.map((time, i) => (
                  <View key={i} style={styles.timeBadge}>
                    <Text style={styles.timeText}>{time}</Text>
                  </View>
                ))}
              </View>
              <Pressable
                style={[styles.takeButton, done && styles.takeButtonDone]}
                onPress={() => handleTakeDose(item)}
              >
                <Text style={[styles.takeButtonText, done && styles.takeButtonTextDone]}>
                  {done ? '✓ Done for today' : '💊 Took it'}
                </Text>
              </Pressable>
            </View>
          )
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  medCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    ...Shadows.small,
  },
  medCardDone: {
    opacity: 0.7,
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  medHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  medName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  petName: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 1,
  },
  doseCount: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  medDosage: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  scheduleRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  timeBadge: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  timeText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  takeButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  takeButtonDone: {
    backgroundColor: Colors.successLight,
  },
  takeButtonText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  takeButtonTextDone: {
    color: Colors.success,
  },
})
