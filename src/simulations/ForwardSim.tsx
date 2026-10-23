import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line } from 'react-native-svg';
import { Button } from '@/components/Button';
import { Slider } from '@/components/Slider';
import { softmax } from '@/lib/math';
import { MLP } from '@/lib/nn';
import { colors, fonts, palette, radius, type } from '@/theme';
import { SimProps, simStyles, Toolbar } from './shared';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const SIZES = [2, 4, 4, 2];
const OUT_LABELS = ['Pass', 'Fail'];

type Pt = { x: number; y: number };

function Spark({
  progress,
  layer,
  a,
  b,
  color,
}: {
  progress: SharedValue<number>;
  layer: number;
  a: Pt;
  b: Pt;
  color: string;
}) {
  const props = useAnimatedProps(() => {
    const t = progress.value - layer;
    const live = t > 0 && t < 1;
    const k = Math.min(1, Math.max(0, t));
    return {
      cx: a.x + (b.x - a.x) * k,
      cy: a.y + (b.y - a.y) * k,
      opacity: live ? 1 : 0,
    };
  });
  return <AnimatedCircle r={3.2} fill={color} animatedProps={props} />;
}

function Neuron({
  progress,
  layer,
  pt,
  value,
  tint,
}: {
  progress: SharedValue<number>;
  layer: number;
  pt: Pt;
  value: number;
  tint: string;
}) {
  const color = value >= 0 ? tint : palette.coral;
  const target = Math.min(1, Math.abs(value));
  const props = useAnimatedProps(() => {
    const reveal = Math.min(1, Math.max(0, (progress.value - layer) * 3));
    return { fillOpacity: 0.08 + reveal * target * 0.92, r: 13 + reveal * 2 };
  });
  return (
    <>
      <Circle
        cx={pt.x}
        cy={pt.y}
        r={17}
        fill={colors.surface}
        stroke={colors.border}
      />
      <AnimatedCircle cx={pt.x} cy={pt.y} fill={color} animatedProps={props} />
    </>
  );
}

export function ForwardSim({ width, tint }: SimProps) {
  // Weights are fixed but chosen so more study + sleep ⇒ "Pass".
  const net = useMemo(() => {
    const m = new MLP(SIZES, 5);
    m.W[2] = [
      [1.4, -0.6, 1.1, 0.7],
      [-1.3, 0.8, -1.0, -0.5],
    ];
    m.W[0] = [
      [1.6, 1.2],
      [-1.4, 0.4],
      [0.9, 1.5],
      [0.3, -1.2],
    ];
    m.b[0] = [-1.2, 0.6, -1.1, 0.2];
    return m;
  }, []);

  const [study, setStudy] = useState(0.7);
  const [sleep, setSleep] = useState(0.4);
  const progress = useSharedValue(0);

  const acts = net.forward([study, sleep]);
  // Show the final layer as logits → softmax rather than sigmoid.
  const logits = net.W[2].map((row, j) =>
    row.reduce((s, w, i) => s + w * acts[2][i], net.b[2][j]),
  );
  const probs = softmax(logits);
  const display = [acts[0], acts[1], acts[2], probs.map(p => p * 2 - 1)];

  const h = 220;
  const layout = useMemo(() => {
    const cols = SIZES.length;
    return SIZES.map((n, l) =>
      Array.from({ length: n }, (_, i) => ({
        x: 22 + (l / (cols - 1)) * (width - 44),
        y: h / 2 + (i - (n - 1) / 2) * 50,
      })),
    );
  }, [width]);

  const fire = () => {
    progress.value = 0;
    progress.value = withTiming(SIZES.length - 0.6, {
      duration: 2200,
      easing: Easing.inOut(Easing.quad),
    });
  };

  useEffect(() => {
    fire();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={simStyles.stack}>
      <View style={[simStyles.plot, { width, height: h }]}>
        <Svg width={width} height={h}>
          {layout.slice(0, -1).map((layer, l) =>
            layer.map((a, i) =>
              layout[l + 1].map((b, j) => {
                const w = net.W[l][j][i];
                return (
                  <Line
                    key={`${l}-${i}-${j}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={w >= 0 ? tint : palette.coral}
                    strokeOpacity={0.18 + Math.min(0.5, Math.abs(w) * 0.25)}
                    strokeWidth={0.6 + Math.abs(w) * 1.4}
                  />
                );
              }),
            ),
          )}
          {layout
            .slice(0, -1)
            .map((layer, l) =>
              layer.map((a, i) =>
                layout[l + 1].map((b, j) => (
                  <Spark
                    key={`s${l}-${i}-${j}`}
                    progress={progress}
                    layer={l}
                    a={a}
                    b={b}
                    color={palette.lime}
                  />
                )),
              ),
            )}
          {layout.map((layer, l) =>
            layer.map((pt, i) => (
              <Neuron
                key={`n${l}-${i}`}
                progress={progress}
                layer={l}
                pt={pt}
                value={display[l][i]}
                tint={tint}
              />
            )),
          )}
        </Svg>
      </View>

      <View style={styles.outputs}>
        {probs.map((p, i) => (
          <View key={OUT_LABELS[i]} style={styles.output}>
            <View style={styles.outputHead}>
              <Text style={styles.outputLabel}>{OUT_LABELS[i]}</Text>
              <Text
                style={[
                  styles.outputValue,
                  { color: i === 0 ? tint : palette.coral },
                ]}
              >
                {(p * 100).toFixed(1)}%
              </Text>
            </View>
            <View style={styles.bar}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${p * 100}%`,
                    backgroundColor: i === 0 ? tint : palette.coral,
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>

      <Slider
        label="x₁ · hours studied (scaled)"
        value={study}
        min={0}
        max={1}
        onChange={setStudy}
        tint={tint}
      />
      <Slider
        label="x₂ · hours slept (scaled)"
        value={sleep}
        min={0}
        max={1}
        onChange={setSleep}
        tint={tint}
      />
      <Toolbar>
        <Button
          testID="forward-fire"
          label="Propagate"
          icon="play"
          tint={tint}
          onPress={fire}
        />
      </Toolbar>
    </View>
  );
}

const styles = StyleSheet.create({
  outputs: { flexDirection: 'row', gap: 10 },
  output: {
    flex: 1,
    gap: 6,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  outputHead: { flexDirection: 'row', justifyContent: 'space-between' },
  outputLabel: { ...type.callout, color: colors.textSecondary },
  outputValue: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  bar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  barFill: { height: 6, borderRadius: 3 },
});
