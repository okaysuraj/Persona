// Native dark surfaces, system typography, and a restrained peach accent.
import { Platform } from 'react-native';

export const Colors = {
  // Canvas & Background
  background: '#101114', // Primary canvas
  backgroundLight: '#FAF8F5', // Warm daylight canvas
  canvas: '#101114',
  canvasLight: '#FAF8F5',

  // Cards & Surfaces
  surface: '#1C1D22', // Elevated card surface
  surfaceElevated: '#28292F',
  surfaceLight: '#FFFFFF',
  surfaceSubtle: 'rgba(255, 255, 255, 0.035)',

  // Borders
  border: '#34353D',
  borderSubtle: 'rgba(255, 255, 255, 0.07)',
  borderLight: '#E7E3DC',
  borderHighlight: 'rgba(255, 255, 255, 0.12)',

  // Primary accent — Peach
  primary: '#F0AD96',
  primaryLight: '#F6C8B9',
  primaryHover: '#DE957E',
  primaryDark: '#B75338',
  terracotta: '#F0AD96',
  terracottaLight: '#FCF4F0',
  terracottaBg: 'rgba(240, 173, 150, 0.12)',
  terracottaBorder: 'rgba(240, 173, 150, 0.28)',

  // Typographic Tones
  text: '#F5F5F7', // Primary warm white
  textSecondary: '#B0B0BB', // Secondary text
  textMuted: '#93939F', // Subdued stone
  textDark: '#211A18', // Light mode primary text

  // Semantic & Emotional Aliases
  online: '#79C7A2', // Present / active badge
  success: '#79C7A2',
  warning: '#E9C17D',
  danger: '#FF807D',
  amber: '#E9C17D',

  // Backwards compatibility aliases
  forestGreen: '#F0AD96', // Legacy accent alias
  burgundy: '#DE957E', // Legacy deep accent alias
  ochre: '#E9C17D',
  romantic: '#F0AD96',
  romanticLight: '#E9C17D',
  glass: 'rgba(255, 255, 255, 0.04)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',
  glassHover: 'rgba(255, 255, 255, 0.07)',
  glassElevated: 'rgba(255, 255, 255, 0.06)',
  borderGlow: 'rgba(240, 173, 150, 0.35)',
  borderGlowRed: 'rgba(240, 173, 150, 0.35)',
  surfaceGlass: 'rgba(255, 255, 255, 0.04)',
  surfaceGlassRed: 'rgba(240, 173, 150, 0.14)',

  // Gradients
  vignetteBottom: ['transparent', 'rgba(16, 17, 20, 0.85)', '#101114'] as const,
  vignetteTop: ['#101114', 'rgba(16, 17, 20, 0.65)', 'transparent'] as const,
  terracottaGradient: ['#F0AD96', '#DE957E'] as const,
  forestGradient: ['#F0AD96', '#B75338'] as const,
  burgundyGradient: ['#DE957E', '#7D2D10'] as const,
  ochreGradient: ['#E9C17D', '#B87A28'] as const,
  cardGradient: ['#28292F', '#1C1D22'] as const,
  primaryGradient: ['#F0AD96', '#DE957E'] as const,
  romanticGradient: ['#F0AD96', '#B75338'] as const,
  glassGradient: [
    'rgba(255, 255, 255, 0.06)',
    'rgba(255, 255, 255, 0.02)',
  ] as const,
  glassGradientRed: [
    'rgba(240, 173, 150, 0.20)',
    'rgba(240, 173, 150, 0.06)',
  ] as const,
  callGradient: ['#101114', '#1C1D22', '#101114'] as const,
  duoGradient: ['#F0AD96', '#E9C17D'] as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 36,
  xxl: 52,
};

export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 16, // Buttons, input containers
  lg: 22, // Floating sheets, character frames
  xl: 28, // Organic panels
  round: 9999,
  full: 9999,
};

// Native type scale; body copy follows the device text-size preference.
export const Typography = {
  screenTitle: 34,
  characterName: 28,
  hero: 32,
  title: 22,
  aiResponse: 17,
  userResponse: 17,
  subtitle: 16,
  body: 17,
  bodySm: 15,
  metadata: 12,
  caption: 13,

  fontFamily: {
    serif: Platform.select({
      ios: 'System',
      android: 'sans-serif',
      default: 'system-ui',
    }),
    sans: Platform.select({
      ios: 'System',
      android: 'sans-serif',
      default: 'sans-serif',
    }),
    mono: Platform.select({
      ios: 'Courier',
      android: 'monospace',
      default: 'monospace',
    }),
  },

  lineHeight: {
    screenTitle: 40,
    characterName: 34,
    hero: 38,
    title: 28,
    aiResponse: 26,
    userResponse: 25,
    body: 25,
    caption: 16,
  },
};

export const Motion = { stiffness: 360, damping: 38, mass: 1 };
