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
import { router, useLocalSearchParams } from 'expo-router'
import { medRepo } from '@/src/db/repositories'
import { Colors } from '@/src/constants/colors'
import { FREQUENCY_OPTIONS } from '@/src/constants/config'

export default function NewMedScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>()
  const [name, setName] = useState('')
  const [dosage, setDosage] = useState('')
  const [frequency, setFrequency] = useState('daily')
  const [timeInput, setTimeInput] = useState('08:00')
  const [scheduleTimes, setScheduleTimes] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const addTime = () => {
    if (timeInput && !scheduleTimes.includes(timeInput)) {
      setScheduleTimes([...scheduleTimes, timeInput].sort())
      setTimeInput('')
    }
  }

  const removeTime = (time: string) => {
    setScheduleTimes(scheduleTimes.filter((t) => t !== time))
  }

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter the medication name')
      return
    }
    if (!dosage.trim()) {
      Alert.alert('Error', 'Please enter the dosage')
      return
    }
    if (!petId) {
      Alert.alert('Error', 'Pet ID is missing')
      return
    }

    setSaving(true)
    try {
      await medRepo.create({
        pet_id: petId,
        name: name.trim(),
        dosage: dosage.trim(),
        frequency,
        schedule_times: scheduleTimes,
        start_date: new Date().toISOString().split('T')[0],
      })
      router.back()
    } catch (e) {
      Alert.alert('Error', 'Failed to save medication')
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Medication Name *</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g. Rimadyl"
        placeholderTextColor={Colors.textMuted}
        autoFocus
      />

      <Text style={styles.label}>Dosage *</Text>
      <TextInput
        style={styles.input}
        value={dosage}
        onChangeText={setDosage}
        placeholder="e.g. 75mg"
        placeholderTextColor={Colors.textMuted}
      />

      <Text style={styles.label}>Frequency</Text>
      <View style={styles.chipRow}>
        {FREQUENCY_OPTIONS.map((opt) => (
          <Pressable
            key={opt.value}
            style={[styles.chip, frequency === opt.value && styles.chipActive]}
            onPress={() => setFrequency(opt.value)}
          >
            <Text style={[styles.chipText, frequency === opt.value && styles.chipTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Schedule Times</Text>
      <View style={styles.timeInputRow}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={timeInput}
          onChangeText={setTimeInput}
          placeholder="HH:MM"
          placeholderTextColor={Colors.textMuted}
          keyboardType="numbers-and-punctuation"
        />
        <Pressable style={styles.addTimeButton} onPress={addTime}>
          <Text style={styles.addTimeText}>+ Add</Text>
        </Pressable>
      </View>
      <View style={styles.timesRow}>
        {scheduleTimes.map((time) => (
          <Pressable key={time} style={styles.timeBadge} onPress={() => removeTime(time)}>
            <Text style={styles.timeText}>{time} ✕</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Saving...' : 'Save Medication'}
        </Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
    marginTop: 12,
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surfaceVariant,
  },
  chipActive: {
    backgroundColor: Colors.primary,
  },
  chipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: Colors.white,
  },
  timeInputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  addTimeButton: {
    backgroundColor: Colors.secondary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addTimeText: {
    color: Colors.white,
    fontWeight: '600',
  },
  timesRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  timeBadge: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  timeText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
})
