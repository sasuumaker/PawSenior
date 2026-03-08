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
import { vetVisitRepo } from '@/src/db/repositories'
import { Colors } from '@/src/constants/colors'

export default function NewVetVisitScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>()
  const today = new Date().toISOString().split('T')[0]

  const [visitDate, setVisitDate] = useState(today)
  const [clinicName, setClinicName] = useState('')
  const [reason, setReason] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [cost, setCost] = useState('')
  const [nextVisitDate, setNextVisitDate] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!reason.trim()) {
      Alert.alert('Error', 'Please enter the reason for the visit')
      return
    }
    if (!petId) {
      Alert.alert('Error', 'Pet ID is missing')
      return
    }

    setSaving(true)
    try {
      await vetVisitRepo.create({
        pet_id: petId,
        visit_date: visitDate,
        clinic_name: clinicName.trim() || undefined,
        reason: reason.trim(),
        diagnosis: diagnosis.trim() || undefined,
        cost: cost ? parseFloat(cost) : undefined,
        next_visit_date: nextVisitDate.trim() || undefined,
        notes: notes.trim() || undefined,
      })
      router.back()
    } catch (e) {
      Alert.alert('Error', 'Failed to save vet visit')
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Visit Date</Text>
      <TextInput
        style={styles.input}
        value={visitDate}
        onChangeText={setVisitDate}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={Colors.textMuted}
      />

      <Text style={styles.label}>Clinic Name</Text>
      <TextInput
        style={styles.input}
        value={clinicName}
        onChangeText={setClinicName}
        placeholder="e.g. Happy Paws Vet"
        placeholderTextColor={Colors.textMuted}
      />

      <Text style={styles.label}>Reason *</Text>
      <TextInput
        style={styles.input}
        value={reason}
        onChangeText={setReason}
        placeholder="e.g. Annual checkup"
        placeholderTextColor={Colors.textMuted}
        autoFocus
      />

      <Text style={styles.label}>Diagnosis</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={diagnosis}
        onChangeText={setDiagnosis}
        placeholder="Vet's findings..."
        placeholderTextColor={Colors.textMuted}
        multiline
      />

      <Text style={styles.label}>Cost</Text>
      <TextInput
        style={styles.input}
        value={cost}
        onChangeText={setCost}
        placeholder="0.00"
        placeholderTextColor={Colors.textMuted}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>Next Visit Date</Text>
      <TextInput
        style={styles.input}
        value={nextVisitDate}
        onChangeText={setNextVisitDate}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={Colors.textMuted}
      />

      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Additional notes..."
        placeholderTextColor={Colors.textMuted}
        multiline
      />

      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Saving...' : 'Save Vet Visit'}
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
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
