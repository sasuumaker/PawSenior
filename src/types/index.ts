// === Domain Types ===

export type Species = 'dog' | 'cat' | 'other'
export type WeightUnit = 'kg' | 'lbs'
export type DoseStatus = 'taken' | 'skipped' | 'missed'
export type ScaleRating = 1 | 2 | 3 | 4 | 5

export interface Pet {
  id: string
  name: string
  species: Species
  breed: string | null
  birth_date: string | null // ISO date
  photo_uri: string | null
  weight_unit: WeightUnit
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Medication {
  id: string
  pet_id: string
  name: string
  dosage: string
  frequency: string // 'daily', 'twice_daily', 'weekly', 'as_needed'
  schedule_times: string[] // JSON array of HH:mm strings
  start_date: string
  end_date: string | null
  notes: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface DoseLog {
  id: string
  medication_id: string
  scheduled_time: string // ISO datetime
  actual_time: string | null // ISO datetime
  status: DoseStatus
  administered_by: string | null
  notes: string | null
  created_at: string
}

export interface HealthCheck {
  id: string
  pet_id: string
  check_date: string // ISO date
  appetite: ScaleRating
  activity: ScaleRating
  elimination: ScaleRating
  weight: number | null
  symptoms: string[] // JSON array
  notes: string | null
  created_at: string
  updated_at: string
}

export interface VetVisit {
  id: string
  pet_id: string
  visit_date: string // ISO date
  clinic_name: string | null
  reason: string
  diagnosis: string | null
  cost: number | null
  next_visit_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

// === Form Input Types ===

export interface PetInput {
  name: string
  species: Species
  breed?: string
  birth_date?: string
  photo_uri?: string
  weight_unit: WeightUnit
  notes?: string
}

export interface MedicationInput {
  pet_id: string
  name: string
  dosage: string
  frequency: string
  schedule_times: string[]
  start_date: string
  end_date?: string
  notes?: string
}

export interface DoseLogInput {
  medication_id: string
  scheduled_time: string
  actual_time?: string
  status: DoseStatus
  administered_by?: string
  notes?: string
}

export interface HealthCheckInput {
  pet_id: string
  check_date: string
  appetite: ScaleRating
  activity: ScaleRating
  elimination: ScaleRating
  weight?: number
  symptoms?: string[]
  notes?: string
}

export interface VetVisitInput {
  pet_id: string
  visit_date: string
  clinic_name?: string
  reason: string
  diagnosis?: string
  cost?: number
  next_visit_date?: string
  notes?: string
}

// === UI Types ===

export interface TodaySummary {
  totalPets: number
  pendingDoses: number
  completedDoses: number
  healthChecksToday: number
  upcomingVetVisits: VetVisit[]
}
