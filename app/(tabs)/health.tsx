import { useCallback, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native'
import { useFocusEffect } from 'expo-router'
import { petRepo, healthCheckRepo } from '@/src/db/repositories'
import { Colors, Shadows } from '@/src/constants/colors'
import { COMMON_SYMPTOMS } from '@/src/constants/config'
import type { Pet, HealthCheck, ScaleRating } from '@/src/types'

const SCALE_EMOJIS = ['😟', '😕', '😐', '🙂', '😊'] as const
const SCALE_LABELS = ['Poor', 'Below Avg', 'Normal', 'Good', 'Excellent']
const SCALE_COLORS = [Colors.scale1, Colors.scale2, Colors.scale3, Colors.scale4, Colors.scale5]

function ScaleInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: ScaleRating
  onChange: (v: ScaleRating) => void
}) {
  return (
    <View style={styles.scaleGroup}>
      <Text style={styles.scaleGroupLabel}>{label}</Text>
      <View style={styles.scaleButtons}>
        {([1, 2, 3, 4, 5] as ScaleRating[]).map((v) => (
          <Pressable
            key={v}
            style={[
              styles.scaleBtn,
              value === v && { backgroundColor: SCALE_COLORS[v - 1], borderColor: SCALE_COLORS[v - 1] },
            ]}
            onPress={() => onChange(v)}
          >
            <Text style={styles.scaleEmoji}>{SCALE_EMOJIS[v - 1]}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[styles.scaleLabel, { color: SCALE_COLORS[value - 1] }]}>
        {SCALE_LABELS[value - 1]}
      </Text>
    </View>
  )
}

export default function HealthScreen() {
  const [pets, setPets] = useState<Pet[]>([])
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null)
  const [todayCheck, setTodayCheck] = useState<HealthCheck | null>(null)
  const [yesterdayCheck, setYesterdayCheck] = useState<HealthCheck | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [showForm, setShowForm] = useState(false)

  // Form state
  const [appetite, setAppetite] = useState<ScaleRating>(3)
  const [activity, setActivity] = useState<ScaleRating>(3)
  const [elimination, setElimination] = useState<ScaleRating>(3)
  const [weight, setWeight] = useState('')
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [notes, setNotes] = useState('')

  const today = new Date().toISOString().split('T')[0]

  const loadData = useCallback(async () => {
    const allPets = await petRepo.findAll()
    setPets(allPets)
    if (allPets.length > 0 && !selectedPet) {
      setSelectedPet(allPets[0])
    }
  }, [selectedPet])

  const loadCheckData = useCallback(async () => {
    if (!selectedPet) return
    const [tc, yc] = await Promise.all([
      healthCheckRepo.findByDate(selectedPet.id, today),
      healthCheckRepo.getYesterday(selectedPet.id),
    ])
    setTodayCheck(tc)
    setYesterdayCheck(yc)
    if (tc) setShowForm(false)
  }, [selectedPet, today])

  useFocusEffect(useCallback(() => { loadData() }, [loadData]))
  useFocusEffect(useCallback(() => { loadCheckData() }, [loadCheckData]))

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await loadData()
    await loadCheckData()
    setRefreshing(false)
  }, [loadData, loadCheckData])

  const prefillFromYesterday = () => {
    if (!yesterdayCheck) return
    setAppetite(yesterdayCheck.appetite)
    setActivity(yesterdayCheck.activity)
    setElimination(yesterdayCheck.elimination)
    setWeight(yesterdayCheck.weight?.toString() ?? '')
    setSelectedSymptoms(yesterdayCheck.symptoms)
    setShowForm(true)
  }

  const handleSameAsYesterday = async () => {
    if (!selectedPet || !yesterdayCheck) return
    await healthCheckRepo.create({
      pet_id: selectedPet.id,
      check_date: today,
      appetite: yesterdayCheck.appetite,
      activity: yesterdayCheck.activity,
      elimination: yesterdayCheck.elimination,
      weight: yesterdayCheck.weight ?? undefined,
      symptoms: yesterdayCheck.symptoms,
    })
    await loadCheckData()
  }

  const handleSave = async () => {
    if (!selectedPet) return
    try {
      await healthCheckRepo.create({
        pet_id: selectedPet.id,
        check_date: today,
        appetite,
        activity,
        elimination,
        weight: weight ? parseFloat(weight) : undefined,
        symptoms: selectedSymptoms,
        notes: notes.trim() || undefined,
      })
      setShowForm(false)
      await loadCheckData()
    } catch {
      Alert.alert('Error', 'Failed to save health check. You may have already logged today.')
    }
  }

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    )
  }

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
            onPress={() => { setSelectedPet(pet); setShowForm(false) }}
          >
            <Text style={[styles.petChipText, selectedPet?.id === pet.id && styles.petChipTextActive]}>
              {pet.name}
            </Text>
          </Pressable>
        ))}
      </View>

      {!selectedPet ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Add a pet first</Text>
        </View>
      ) : todayCheck && !showForm ? (
        /* Today's check result */
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Check ✓</Text>
          {(['appetite', 'activity', 'elimination'] as const).map((key) => (
            <View key={key} style={styles.resultRow}>
              <Text style={styles.resultLabel}>{key.charAt(0).toUpperCase() + key.slice(1)}</Text>
              <Text style={[styles.resultValue, { color: SCALE_COLORS[todayCheck[key] - 1] }]}>
                {todayCheck[key]}/5 {SCALE_LABELS[todayCheck[key] - 1]}
              </Text>
            </View>
          ))}
          {todayCheck.weight != null && (
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Weight</Text>
              <Text style={styles.resultValue}>{todayCheck.weight} {selectedPet.weight_unit}</Text>
            </View>
          )}
          {todayCheck.symptoms.length > 0 && (
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Symptoms</Text>
              <Text style={[styles.resultValue, { color: Colors.warning }]}>
                {todayCheck.symptoms.join(', ')}
              </Text>
            </View>
          )}
        </View>
      ) : showForm ? (
        /* Full form */
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Health Check for {selectedPet.name}</Text>

          <ScaleInput label="Appetite" value={appetite} onChange={setAppetite} />
          <ScaleInput label="Activity Level" value={activity} onChange={setActivity} />
          <ScaleInput label="Elimination" value={elimination} onChange={setElimination} />

          <Text style={styles.fieldLabel}>Weight ({selectedPet.weight_unit})</Text>
          <TextInput
            style={styles.input}
            value={weight}
            onChangeText={setWeight}
            placeholder="Optional"
            placeholderTextColor={Colors.textMuted}
            keyboardType="decimal-pad"
          />

          <Text style={styles.fieldLabel}>Symptoms</Text>
          <View style={styles.symptomGrid}>
            {COMMON_SYMPTOMS.map((s) => (
              <Pressable
                key={s}
                style={[styles.symptomChip, selectedSymptoms.includes(s) && styles.symptomChipActive]}
                onPress={() => toggleSymptom(s)}
              >
                <Text style={[styles.symptomText, selectedSymptoms.includes(s) && styles.symptomTextActive]}>
                  {s}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Notes</Text>
          <TextInput
            style={[styles.input, { minHeight: 60 }]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Optional notes..."
            placeholderTextColor={Colors.textMuted}
            multiline
          />

          <Pressable style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Health Check</Text>
          </Pressable>
        </View>
      ) : (
        /* No check yet - action buttons */
        <View style={styles.center}>
          <Text style={styles.noCheckTitle}>No check-in today for {selectedPet.name}</Text>
          {yesterdayCheck && (
            <Pressable style={styles.sameBtn} onPress={handleSameAsYesterday}>
              <Text style={styles.sameBtnText}>Same as yesterday</Text>
            </Pressable>
          )}
          <Pressable
            style={styles.newCheckBtn}
            onPress={() => {
              if (yesterdayCheck) prefillFromYesterday()
              else setShowForm(true)
            }}
          >
            <Text style={styles.newCheckBtnText}>
              {yesterdayCheck ? 'Edit & save' : 'New health check'}
            </Text>
          </Pressable>
        </View>
      )}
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
  center: { alignItems: 'center', padding: 32 },
  emptyText: { fontSize: 14, color: Colors.textSecondary },
  card: { margin: 16, padding: 16, backgroundColor: Colors.surface, borderRadius: 12, ...Shadows.small },
  cardTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: 16 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  resultLabel: { fontSize: 14, color: Colors.textSecondary },
  resultValue: { fontSize: 14, fontWeight: '600', color: Colors.text },
  scaleGroup: { marginBottom: 16 },
  scaleGroupLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8 },
  scaleButtons: { flexDirection: 'row', gap: 8 },
  scaleBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.surfaceVariant, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  scaleEmoji: { fontSize: 24 },
  scaleLabel: { fontSize: 12, marginTop: 4, fontWeight: '500' },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6, marginTop: 8 },
  input: { backgroundColor: Colors.background, borderRadius: 10, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, color: Colors.text },
  symptomGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  symptomChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: Colors.surfaceVariant },
  symptomChipActive: { backgroundColor: Colors.warning },
  symptomText: { fontSize: 13, color: Colors.textSecondary },
  symptomTextActive: { color: Colors.white, fontWeight: '600' },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  saveBtnText: { color: Colors.white, fontSize: 16, fontWeight: '600' },
  noCheckTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: 16 },
  sameBtn: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12, marginBottom: 8 },
  sameBtnText: { color: Colors.white, fontSize: 16, fontWeight: '600' },
  newCheckBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: Colors.primary },
  newCheckBtnText: { color: Colors.primary, fontSize: 15, fontWeight: '500' },
})
