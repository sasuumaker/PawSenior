import { useCallback, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Image,
  RefreshControl,
} from 'react-native'
import { Link, useFocusEffect } from 'expo-router'
import { petRepo, doseLogRepo, healthCheckRepo } from '@/src/db/repositories'
import { Colors, Shadows } from '@/src/constants/colors'
import type { Pet } from '@/src/types'

export default function HomeScreen() {
  const [pets, setPets] = useState<Pet[]>([])
  const [pendingDoses, setPendingDoses] = useState(0)
  const [completedDoses, setCompletedDoses] = useState(0)
  const [healthChecksToday, setHealthChecksToday] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  const loadData = useCallback(async () => {
    const [allPets, doseSummary, hcCount] = await Promise.all([
      petRepo.findAll(),
      doseLogRepo.todaySummary(),
      healthCheckRepo.todayCount(),
    ])
    setPets(allPets)
    setPendingDoses(doseSummary.pending)
    setCompletedDoses(doseSummary.completed)
    setHealthChecksToday(hcCount)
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

  return (
    <View style={styles.container}>
      {/* Today Summary */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: Colors.successLight }]}>
          <Text style={styles.summaryNumber}>{completedDoses}</Text>
          <Text style={styles.summaryLabel}>Doses Done</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: Colors.warningLight }]}>
          <Text style={styles.summaryNumber}>{pendingDoses}</Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: Colors.surfaceVariant }]}>
          <Text style={styles.summaryNumber}>{healthChecksToday}</Text>
          <Text style={styles.summaryLabel}>Health Checks</Text>
        </View>
      </View>

      {/* Pet List */}
      <FlatList
        data={pets}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={pets.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🐾</Text>
            <Text style={styles.emptyTitle}>No pets yet</Text>
            <Text style={styles.emptyText}>
              Add your senior pet to start tracking their health
            </Text>
            <Link href="/pet-new" asChild>
              <Pressable style={styles.addButton}>
                <Text style={styles.addButtonText}>+ Add Your Pet</Text>
              </Pressable>
            </Link>
          </View>
        }
        renderItem={({ item }) => (
          <Link href={`/pet/${item.id}`} asChild>
            <Pressable style={styles.petCard}>
              {item.photo_uri ? (
                <Image source={{ uri: item.photo_uri }} style={styles.petPhoto} />
              ) : (
                <View style={styles.petPhotoPlaceholder}>
                  <Text style={styles.petPhotoEmoji}>
                    {item.species === 'dog' ? '🐕' : item.species === 'cat' ? '🐈' : '🐾'}
                  </Text>
                </View>
              )}
              <View style={styles.petInfo}>
                <Text style={styles.petName}>{item.name}</Text>
                <Text style={styles.petBreed}>
                  {item.breed ?? item.species.charAt(0).toUpperCase() + item.species.slice(1)}
                </Text>
              </View>
            </Pressable>
          </Link>
        )}
        ListFooterComponent={
          pets.length > 0 ? (
            <Link href="/pet-new" asChild>
              <Pressable style={styles.addPetFooter}>
                <Text style={styles.addPetFooterText}>+ Add another pet</Text>
              </Pressable>
            </Link>
          ) : null
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  summaryRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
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
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  addButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  petCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    ...Shadows.small,
  },
  petPhoto: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  petPhotoPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petPhotoEmoji: {
    fontSize: 28,
  },
  petInfo: {
    marginLeft: 12,
    flex: 1,
  },
  petName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  petBreed: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  addPetFooter: {
    alignItems: 'center',
    padding: 16,
  },
  addPetFooterText: {
    fontSize: 15,
    color: Colors.primary,
    fontWeight: '500',
  },
})
