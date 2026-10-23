import { TextStyle } from 'react-native';

export const fonts = {
  serif: 'InstrumentSerif-Regular',
  serifItalic: 'InstrumentSerif-Italic',
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
} as const;

/**
 * Instrument Serif's natural line box is 1.3em with ascenders up to 0.99em.
 * iOS trims a too-small lineHeight from the *top*, so anything under ~1.15em
 * clips the tops of capitals and ascenders. 1.2em is the safe minimum.
 */
export const serifLine = (size: number) => Math.round(size * 1.2);

const tabular: TextStyle['fontVariant'] = ['tabular-nums'];

export const type = {
  display: {
    fontFamily: fonts.serif,
    fontSize: 52,
    lineHeight: serifLine(52),
    letterSpacing: -1.2,
  },
  displayItalic: {
    fontFamily: fonts.serifItalic,
    fontSize: 52,
    lineHeight: serifLine(52),
    letterSpacing: -1.2,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: serifLine(34),
    letterSpacing: -0.6,
  },
  heading: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.4,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.1,
  },
  bodyMedium: {
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  callout: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  overline: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  number: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 20,
    fontVariant: tabular,
  },
  bigNumber: {
    fontFamily: fonts.serif,
    fontSize: 44,
    lineHeight: serifLine(44),
    letterSpacing: -1,
    fontVariant: tabular,
  },
} satisfies Record<string, TextStyle>;
