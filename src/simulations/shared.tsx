import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, type } from '@/theme';

export type SimProps = {
  /** Usable inner width of the simulation card. */
  width: number;
  /** Topic tint, used as the primary accent. */
  tint: string;
};

/** Linear scale helper: maps a domain onto a pixel range. */
export function scale(d0: number, d1: number, r0: number, r1: number) {
  const k = (r1 - r0) / (d1 - d0);
  return (v: number) => r0 + (v - d0) * k;
}

export function Readouts({
  items,
}: {
  items: { label: string; value: string; color?: string }[];
}) {
  return (
    <View style={styles.readouts}>
      {items.map(it => (
        <View key={it.label} style={styles.readout}>
          <Text style={styles.readoutLabel}>{it.label}</Text>
          <Text
            style={[styles.readoutValue, it.color ? { color: it.color } : null]}
          >
            {it.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <View style={styles.toolbar}>{children}</View>;
}

export const simStyles = StyleSheet.create({
  stack: { gap: 16 },
  plot: {
    borderRadius: radius.md,
    backgroundColor: colors.background,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  caption: { ...type.caption, color: colors.textTertiary },
});

const styles = StyleSheet.create({
  readouts: { flexDirection: 'row', gap: 8 },
  readout: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    gap: 2,
  },
  readoutLabel: { ...type.caption, fontSize: 11, color: colors.textTertiary },
  readoutValue: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  toolbar: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
});
