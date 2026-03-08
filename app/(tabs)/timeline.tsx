import { useCallback, useState } from 'react'
import { View, Text, ScrollView, Pressable, StyleSheet, RefreshControl } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { LineChart } from 'react-native-gifted-charts'
import { petRepo, healthCheckRepo } from '@/src/db/repositories'
import { Colors, Shadows } from '@/src/constants/colors'
import type { Pet } from '@/src/types'

export default function TimelineScreen() {
  const [pets, setPets] = useState<Pet[]>([])
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null)
  const [weightData, setWeightData] = useState<{ value: number; label: string }[]>([])
  const [symptomCounts, setSymptomCounts] = useState<{ name: string; count: number }[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const loadPets = useCallback(async () => {
    const allPets = await petRepo.findAll()
    setPets(allPets)
    if (allPets.length > 0 && !selectedPet) setSelectedPet(allPets[0])
  }, [selectedPet])

  const loadChartData = useCallback(async () => {
    if (!selectedPet) return

    const history = await healthCheckRepo.getWeightHistory(selectedPet.id, 60)
    setWeightData(
      history.map((h) => ({
        value: h.weight,
        label: h.date.slice(5), // MM-DD
      }))
    )

    const checks = await healthCheckRepo.findByPetId(selectedPet.id, 30)
    const symptomMap: Record<string, number> = {}
    for (const check of checks) {
      for (const s of check.symptoms) {
        symptomMap[s] = (symptomMap[s] ?? 0) + 1
      }
    }
    setSymptomCounts(
      Object.entries(symptomMap)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    )
  }, [selectedPet])

  useFocusEffect(useCallback(() => { loadPets() }, [loadPets]))
  useFocusEffect(useCallback(() => { loadChartData() }, [loadChartData]))

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await loadPets()
    await loadChartData()
    setRefreshing(false)
  }, [loadPets, loadChartData])

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Pet selector */}
      <View style={styles.petSelector}>
        {pets.map((pet) => (
          <Pressable
            key={pet.id}
            style={[styles.petChip, selectedPet?.id === pet.id && styles.petChipActive]}
            onPress={() => setSelectedPet(pet)}
          >
            <Text style={[styles.petChipText, selectedPet?.id === pet.id && styles.petChipTextActive]}>
              {pet.name}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Weight Chart */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Weight Trend {selectedPet ? `(${selectedPet.weight_unit})` : ''}
        </Text>
        {weightData.length >= 2 ? (
          <LineChart
            data={weightData}
            width={280}
            height={180}
            color={Colors.primary}
            thickness={2}
            dataPointsColor={Colors.primaryDark}
            dataPointsRadius={4}
            curved
            startFillColor={Colors.primaryLight}
            endFillColor={Colors.background}
            startOpacity={0.3}
            endOpacity={0}
            areaChart
            yAxisTextStyle={{ color: Colors.textMuted, fontSize: 11 }}
            xAxisLabelTextStyle={{ color: Colors.textMuted, fontSize: 9, rotation: 45 }}
            spacing={50}
            noOfSections={4}
            rulesColor={Colors.border}
            yAxisColor={Colors.border}
            xAxisColor={Colors.border}
          />
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyChartText}>
              {weightData.length === 1
                ? 'Need at least 2 weight entries to show trend'
                : 'No weight data yet. Log health checks with weight to see trends.'}
            </Text>
          </View>
        )}
      </View>

      {/* Symptom Frequency */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Symptom Frequency (Last 30 checks)</Text>
        {symptomCounts.length > 0 ? (
          symptomCounts.map((s) => (
            <View key={s.name} style={styles.symptomRow}>
              <Text style={styles.symptomName}>{s.name}</Text>
              <View style={styles.symptomBar}>
                <View
                  style={[
                    styles.symptomBarFill,
                    { width: `${Math.min((s.count / 30) * 100, 100)}%` },
                  ]}
                />
              </View>
              <Text style={styles.symptomCount}>{s.count}x</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyChartText}>No symptoms recorded yet</Text>
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  petSelector: { flexDirection: 'row', padding: 16, gap: 8, flexWrap: 'wrap' },
  petChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.surfaceVariant },
  petChipActive: { backgroundColor: Colors.primary },
  petChipText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },
  petChipTextActive: { color: Colors.white },
  card: { margin: 16, marginTop: 0, padding: 16, backgroundColor: Colors.surface, borderRadius: 12, ...Shadows.small },
  cardTitle: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 16 },
  emptyChart: { height: 120, justifyContent: 'center', alignItems: 'center' },
  emptyChartText: { fontSize: 14, color: Colors.textMuted, textAlign: 'center' },
  symptomRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  symptomName: { fontSize: 13, color: Colors.text, width: 120 },
  symptomBar: { flex: 1, height: 8, backgroundColor: Colors.surfaceVariant, borderRadius: 4, marginHorizontal: 8 },
  symptomBarFill: { height: 8, backgroundColor: Colors.warning, borderRadius: 4 },
  symptomCount: { fontSize: 13, color: Colors.textMuted, width: 30, textAlign: 'right' },
})
