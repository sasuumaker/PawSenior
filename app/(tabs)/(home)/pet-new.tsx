import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
} from 'react-native'
import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { petRepo } from '@/src/db/repositories'
import { Colors, Shadows } from '@/src/constants/colors'
import { SPECIES_OPTIONS } from '@/src/constants/config'
import type { Species, WeightUnit } from '@/src/types'

export default function NewPetScreen() {
  const [name, setName] = useState('')
  const [species, setSpecies] = useState<Species>('dog')
  const [breed, setBreed] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    })

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri)
    }
  }

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', "Please enter your pet's name")
      return
    }

    setSaving(true)
    try {
      await petRepo.create({
        name: name.trim(),
        species,
        breed: breed.trim() || undefined,
        birth_date: birthDate.trim() || undefined,
        photo_uri: photoUri ?? undefined,
        weight_unit: weightUnit,
        notes: notes.trim() || undefined,
      })
      router.back()
    } catch (e) {
      Alert.alert('Error', 'Failed to save pet. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Photo */}
      <Pressable style={styles.photoSection} onPress={pickImage}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>📷 Add Photo</Text>
          </View>
        )}
      </Pressable>

      {/* Name */}
      <Text style={styles.label}>Name *</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g. Buddy"
        placeholderTextColor={Colors.textMuted}
        autoFocus
      />

      {/* Species */}
      <Text style={styles.label}>Species</Text>
      <View style={styles.chipRow}>
        {SPECIES_OPTIONS.map((opt) => (
          <Pressable
            key={opt.value}
            style={[styles.chip, species === opt.value && styles.chipActive]}
            onPress={() => setSpecies(opt.value)}
          >
            <Text style={[styles.chipText, species === opt.value && styles.chipTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Breed */}
      <Text style={styles.label}>Breed</Text>
      <TextInput
        style={styles.input}
        value={breed}
        onChangeText={setBreed}
        placeholder="e.g. Golden Retriever"
        placeholderTextColor={Colors.textMuted}
      />

      {/* Birth Date */}
      <Text style={styles.label}>Birth Date (approx.)</Text>
      <TextInput
        style={styles.input}
        value={birthDate}
        onChangeText={setBirthDate}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={Colors.textMuted}
        keyboardType="numbers-and-punctuation"
      />

      {/* Weight Unit */}
      <Text style={styles.label}>Weight Unit</Text>
      <View style={styles.chipRow}>
        {(['kg', 'lbs'] as const).map((unit) => (
          <Pressable
            key={unit}
            style={[styles.chip, weightUnit === unit && styles.chipActive]}
            onPress={() => setWeightUnit(unit)}
          >
            <Text style={[styles.chipText, weightUnit === unit && styles.chipTextActive]}>
              {unit}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Notes */}
      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Any special notes..."
        placeholderTextColor={Colors.textMuted}
        multiline
        numberOfLines={3}
      />

      {/* Save Button */}
      <Pressable
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? 'Saving...' : 'Save Pet'}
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
  photoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  photoPlaceholderText: {
    fontSize: 14,
    color: Colors.textMuted,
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
  chipRow: {
    flexDirection: 'row',
    gap: 8,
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
