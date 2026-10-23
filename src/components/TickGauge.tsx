import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { colors, palette, serifLine, type } from '@/theme';

const AnimatedLine = Animated.createAnimatedComponent(Line);

type Props = {
  value: number; // 0..1
  size?: number;
  ticks?: number;
  tint?: string;
  label?: string;
};

function Tick({
  i,
  ticks,
  size,
  progress,
  tint,
}: {
  i: number;
  ticks: number;
  size: number;
  progress: SharedValue<number>;
  tint: string;
}) {
  const a = (i / ticks) * Math.PI * 2 - Math.PI / 2;
  const r1 = size / 2 - 2;
  const r0 = r1 - (i % 5 === 0 ? 12 : 8);
  const c = size / 2;
  const props = useAnimatedProps(() => {
    const on = progress.value * ticks > i;
    return { stroke: on ? tint : palette.ink10 };
  });
  return (
    <AnimatedLine
      x1={c + Math.cos(a) * r0}
      y1={c + Math.sin(a) * r0}
      x2={c + Math.cos(a) * r1}
      y2={c + Math.sin(a) * r1}
      strokeWidth={2}
      strokeLinecap="round"
      animatedProps={props}
    />
  );
}

/** Radial tick gauge that "fills" tick by tick on mount. */
export function TickGauge({
  value,
  size = 120,
  ticks = 60,
  tint = colors.brand,
  label,
}: Props) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(
      350,
      withTiming(value, { duration: 1400, easing: Easing.out(Easing.cubic) }),
    );
  }, [value, progress]);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {Array.from({ length: ticks }, (_, i) => (
          <Tick
            key={i}
            i={i}
            ticks={ticks}
            size={size}
            progress={progress}
            tint={tint}
          />
        ))}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={styles.value}>
          {Math.round(value * 100)}
          <Text style={styles.pct}>%</Text>
        </Text>
        {label ? <Text style={styles.label}>{label}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  value: {
    ...type.bigNumber,
    fontSize: 34,
    lineHeight: serifLine(34),
    color: colors.text,
  },
  pct: { fontSize: 18 },
  label: { ...type.caption, color: colors.textTertiary },
});
