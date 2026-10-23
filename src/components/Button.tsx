import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '@/theme';
import { Icon, IconName } from './Icon';
import { PressableScale } from './PressableScale';

type Props = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'solid' | 'ghost';
  tint?: string;
  testID?: string;
  compact?: boolean;
};

export function Button({
  label,
  onPress,
  icon,
  variant = 'solid',
  tint = colors.text,
  testID,
  compact,
}: Props) {
  const solid = variant === 'solid';
  const fg = solid ? colors.surface : tint;
  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.base,
        compact && styles.compact,
        solid ? { backgroundColor: tint } : styles.ghost,
      ]}
    >
      <View style={styles.inner}>
        {icon && <Icon name={icon} size={16} color={fg} />}
        <Text style={[styles.label, { color: fg }]}>{label}</Text>
      </View>
    </PressableScale>
  );
}

/** Round icon-only button used on heroes (glassy) and chrome bars. */
export function IconButton({
  icon,
  onPress,
  tone = 'glass',
  accessibilityLabel,
  testID,
}: {
  icon: IconName;
  onPress: () => void;
  tone?: 'glass' | 'plain';
  accessibilityLabel: string;
  testID?: string;
}) {
  const glass = tone === 'glass';
  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      pressedScale={0.88}
      style={[styles.icon, glass ? styles.iconGlass : styles.iconPlain]}
    >
      <Icon
        name={icon}
        size={20}
        color={glass ? colors.surface : colors.text}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  compact: { height: 40, paddingHorizontal: 16 },
  ghost: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: { fontFamily: fonts.semibold, fontSize: 15, letterSpacing: -0.2 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGlass: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  iconPlain: { backgroundColor: colors.surfaceMuted },
});
