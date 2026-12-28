/**
 * PROVISIONAL DESIGN TOKENS — placeholder values for LT009-D03.
 * These values are not official LT012 tokens and must be replaced when the
 * approved token specification is delivered.
 */
export const provisionalTokens = {
  light: {
    background: '#F5F8FC',
    surface: '#FFFFFF',
    surfaceMuted: '#EEF3F8',
    text: '#193653',
    textMuted: '#64778C',
    border: '#DCE5EE',
    primary: '#236BAA',
    primaryText: '#FFFFFF',
    secondary: '#E6EFF8',
    secondaryText: '#234F79',
    disabled: '#E6EAF0',
    disabledText: '#929EAA',
    success: '#248361',
    successSurface: '#E7F6EF',
    error: '#B6424B',
    errorSurface: '#FCECEE',
    warning: '#A46512',
    warningSurface: '#FFF4DF',
    info: '#286999',
    infoSurface: '#EAF4FC',
    neutralSurface: '#EDF1F5',
    focus: '#80B9E5',
  },
  dark: {
    background: '#101923',
    surface: '#192633',
    surfaceMuted: '#223442',
    text: '#F0F5F9',
    textMuted: '#A7B6C3',
    border: '#354957',
    primary: '#79B9E8',
    primaryText: '#102438',
    secondary: '#263B4C',
    secondaryText: '#D5E7F5',
    disabled: '#2B3740',
    disabledText: '#87939D',
    success: '#76D1A8',
    successSurface: '#17372D',
    error: '#F29AA1',
    errorSurface: '#40262B',
    warning: '#F0BD6B',
    warningSurface: '#3B3020',
    info: '#87C5EB',
    infoSurface: '#1E3445',
    neutralSurface: '#283743',
    focus: '#80B9E5',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const typography = {
  caption: 12,
  body: 14,
  bodyLarge: 16,
  title: 18,
  heading: 22,
  display: 28,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export type ThemeMode = 'light' | 'dark';
export type AppColors = (typeof provisionalTokens)[ThemeMode];

export type AppTheme = {
  mode: ThemeMode;
  colors: AppColors;
  spacing: typeof spacing;
  typography: typeof typography;
  radii: typeof radii;
};

export const themes: Record<ThemeMode, AppTheme> = {
  light: { mode: 'light', colors: provisionalTokens.light, spacing, typography, radii },
  dark: { mode: 'dark', colors: provisionalTokens.dark, spacing, typography, radii },
};
