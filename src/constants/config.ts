export const APP_CONFIG = {
  name: 'PawSenior',
  trialDays: 21,
  revenueCatApiKeyIOS: '', // TODO: Set after RevenueCat setup
  revenueCatApiKeyAndroid: '', // TODO: Set after RevenueCat setup
  entitlementId: 'premium',
  productIds: {
    annual: 'pawsenior_annual',
    lifetime: 'pawsenior_lifetime',
  },
} as const

export const SPECIES_OPTIONS = [
  { label: 'Dog', value: 'dog' as const },
  { label: 'Cat', value: 'cat' as const },
  { label: 'Other', value: 'other' as const },
] as const

export const FREQUENCY_OPTIONS = [
  { label: 'Once daily', value: 'daily' },
  { label: 'Twice daily', value: 'twice_daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'As needed', value: 'as_needed' },
] as const

export const COMMON_SYMPTOMS = [
  'Vomiting',
  'Diarrhea',
  'Limping',
  'Coughing',
  'Lethargy',
  'Loss of appetite',
  'Excessive thirst',
  'Frequent urination',
  'Scratching',
  'Eye discharge',
  'Ear discharge',
  'Seizure',
  'Difficulty breathing',
  'Weight loss',
  'Lumps/bumps',
] as const
