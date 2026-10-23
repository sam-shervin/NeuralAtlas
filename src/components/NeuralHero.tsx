import React, { useEffect, useMemo } from 'react';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { mulberry32 } from '@/lib/math';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Pt = { x: number; y: number };

type Props = {
  width: number;
  height: number;
  layers?: number[];
  color?: string;
  pulseColor?: string;
  pulses?: number;
  seed?: number;
};

function pointAt(path: number[], segs: number, p: number): [number, number] {
  'worklet';
  const f = p * segs;
  const i = Math.min(segs - 1, Math.floor(f));
  const t = f - i;
  return [
    path[i * 2] + (path[i * 2 + 2] - path[i * 2]) * t,
    path[i * 2 + 1] + (path[i * 2 + 3] - path[i * 2 + 1]) * t,
  ];
}

/** Fade a pulse in at the input layer and out at the output layer. */
function fadeEnds(p: number) {
  'worklet';
  return Math.min(1, p * 8, (1 - p) * 8);
}

function Pulse({
  clock,
  path,
  offset,
  color,
}: {
  clock: SharedValue<number>;
  path: number[]; // flattened [x0,y0,x1,y1,...]
  offset: number;
  color: string;
}) {
  const segs = path.length / 2 - 1;
  const core = useAnimatedProps(() => {
    const p = (clock.value + offset) % 1;
    const [x, y] = pointAt(path, segs, p);
    return { cx: x, cy: y, opacity: fadeEnds(p) };
  });
  const glow = useAnimatedProps(() => {
    const p = (clock.value + offset) % 1;
    const [x, y] = pointAt(path, segs, p);
    return { cx: x, cy: y, opacity: fadeEnds(p) * 0.9 };
  });
  return (
    <>
      <AnimatedCircle r={11} fill="url(#pulseGlow)" animatedProps={glow} />
      <AnimatedCircle r={2.6} fill={color} animatedProps={core} />
    </>
  );
}

function Node({
  clock,
  pt,
  phase,
  color,
}: {
  clock: SharedValue<number>;
  pt: Pt;
  phase: number;
  color: string;
}) {
  const props = useAnimatedProps(() => {
    const s = Math.sin((clock.value * 3 + phase) * Math.PI * 2);
    return { r: 5.2 + s * 1.1, fillOpacity: 0.78 + s * 0.22 };
  });
  return (
    <>
      <Circle cx={pt.x} cy={pt.y} r={11} fill={color} fillOpacity={0.08} />
      <AnimatedCircle cx={pt.x} cy={pt.y} fill={color} animatedProps={props} />
    </>
  );
}

/**
 * Living neural network illustration. Signals travel random paths from
 * the input to the output layer on an endlessly looping clock; all motion
 * runs on the UI thread through animated SVG props.
 */
export function NeuralHero({
  width,
  height,
  layers = [3, 5, 5, 4, 2],
  color = '#FFFFFF',
  pulseColor = '#D8FF3D',
  pulses = 9,
  seed = 7,
}: Props) {
  const clock = useSharedValue(0);

  useEffect(() => {
    clock.value = withRepeat(
      withTiming(1, { duration: 5200, easing: Easing.linear }),
      -1,
    );
  }, [clock]);

  const { nodes, edges, paths } = useMemo(() => {
    const rand = mulberry32(seed);
    const padX = 14;
    const padY = 16;
    const cols = layers.length;
    const n: Pt[][] = layers.map((count, li) => {
      const x = padX + (li / (cols - 1)) * (width - padX * 2);
      return Array.from({ length: count }, (_, ni) => ({
        x,
        y:
          count === 1
            ? height / 2
            : padY + (ni / (count - 1)) * (height - padY * 2),
      }));
    });
    const e: [Pt, Pt][] = [];
    for (let l = 0; l < n.length - 1; l++) {
      for (const a of n[l]) {
        for (const b of n[l + 1]) {
          e.push([a, b]);
        }
      }
    }
    const p = Array.from({ length: pulses }, () => {
      const flat: number[] = [];
      for (const layer of n) {
        const pt = layer[Math.floor(rand() * layer.length)];
        flat.push(pt.x, pt.y);
      }
      return { flat, offset: rand() };
    });
    return { nodes: n, edges: e, paths: p };
  }, [layers, width, height, pulses, seed]);

  return (
    <Svg width={width} height={height}>
      <Defs>
        <RadialGradient id="pulseGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={pulseColor} stopOpacity={0.9} />
          <Stop offset="1" stopColor={pulseColor} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <G>
        {edges.map(([a, b], i) => (
          <Line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={color}
            strokeOpacity={0.16}
            strokeWidth={1}
          />
        ))}
      </G>
      {paths.map((p, i) => (
        <Pulse
          key={i}
          clock={clock}
          path={p.flat}
          offset={p.offset}
          color={pulseColor}
        />
      ))}
      {nodes.flat().map((pt, i) => (
        <Node key={i} clock={clock} pt={pt} phase={i * 0.137} color={color} />
      ))}
    </Svg>
  );
}
