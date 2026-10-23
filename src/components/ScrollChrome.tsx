import React, { PropsWithChildren } from 'react';
import { StatusBarStyle, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';

export const CHROME_BAR_HEIGHT = 52;

type Props = PropsWithChildren<{
  scrollY: SharedValue<number>;
  threshold: number;
  fadeDistance?: number;
  /** Current status bar style, exposed for UI tests (see e2e/). */
  barStyle: StatusBarStyle;
}>;

/**
 * White "top chrome" that sits behind the status bar and a compact header
 * row. Invisible while the hero is on screen; fades + slides in once the
 * hero has scrolled under it.
 */
export function ScrollChrome({
  scrollY,
  threshold,
  fadeDistance = 44,
  barStyle,
  children,
}: Props) {
  const insets = useSafeAreaInsets();

  const backdrop = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [threshold - fadeDistance, threshold],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  const row = useAnimatedStyle(() => {
    const p = interpolate(
      scrollY.value,
      [threshold - fadeDistance * 0.4, threshold + 12],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return { opacity: p, transform: [{ translateY: (1 - p) * 10 }] };
  });

  const hairline = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [threshold, threshold + 40],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <View
      pointerEvents="box-none"
      style={[styles.root, { height: insets.top + CHROME_BAR_HEIGHT }]}
    >
      <Animated.View
        testID="status-bar-scrim"
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]}
      />
      <Animated.View
        pointerEvents="none"
        style={[styles.hairline, hairline]}
      />
      <Animated.View
        pointerEvents="box-none"
        style={[styles.row, { marginTop: insets.top }, row]}
      >
        {children}
      </Animated.View>
      {/* Invisible probe so Appium can assert the active bar style. */}
      <View
        testID="status-bar-probe"
        accessible
        accessibilityLabel={`status-bar:${barStyle}`}
        pointerEvents="none"
        style={styles.probe}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  backdrop: {
    backgroundColor: colors.chrome,
  },
  hairline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  row: {
    height: CHROME_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  probe: {
    position: 'absolute',
    width: 1,
    height: 1,
    left: 0,
    bottom: 0,
    opacity: 0.011,
  },
});
