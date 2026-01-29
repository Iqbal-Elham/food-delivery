/**
 * Theme Constants - Artisan Bistro Style
 * A warm, sophisticated color palette for the food delivery app
 */

export const Colors = {
  // Primary colors - Warm terracotta tones
  primary: '#C75B39',
  primaryLight: '#E07B5B',
  primaryDark: '#9A4428',
  
  // Secondary colors - Rich cream and gold
  secondary: '#F5E6D3',
  secondaryDark: '#E8D4BC',
  accent: '#D4A574',
  
  // Background colors
  background: '#FBF7F4',
  backgroundDark: '#F3EBE4',
  card: '#FFFFFF',
  
  // Text colors
  text: '#2D2016',
  textSecondary: '#6B5B4F',
  textLight: '#9A8B7D',
  textInverse: '#FFFFFF',
  
  // Status colors
  success: '#5D8A4A',
  successLight: '#E8F5E2',
  warning: '#D4943A',
  warningLight: '#FFF4E5',
  error: '#C75050',
  errorLight: '#FFE8E8',
  info: '#4A7D8A',
  infoLight: '#E5F3F7',
  
  // Border and dividers
  border: '#E8DDD4',
  divider: '#F0E6DD',
  
  // Shadows
  shadow: 'rgba(45, 32, 22, 0.08)',
  shadowDark: 'rgba(45, 32, 22, 0.15)',
  
  // Overlay
  overlay: 'rgba(45, 32, 22, 0.5)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 40,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const Shadow = {
  sm: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.shadowDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  },
};

