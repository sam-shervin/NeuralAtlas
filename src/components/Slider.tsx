import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { colors, fonts, radius, springs, type } from '@/theme';

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  tint?: string;
  testID?: string;
};

const KNOB = 26;

/** Gesture-driven slider; the knob tracks the finger on the UI thread. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 0,
  onChange,
  format = v => v.toFixed(2),
  tint = colors.brand,
  testID,
}: Props) {
  const width = useSharedValue(0);
  const progress = useSharedValue((value - min) / (max - min));
  const active = useSharedValue(0);
  const dragging = useSharedValue(false);

  useEffect(() => {
    if (!dragging.value) {
      progress.value = withSpring((value - min) / (max - min), springs.snappy);
    }
  }, [value, min, max, progress, dragging]);

  const update = (x: number) => {
    'worklet';
    if (width.value <= 0) {
      return;
    }
    const p = Math.min(1, Math.max(0, x / width.value));
    let v = min + p * (max - min);
    if (step > 0) {
      v = Math.round(v / step) * step;
    }
    progress.value = (v - min) / (max - min);
    scheduleOnRN(onChange, v);
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .failOffsetY([-14, 14])
    .onBegin(e => {
      dragging.value = true;
      active.value = withSpring(1, springs.snappy);
      update(e.x - KNOB / 2);
    })
    .onUpdate(e => update(e.x - KNOB / 2))
    .onFinalize(() => {
      dragging.value = false;
      active.value = withSpring(0, springs.bouncy);
    });

  const fill = useAnimatedStyle(() => ({
    width: progress.value * width.value + KNOB / 2,
  }));
  const knob = useAnimatedStyle(() => ({
    transform: [
      { translateX: progress.value * width.value },
      { scale: 1 + active.value * 0.18 },
    ],
  }));
  const halo = useAnimatedStyle(() => ({
    opacity: active.value * 0.22,
    transform: [
      { translateX: progress.value * width.value },
      { scale: 1 + active.value * 0.9 },
    ],
  }));

  return (
    <View style={styles.root} testID={testID}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, { color: tint }]}>{format(value)}</Text>
      </View>
      <GestureDetector gesture={pan}>
        <View
          style={styles.hit}
          onLayout={e => {
            width.value = e.nativeEvent.layout.width - KNOB;
          }}
        >
          <View style={styles.track} />
          <Animated.View
            style={[styles.fill, { backgroundColor: tint }, fill]}
          />
          <Animated.View
            style={[styles.halo, { backgroundColor: tint }, halo]}
          />
          <Animated.View style={[styles.knob, { borderColor: tint }, knob]} />
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 6 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  label: { ...type.callout, color: colors.textSecondary },
  value: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  hit: { height: 34, justifyContent: 'center' },
  track: {
    position: 'absolute',
    left: KNOB / 2,
    right: KNOB / 2,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  fill: {
    position: 'absolute',
    left: 0,
    height: 6,
    borderRadius: radius.pill,
  },
  halo: {
    position: 'absolute',
    left: 0,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
  },
  knob: {
    position: 'absolute',
    left: 0,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: colors.surface,
    borderWidth: 3,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
});
