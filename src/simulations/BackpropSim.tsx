import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { Button } from '@/components/Button';
import { sigmoid } from '@/lib/math';
import { colors, fonts, palette, radius, type } from '@/theme';
import { SimProps, simStyles, Toolbar } from './shared';

const AnimatedLine = Animated.createAnimatedComponent(Line);

const X = 1.5;
const TARGET = 1;
const LR = 0.8;

type NodeId = 'x' | 'w' | 'b' | 'mul' | 'add' | 'sig' | 'loss';

/** Which edge lights up at each step, and the explanation shown. */
const STEPS: { edge?: [NodeId, NodeId]; back?: boolean; text: string }[] = [
  {
    text: 'Ready. The forward pass computes the prediction one node at a time.',
  },
  { edge: ['w', 'mul'], text: 'Multiply: z₁ = w · x' },
  { edge: ['mul', 'add'], text: 'Add the bias: z = z₁ + b' },
  { edge: ['add', 'sig'], text: 'Squash: ŷ = σ(z)' },
  { edge: ['sig', 'loss'], text: 'Score it: L = (ŷ − y)²  with target y = 1' },
  {
    edge: ['sig', 'loss'],
    back: true,
    text: 'Backward starts at the loss: ∂L/∂ŷ = 2(ŷ − y)',
  },
  {
    edge: ['add', 'sig'],
    back: true,
    text: 'Through the sigmoid: ∂L/∂z = ∂L/∂ŷ · σ(z)(1 − σ(z))',
  },
  {
    edge: ['mul', 'add'],
    back: true,
    text: 'Addition passes the gradient through: ∂L/∂b = ∂L/∂z₁ = ∂L/∂z',
  },
  {
    edge: ['w', 'mul'],
    back: true,
    text: 'Multiplication swaps in the other input: ∂L/∂w = ∂L/∂z₁ · x',
  },
];

export function BackpropSim({ width, tint }: SimProps) {
  const [w, setW] = useState(-0.4);
  const [b, setB] = useState(0.1);
  const [step, setStep] = useState(0);
  const [history, setHistory] = useState<number[]>([]);

  const z1 = w * X;
  const z = z1 + b;
  const yhat = sigmoid(z);
  const L = (yhat - TARGET) ** 2;
  const dY = 2 * (yhat - TARGET);
  const dZ = dY * yhat * (1 - yhat);
  const dW = dZ * X;
  const dB = dZ;

  const flow = useSharedValue(0);
  useEffect(() => {
    flow.value = withRepeat(
      withTiming(1, { duration: 700, easing: Easing.linear }),
      -1,
    );
  }, [flow]);
  const dashForward = useAnimatedProps(() => ({
    strokeDashoffset: -flow.value * 14,
  }));
  const dashBack = useAnimatedProps(() => ({
    strokeDashoffset: flow.value * 14,
  }));

  const h = 230;
  const col = (i: number) => 26 + (i / 4) * (width - 52);
  const pos: Record<NodeId, { x: number; y: number; label: string }> = {
    x: { x: col(0), y: 46, label: 'x' },
    w: { x: col(0), y: 115, label: 'w' },
    b: { x: col(0), y: 184, label: 'b' },
    mul: { x: col(1), y: 80, label: '×' },
    add: { x: col(2), y: 115, label: '+' },
    sig: { x: col(3), y: 115, label: 'σ' },
    loss: { x: col(4), y: 115, label: 'L' },
  };
  const edges: [NodeId, NodeId][] = [
    ['x', 'mul'],
    ['w', 'mul'],
    ['mul', 'add'],
    ['b', 'add'],
    ['add', 'sig'],
    ['sig', 'loss'],
  ];

  const fwd = (s: number) => step >= s;
  const bwd = (s: number) => step >= s;
  const values: Partial<Record<NodeId, { v?: string; g?: string }>> = {
    x: { v: X.toFixed(2) },
    w: { v: w.toFixed(2), g: bwd(8) ? dW.toFixed(3) : undefined },
    b: { v: b.toFixed(2), g: bwd(7) ? dB.toFixed(3) : undefined },
    mul: {
      v: fwd(1) ? z1.toFixed(2) : undefined,
      g: bwd(7) ? dZ.toFixed(3) : undefined,
    },
    add: {
      v: fwd(2) ? z.toFixed(2) : undefined,
      g: bwd(6) ? dZ.toFixed(3) : undefined,
    },
    sig: {
      v: fwd(3) ? yhat.toFixed(3) : undefined,
      g: bwd(5) ? dY.toFixed(3) : undefined,
    },
    loss: { v: fwd(4) ? L.toFixed(3) : undefined, g: bwd(5) ? '1' : undefined },
  };

  const current = STEPS[step];
  const isActive = (e: [NodeId, NodeId]) =>
    current.edge &&
    ((current.edge[0] === e[0] && current.edge[1] === e[1]) ||
      // x and b light up alongside w and the add node.
      (current.edge[1] === e[1] && (e[0] === 'x' || e[0] === 'b')));

  const update = () => {
    setHistory(hs => [...hs.slice(-23), L]);
    setW(v => v - LR * dW);
    setB(v => v - LR * dB);
    setStep(0);
  };

  const maxH = Math.max(0.3, ...history);

  return (
    <View style={simStyles.stack}>
      <View style={[simStyles.plot, { width, height: h }]}>
        <Svg width={width} height={h}>
          {edges.map(e => {
            const a = pos[e[0]];
            const c = pos[e[1]];
            const active = isActive(e);
            return (
              <React.Fragment key={e.join()}>
                <Line
                  x1={a.x}
                  y1={a.y}
                  x2={c.x}
                  y2={c.y}
                  stroke={colors.border}
                  strokeWidth={2}
                />
                {active && (
                  <AnimatedLine
                    x1={a.x}
                    y1={a.y}
                    x2={c.x}
                    y2={c.y}
                    stroke={current.back ? palette.coral : tint}
                    strokeWidth={3.5}
                    strokeDasharray="8 6"
                    animatedProps={current.back ? dashBack : dashForward}
                  />
                )}
              </React.Fragment>
            );
          })}
          {(Object.keys(pos) as NodeId[]).map(id => {
            const p = pos[id];
            const v = values[id];
            const op =
              id === 'mul' || id === 'add' || id === 'sig' || id === 'loss';
            return (
              <React.Fragment key={id}>
                <Circle
                  cx={p.x}
                  cy={p.y}
                  r={18}
                  fill={op ? tint : colors.surface}
                  stroke={op ? tint : colors.text}
                  strokeWidth={1.5}
                />
                <SvgText
                  x={p.x}
                  y={p.y + 6}
                  fontSize={17}
                  fontFamily={fonts.semibold}
                  textAnchor="middle"
                  fill={op ? colors.surface : colors.text}
                >
                  {p.label}
                </SvgText>
                {v?.v !== undefined && (
                  <SvgText
                    x={p.x}
                    y={p.y - 25}
                    fontSize={11}
                    fontFamily={fonts.semibold}
                    textAnchor="middle"
                    fill={colors.text}
                  >
                    {v.v}
                  </SvgText>
                )}
                {v?.g !== undefined && (
                  <>
                    <Rect
                      x={p.x - 26}
                      y={p.y + 23}
                      width={52}
                      height={17}
                      rx={8.5}
                      fill={palette.coralSoft}
                    />
                    <SvgText
                      x={p.x}
                      y={p.y + 35.5}
                      fontSize={10.5}
                      fontFamily={fonts.semibold}
                      textAnchor="middle"
                      fill={palette.coral}
                    >
                      {v.g}
                    </SvgText>
                  </>
                )}
              </React.Fragment>
            );
          })}
        </Svg>
      </View>

      <Animated.View
        key={step}
        entering={FadeIn.duration(250)}
        exiting={FadeOut.duration(120)}
        style={[
          styles.explain,
          { borderLeftColor: current.back ? palette.coral : tint },
        ]}
      >
        <Text style={styles.explainStep}>
          {step === 0
            ? 'START'
            : current.back
            ? `BACKWARD · ${step - 4}/4`
            : `FORWARD · ${step}/4`}
        </Text>
        <Text style={styles.explainText}>{current.text}</Text>
      </Animated.View>

      <View style={styles.history}>
        <Text style={simStyles.caption}>Loss after each update</Text>
        <View style={styles.bars}>
          {history.length === 0 && (
            <Text style={simStyles.caption}>Run a full step, then Update.</Text>
          )}
          {history.map((v, i) => (
            <View
              key={i}
              style={[
                styles.historyBar,
                { height: 4 + (v / maxH) * 44, backgroundColor: tint },
              ]}
            />
          ))}
        </View>
      </View>

      <Toolbar>
        <Button
          testID="backprop-step"
          label={step < STEPS.length - 1 ? 'Step' : 'Done'}
          icon="step"
          tint={tint}
          onPress={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
        />
        <Button
          testID="backprop-update"
          label="Update w, b"
          icon="arrow-right"
          variant="ghost"
          onPress={() => {
            if (step < STEPS.length - 1) {
              setStep(STEPS.length - 1);
              return;
            }
            update();
          }}
        />
      </Toolbar>
    </View>
  );
}

const styles = StyleSheet.create({
  explain: {
    borderLeftWidth: 3,
    paddingLeft: 12,
    paddingVertical: 4,
    gap: 4,
    minHeight: 58,
  },
  explainStep: { ...type.overline, fontSize: 10, color: colors.textTertiary },
  explainText: { ...type.bodyMedium, color: colors.text },
  history: {
    gap: 8,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 50 },
  historyBar: { width: 8, borderRadius: 3 },
});
