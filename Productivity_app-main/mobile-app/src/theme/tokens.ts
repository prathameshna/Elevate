export const colors = {
  background: '#FAF9F6',
  surface: '#FFFFFF',
  surfaceLow: '#F4F3F0',
  surfaceContainer: '#EFEFEB',
  surfaceHigh: '#E9E8E5',
  surfaceHighest: '#E3E2DF',
  ink: '#1B1C1A',
  secondary: '#5E5F59',
  border: '#E6E4DD',
  alarm: '#C96543',
  alarmTint: '#F9ECE5',
  focus: '#B83A4B',
  focusTint: '#F7E9EC',
  notes: '#B18A2E',
  notesTint: '#F8F1D9',
  news: '#786384',
  newsTint: '#F0ECF4',
  dark: '#080808',
  sun: '#F59E0B',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  page: 20,
} as const;

export const radii = {
  sm: 6,
  md: 12,
  lg: 16,
  card: 20,
  control: 999,
  pill: 9999,
} as const;

export const assistantPalette = {
  ink: '#292D32',
  body: {
    Porcelain: '#DAD7D0', Ivory: '#E3DFD5', Stone: '#B4B5AF', Sage: '#819C89',
    Ocean: '#7898B1', Sand: '#B7A083', Graphite: '#444B50', Peach: '#C89D87',
  },
  bodyDark: {
    Porcelain: '#BCBAB3', Ivory: '#C8C3B8', Stone: '#91938D', Sage: '#64816E',
    Ocean: '#5D7C95', Sand: '#917B61', Graphite: '#747C81', Peach: '#9B7462',
  },
  light: { background: '#FAF9F6', card: '#FFFFFF', soft: '#EFEFEB', border: '#E6E4DD', ink: '#1B1C1A', muted: '#73746D' },
  dark: { background: '#171917', card: '#222522', soft: '#343834', border: '#3A3E39', ink: '#F5F3EE', muted: '#B4B7B0' },
  ripple: '#C9D2C8', speakingRipple: '#A8BDCF',
} as const;
