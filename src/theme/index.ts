export { colors, palette } from './colors';
export { fonts, serifLine, type } from './typography';

export const space = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

export const shadow = {
  card: {
    shadowColor: '#140A5C',
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
  },
  float: {
    shadowColor: '#140A5C',
    shadowOpacity: 0.16,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 18 },
  },
  hairline: {
    shadowColor: '#0C0B14',
    shadowOpacity: 0.06,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 1 },
  },
} as const;

/** Shared spring configs so motion feels like one system. */
export const springs = {
  snappy: { damping: 18, stiffness: 260, mass: 0.7 },
  gentle: { damping: 20, stiffness: 140, mass: 1 },
  bouncy: { damping: 11, stiffness: 180, mass: 0.8 },
} as const;
