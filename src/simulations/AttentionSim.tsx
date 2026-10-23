import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Slider } from '@/components/Slider';
import { softmax } from '@/lib/math';
import { colors, fonts, radius, type } from '@/theme';
import { SimProps, simStyles } from './shared';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const TOKENS = [
  'The',
  'cat',
  'sat',
  'on',
  'the',
  'mat',
  'because',
  'it',
  'was',
  'tired',
];
const N = TOKENS.length;

/**
 * Hand-tuned query·key affinities that mimic what a trained coreference /
 * syntax head tends to learn. Unlisted pairs get a small baseline score.
 */
const AFFINITY: Record<string, Record<string, number>> = {
  The: { cat: 2.2, The: 1 },
  cat: { sat: 1.6, The: 1.2, tired: 1.1, cat: 1.2 },
  sat: { cat: 2.4, on: 1.6, mat: 1.4, sat: 0.8 },
  on: { mat: 2.4, sat: 1.6, the: 1.0 },
  the: { mat: 2.4, the: 0.8 },
  mat: { on: 1.8, the: 1.6, sat: 1.2, mat: 1 },
  because: { tired: 1.8, sat: 1.6, was: 1.2 },
  it: { cat: 3.2, mat: 1.4, it: 0.9, tired: 0.8 },
  was: { it: 2.0, tired: 2.2, cat: 1.0 },
  tired: { cat: 2.6, it: 2.3, was: 1.4 },
};

function scores(i: number) {
  const q = TOKENS[i];
  return TOKENS.map(k => AFFINITY[q]?.[k] ?? 0.2);
}

const ROW = 34;

type Weights = {
  from: SharedValue<number[]>;
  to: SharedValue<number[]>;
  t: SharedValue<number>;
};

function weightAt(w: Weights, i: number) {
  'worklet';
  return w.from.value[i] + (w.to.value[i] - w.from.value[i]) * w.t.value;
}

function Arc({
  weights,
  from,
  to,
  width,
  tint,
}: {
  weights: Weights;
  from: number;
  to: number;
  width: number;
  tint: string;
}) {
  const y1 = from * ROW + ROW / 2;
  const y2 = to * ROW + ROW / 2;
  const d = `M0 ${y1} C ${width * 0.5} ${y1}, ${
    width * 0.5
  } ${y2}, ${width} ${y2}`;
  const props = useAnimatedProps(() => {
    const w = weightAt(weights, to);
    return { strokeWidth: 0.5 + w * 14, strokeOpacity: 0.12 + w * 0.88 };
  });
  return (
    <AnimatedPath
      d={d}
      stroke={tint}
      fill="none"
      strokeLinecap="round"
      animatedProps={props}
    />
  );
}

function KeyToken({
  label,
  index,
  weights,
  pct,
  tint,
}: {
  label: string;
  index: number;
  weights: Weights;
  pct: number;
  tint: string;
}) {
  const bar = useAnimatedStyle(() => ({
    width: `${Math.min(100, weightAt(weights, index) * 100)}%`,
  }));
  return (
    <View style={styles.keyRow}>
      <Animated.View style={[styles.keyBar, { backgroundColor: tint }, bar]} />
      <Text style={styles.keyText}>{label}</Text>
      <Text style={[styles.keyPct, { color: tint }]}>{pct}%</Text>
    </View>
  );
}

export function AttentionSim({ width, tint }: SimProps) {
  const [query, setQuery] = React.useState(7); // "it"
  const [temp, setTemp] = React.useState(0.7);

  const probs = softmax(scores(query), temp);

  // Animate from the currently displayed weights to the new softmax output.
  const from = useSharedValue<number[]>(new Array(N).fill(0));
  const to = useSharedValue<number[]>(new Array(N).fill(0));
  const t = useSharedValue(1);
  const weights: Weights = { from, to, t };

  useEffect(() => {
    from.value = from.value.map((f, i) => f + (to.value[i] - f) * t.value);
    to.value = softmax(scores(query), temp);
    t.value = 0;
    t.value = withTiming(1, { duration: 420 });
  }, [query, temp, from, to, t]);

  const colW = 92;
  const arcW = width - colW * 2;
  const top = probs.indexOf(Math.max(...probs));

  return (
    <View style={simStyles.stack}>
      <View style={styles.headRow}>
        <Text style={[styles.colHead, { width: colW }]}>QUERY</Text>
        <Text style={[styles.colHead, styles.right, { width: colW }]}>
          KEYS
        </Text>
      </View>
      <View style={[styles.board, { height: N * ROW }]}>
        <View style={{ width: colW }}>
          {TOKENS.map((tok, i) => {
            const on = i === query;
            return (
              <Pressable
                key={i}
                testID={`attn-token-${i}`}
                onPress={() => setQuery(i)}
                style={[styles.qToken, on && { backgroundColor: tint }]}
              >
                <Text style={[styles.qText, on && styles.qTextOn]}>{tok}</Text>
              </Pressable>
            );
          })}
        </View>
        <Svg width={arcW} height={N * ROW}>
          {TOKENS.map((_, i) => (
            <Arc
              key={i}
              weights={weights}
              from={query}
              to={i}
              width={arcW}
              tint={tint}
            />
          ))}
        </Svg>
        <View style={{ width: colW }}>
          {TOKENS.map((tok, i) => (
            <KeyToken
              key={i}
              label={tok}
              index={i}
              weights={weights}
              pct={Math.round(probs[i] * 100)}
              tint={tint}
            />
          ))}
        </View>
      </View>

      <View style={styles.insight}>
        <Text style={styles.insightText}>
          “
          <Text style={{ color: tint, fontFamily: fonts.semibold }}>
            {TOKENS[query]}
          </Text>
          ” attends most to “
          <Text style={{ color: tint, fontFamily: fonts.semibold }}>
            {TOKENS[top]}
          </Text>
          ” ({Math.round(probs[top] * 100)}%).
        </Text>
      </View>

      <Slider
        label="Softmax temperature"
        value={temp}
        min={0.15}
        max={3}
        onChange={setTemp}
        tint={tint}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', justifyContent: 'space-between' },
  colHead: { ...type.overline, fontSize: 10, color: colors.textTertiary },
  right: { textAlign: 'right' },
  board: { flexDirection: 'row' },
  qToken: {
    height: ROW - 4,
    marginVertical: 2,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  qText: { fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  qTextOn: { color: colors.surface, fontFamily: fonts.semibold },
  keyRow: {
    height: ROW - 4,
    marginVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  keyBar: { position: 'absolute', left: 0, top: 0, bottom: 0, opacity: 0.18 },
  keyText: { fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  keyPct: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  insight: {
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  insightText: { ...type.callout, color: colors.textSecondary },
});
