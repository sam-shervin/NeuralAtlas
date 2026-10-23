/**
 * Neural Atlas colour system.
 *
 * Light, paper-like canvas with a single electric-indigo brand colour.
 * `brand` is what the status bar sits on before the user scrolls, so it
 * must stay dark enough for the white (light-content) system icons.
 */
export const palette = {
  indigo50: '#F1EEFF',
  indigo100: '#E4DEFF',
  indigo200: '#C9BDFF',
  indigo400: '#7A63FF',
  indigo500: '#4A2EFF',
  indigo600: '#3A1FE6',
  indigo700: '#2A12C9',
  indigo900: '#140A5C',

  lime: '#D8FF3D',
  limeSoft: '#F2FFC2',
  coral: '#FF6A47',
  coralSoft: '#FFE4DA',
  mint: '#2FD69A',
  mintSoft: '#D5F7E8',
  sky: '#4DB5FF',
  skySoft: '#DDF0FF',
  lemonSoft: '#F7F6C9',
  lilacSoft: '#ECE6FF',
  rose: '#FF4F8B',

  ink: '#0C0B14',
  ink80: '#2B2A36',
  ink60: '#5B5A68',
  ink40: '#8F8E9B',
  ink20: '#C9C8D1',
  ink10: '#E6E5EA',
  paper: '#F5F4EF',
  paperDeep: '#ECEAE2',
  white: '#FFFFFF',
} as const;

export const colors = {
  brand: palette.indigo500,
  brandDeep: palette.indigo700,
  brandInk: palette.indigo900,
  brandSoft: palette.indigo50,
  accent: palette.lime,

  background: palette.paper,
  surface: palette.white,
  surfaceMuted: palette.paperDeep,
  border: 'rgba(12, 11, 20, 0.08)',
  hairline: 'rgba(12, 11, 20, 0.06)',

  text: palette.ink,
  textSecondary: palette.ink60,
  textTertiary: palette.ink40,
  textOnBrand: palette.white,
  textOnBrandMuted: 'rgba(255, 255, 255, 0.68)',

  positive: palette.mint,
  negative: palette.coral,
  warning: '#FFB020',

  /** What the status bar area turns into once the hero scrolls away. */
  chrome: palette.white,
} as const;

export type ColorToken = keyof typeof colors;
