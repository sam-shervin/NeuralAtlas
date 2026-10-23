import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Segmented } from '@/components/Segmented';
import { ActivationName, activations } from '@/lib/math';
import { colors, palette } from '@/theme';
import { Readouts, SimProps, simStyles } from './shared';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedLine = Animated.createAnimatedComponent(Line);

const N = 90;
const X0 = -4;
const X1 = 4;
const Y0 = -1.4;
const Y1 = 3.2;

const OPTIONS = (Object.keys(activations) as ActivationName[]).map(k => ({
  value: k,
  label: activations[k].label,
}));

function sample(fn: (x: number) => number) {
  return Array.from({ length: N }, (_, i) =>
    fn(X0 + ((X1 - X0) * i) / (N - 1)),
  );
}

function buildPath(ys: number[], w: number, h: number) {
  'worklet';
  let d = '';
  for (let i = 0; i < ys.length; i++) {
    const px = (i / (ys.length - 1)) * w;
    const y = Math.max(Y0 - 1, Math.min(Y1 + 1, ys[i]));
    const py = h - ((y - Y0) / (Y1 - Y0)) * h;
    d += `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return d;
}

function lerpArrays(a: number[], b: number[], t: number) {
  'worklet';
  const out = new Array(a.length);
  for (let i = 0; i < a.length; i++) {
    out[i] = a[i] + (b[i] - a[i]) * t;
  }
  return out;
}

export function ActivationSim({ width, tint }: SimProps) {
  const [fn, setFn] = useState<ActivationName>('relu');
  const [probe, setProbe] = useState(1);
  const h = Math.round(width * 0.72);

  const curves = useMemo(() => {
    const out = {} as Record<ActivationName, { f: number[]; df: number[] }>;
    for (const k of Object.keys(activations) as ActivationName[]) {
      out[k] = { f: sample(activations[k].f), df: sample(activations[k].df) };
    }
    return out;
  }, []);

  const fromF = useSharedValue(curves.relu.f);
  const toF = useSharedValue(curves.relu.f);
  const fromD = useSharedValue(curves.relu.df);
  const toD = useSharedValue(curves.relu.df);
  const t = useSharedValue(1);
  const px = useSharedValue(((1 - X0) / (X1 - X0)) * width);

  useEffect(() => {
    // Start the morph from wherever the curve currently is.
    fromF.value = lerpArrays(fromF.value, toF.value, t.value);
    fromD.value = lerpArrays(fromD.value, toD.value, t.value);
    toF.value = curves[fn].f;
    toD.value = curves[fn].df;
    t.value = 0;
    t.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.exp) });
  }, [fn, curves, fromF, toF, fromD, toD, t]);

  const fProps = useAnimatedProps(() => ({
    d: buildPath(lerpArrays(fromF.value, toF.value, t.value), width, h),
  }));
  const dProps = useAnimatedProps(() => ({
    d: buildPath(lerpArrays(fromD.value, toD.value, t.value), width, h),
  }));

  const yAt = (arrA: number[], arrB: number[], tt: number, x: number) => {
    'worklet';
    const f = (x / width) * (N - 1);
    const i = Math.max(0, Math.min(N - 2, Math.floor(f)));
    const k = f - i;
    const a = arrA[i] + (arrB[i] - arrA[i]) * tt;
    const b = arrA[i + 1] + (arrB[i + 1] - arrA[i + 1]) * tt;
    const y = a + (b - a) * k;
    return h - ((y - Y0) / (Y1 - Y0)) * h;
  };

  const dot = useAnimatedProps(() => ({
    cx: px.value,
    cy: yAt(fromF.value, toF.value, t.value, px.value),
  }));
  const dDot = useAnimatedProps(() => ({
    cx: px.value,
    cy: yAt(fromD.value, toD.value, t.value, px.value),
  }));
  const guide = useAnimatedProps(() => ({ x1: px.value, x2: px.value }));

  const setFromPx = (x: number) => setProbe(X0 + (x / width) * (X1 - X0));
  const pan = Gesture.Pan()
    .minDistance(0)
    .activeOffsetX([-2, 2])
    .failOffsetY([-12, 12])
    .onBegin(e => {
      px.value = Math.max(0, Math.min(width, e.x));
      scheduleOnRN(setFromPx, px.value);
    })
    .onUpdate(e => {
      px.value = Math.max(0, Math.min(width, e.x));
      scheduleOnRN(setFromPx, px.value);
    });

  const zeroY = h - ((0 - Y0) / (Y1 - Y0)) * h;
  const zeroX = ((0 - X0) / (X1 - X0)) * width;
  const a = activations[fn];

  return (
    <View style={simStyles.stack}>
      <Segmented options={OPTIONS} value={fn} onChange={setFn} tint={tint} />
      <GestureDetector gesture={pan}>
        <View style={[simStyles.plot, { width, height: h }]}>
          <Svg width={width} height={h}>
            {Array.from({ length: 9 }, (_, i) => (
              <Line
                key={i}
                x1={(i / 8) * width}
                x2={(i / 8) * width}
                y1={0}
                y2={h}
                stroke={colors.hairline}
              />
            ))}
            <Line
              x1={0}
              x2={width}
              y1={zeroY}
              y2={zeroY}
              stroke={palette.ink20}
            />
            <Line x1={zeroX} x2={zeroX} y1={0} y2={h} stroke={palette.ink20} />
            <AnimatedPath
              animatedProps={dProps}
              stroke={palette.coral}
              strokeWidth={2}
              strokeDasharray="6 5"
              fill="none"
            />
            <AnimatedPath
              animatedProps={fProps}
              stroke={tint}
              strokeWidth={3.5}
              fill="none"
            />
            <AnimatedLine
              animatedProps={guide}
              y1={0}
              y2={h}
              stroke={colors.text}
              strokeOpacity={0.25}
            />
            <AnimatedCircle animatedProps={dDot} r={5} fill={palette.coral} />
            <AnimatedCircle
              animatedProps={dot}
              r={8}
              fill={tint}
              stroke={colors.surface}
              strokeWidth={3}
            />
          </Svg>
        </View>
      </GestureDetector>
      <Readouts
        items={[
          { label: 'x', value: probe.toFixed(2) },
          { label: 'f(x)', value: a.f(probe).toFixed(3), color: tint },
          {
            label: 'f′(x)',
            value: a.df(probe).toFixed(3),
            color: palette.coral,
          },
        ]}
      />
    </View>
  );
}
