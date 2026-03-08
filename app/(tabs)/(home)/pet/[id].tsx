import { useCallback, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Image,
  Alert,
} from 'react-native'
import { useLocalSearchParams, Link, router, useFocusEffect } from 'expo-router'
import { petRepo, medRepo, healthCheckRepo, vetVisitRepo } from '@/src/db/repositories'
import { Colors, Shadows } from '@/src/constants/colors'
import type { Pet, Medication, HealthCheck, VetVisit } from '@/src/types'

export default function PetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [pet, setPet] = useState<Pet | null>(null)
  const [meds, setMeds] = useState<Medication[]>([])
  const [recentChecks, setRecentChecks] = useState<HealthCheck[]>([])
  const [recentVisits, setRecentVisits] = useState<VetVisit[]>([])

  useFocusEffect(
    useCallback(() => {
      if (!id) return
      async function load() {
        const [p, m, hc, vv] = await Promise.all([
          petRepo.findById(id!),
          medRepo.findActive(id!),
          healthCheckRepo.findByPetId(id!, 5),
          vetVisitRepo.findByPetId(id!),
        ])
        setPet(p)
        setMeds(m)
        setRecentChecks(hc)
        setRecentVisits(vv)
      }
      load()
    }, [id])
  )

  const handleDelete = () => {
    Alert.alert(
      'Delete Pet',
      `Are you sure you want to delete ${pet?.name}? This will also delete all medications, health checks, and vet visits.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await petRepo.delete(id!)
            router.back()
          },
        },
      ]
    )
  }

  if (!pet) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Pet header */}
      <View style={styles.header}>
        {pet.photo_uri ? (
          <Image source={{ uri: pet.photo_uri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoEmoji}>
              {pet.species === 'dog' ? '🐕' : pet.species === 'cat' ? '🐈' : '🐾'}
            </Text>
          </View>
        )}
        <Text style={styles.petName}>{pet.name}</Text>
        <Text style={styles.petBreed}>
          {pet.breed ?? pet.species.charAt(0).toUpperCase() + pet.species.slice(1)}
        </Text>
        {pet.birth_date && (
          <Text style={styles.petAge}>Born: {pet.birth_date}</Text>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <Link href={`/med-new?petId=${id}`} asChild>
          <Pressable style={styles.actionButton}>
            <Text style={styles.actionEmoji}>💊</Text>
            <Text style={styles.actionText}>Add Med</Text>
          </Pressable>
        </Link>
        <Link href={`/vet-new?petId=${id}`} asChild>
          <Pressable style={styles.actionButton}>
            <Text style={styles.actionEmoji}>🏥</Text>
            <Text style={styles.actionText}>Add Visit</Text>
          </Pressable>
        </Link>
      </View>

      {/* Active Medications */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Medications ({meds.length})</Text>
        {meds.length === 0 ? (
          <Text style={styles.emptyText}>No active medications</Text>
        ) : (
          meds.map((med) => (
            <View key={med.id} style={styles.listItem}>
              <View>
                <Text style={styles.itemTitle}>{med.name}</Text>
                <Text style={styles.itemSubtitle}>{med.dosage} - {med.frequency}</Text>
              </View>
              <View style={styles.scheduleChips}>
                {med.schedule_times.map((t, i) => (
                  <View key={i} style={styles.timeBadge}>
                    <Text style={styles.timeText}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))
        )}
      </View>

      {/* Recent Health Checks */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Health Checks</Text>
        {recentChecks.length === 0 ? (
          <Text style={styles.emptyText}>No health checks yet</Text>
        ) : (
          recentChecks.map((hc) => (
            <View key={hc.id} style={styles.listItem}>
              <Text style={styles.itemTitle}>{hc.check_date}</Text>
              <Text style={styles.itemSubtitle}>
                A:{hc.appetite} Act:{hc.activity} E:{hc.elimination}
                {hc.weight != null ? ` W:${hc.weight}${pet.weight_unit}` : ''}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Vet Visits */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Vet Visits</Text>
        {recentVisits.length === 0 ? (
          <Text style={styles.emptyText}>No vet visits recorded</Text>
        ) : (
          recentVisits.map((vv) => (
            <View key={vv.id} style={styles.listItem}>
              <Text style={styles.itemTitle}>{vv.visit_date} - {vv.reason}</Text>
              {vv.diagnosis && (
                <Text style={styles.itemSubtitle}>{vv.diagnosis}</Text>
              )}
              {vv.next_visit_date && (
                <Text style={styles.nextVisit}>Next: {vv.next_visit_date}</Text>
              )}
            </View>
          ))
        )}
      </View>

      {/* Delete */}
      <Pressable style={styles.deleteButton} onPress={handleDelete}>
        <Text style={styles.deleteButtonText}>Delete Pet</Text>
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
  loadingText: {
    textAlign: 'center',
    marginTop: 40,
    color: Colors.textMuted,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  photoEmoji: {
    fontSize: 40,
  },
  petName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  petBreed: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  petAge: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    ...Shadows.small,
  },
  actionEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...Shadows.small,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  listItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  itemSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scheduleChips: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  timeBadge: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  timeText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  nextVisit: {
    fontSize: 13,
    color: Colors.primary,
    marginTop: 2,
    fontWeight: '500',
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: Colors.error,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  deleteButtonText: {
    color: Colors.error,
    fontSize: 16,
    fontWeight: '600',
  },
})
