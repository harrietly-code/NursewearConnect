export const Colors = {
  // Brand (teal) — matches original Brand500-Brand900
  brand50:  '#F0FDFA',
  brand100: '#CCFBF1',
  brand200: '#99F6E4',
  brand300: '#5EEAD4',
  brand400: '#2DD4BF',
  brand500: '#14B8A6',
  brand600: '#0D9488',
  brand700: '#0F766E',
  brand800: '#115E59',
  brand900: '#134E4A',

  // Slate — matches original Slate50-Slate900
  slate50:  '#F8FAFC',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate300: '#CBD5E1',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1E293B',
  slate900: '#0F172A',

  // Sky-blue — UEAB nursing uniform
  skyBlue100: '#E0F2FE',
  skyBlue300: '#7DD3FC',
  skyBlue500: '#0EA5E9',
  skyBlue700: '#0369A1',

  // Accent
  blue100: '#DBEAFE',
  blue500: '#3B82F6',
  rose:    '#F43F5E',
  amber:   '#F59E0B',
  emerald: '#10B981',
  purple:  '#8B5CF6',
  white:   '#FFFFFF',
  black:   '#000000',
  transparent: 'transparent',
};

export const Spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32,
};

export const Radius = {
  sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, full: 9999,
};

export const FontSize = {
  xs: 11, sm: 12, base: 14, md: 15, lg: 16, xl: 18, xxl: 20, xxxl: 24, huge: 32,
};

export const FontWeight = {
  regular: '400', medium: '500', semibold: '600', bold: '700', extrabold: '800',
};

export const Shadow = {
  sm: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 2, elevation: 1,
  },
  md: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  lg: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 16, elevation: 8,
  },
};
