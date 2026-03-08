// PawSenior color palette — warm, pet-friendly tones
export const Colors = {
  primary: '#8B6914', // warm amber
  primaryLight: '#D4A843',
  primaryDark: '#5C4610',
  secondary: '#4A7C59', // sage green
  secondaryLight: '#7BAF8B',
  background: '#FFF8F0', // warm white
  surface: '#FFFFFF',
  surfaceVariant: '#F5E6D3', // light tan
  text: '#2C1810', // dark brown
  textSecondary: '#6B5744',
  textMuted: '#9E8E7E',
  border: '#E8D5C0',
  error: '#C62828',
  errorLight: '#FFEBEE',
  success: '#2E7D32',
  successLight: '#E8F5E9',
  warning: '#F57F17',
  warningLight: '#FFF8E1',
  // Scale ratings
  scale1: '#C62828', // poor
  scale2: '#EF6C00',
  scale3: '#F9A825', // average
  scale4: '#558B2F',
  scale5: '#2E7D32', // excellent
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const

export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
} as const
