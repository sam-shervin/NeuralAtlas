import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';
import { Button } from '@/components/Button';
import { Slider } from '@/components/Slider';
import { makeDataset } from '@/lib/nn';
import { colors, palette } from '@/theme';
import { Readouts, scale, SimProps, simStyles, Toolbar } from './shared';

const DOMAIN = 1.3;
type P = [number, number];

/** Sutherland–Hodgman clip of the plot square against w·x + b ≥ 0. */
function halfPlane(w1: number, w2: number, b: number): P[] {
  const square: P[] = [
    [-DOMAIN, -DOMAIN],
    [DOMAIN, -DOMAIN],
    [DOMAIN, DOMAIN],
    [-DOMAIN, DOMAIN],
  ];
  const f = ([x, y]: P) => w1 * x + w2 * y + b;
  const out: P[] = [];
  for (let i = 0; i < square.length; i++) {
    const a = square[i];
    const c = square[(i + 1) % square.length];
    const fa = f(a);
    const fc = f(c);
    if (fa >= 0) {
      out.push(a);
    }
    if (fa >= 0 !== fc >= 0) {
      const t = fa / (fa - fc);
      out.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]);
    }
  }
  return out;
}

export function PerceptronSim({ width, tint }: SimProps) {
  const data = useMemo(() => makeDataset('linear', 40, 11), []);
  const [w1, setW1] = useState(-0.6);
  const [w2, setW2] = useState(1.4);
  const [b, setB] = useState(0.8);
  const [learning, setLearning] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const cursor = useRef(0);

  const size = width;
  const sx = scale(-DOMAIN, DOMAIN, 0, size);
  const sy = scale(-DOMAIN, DOMAIN, size, 0);

  const predict = (x: number, y: number) => (w1 * x + w2 * y + b >= 0 ? 1 : 0);
  const correct = data.filter(d => predict(d.x, d.y) === d.label).length;

  // Perceptron learning rule, one misclassified point per tick.
  useEffect(() => {
    if (!learning) {
      return;
    }
    const id = setInterval(() => {
      let found = -1;
      for (let k = 0; k < data.length; k++) {
        const i = (cursor.current + k) % data.length;
        const d = data[i];
        if ((w1 * d.x + w2 * d.y + b >= 0 ? 1 : 0) !== d.label) {
          found = i;
          break;
        }
      }
      if (found < 0) {
        setLearning(false);
        setFocus(null);
        return;
      }
      cursor.current = found + 1;
      const d = data[found];
      const err = d.label - (w1 * d.x + w2 * d.y + b >= 0 ? 1 : 0);
      const lr = 0.5;
      setFocus(found);
      setW1(v => v + lr * err * d.x);
      setW2(v => v + lr * err * d.y);
      setB(v => v + lr * err);
    }, 380);
    return () => clearInterval(id);
  }, [learning, data, w1, w2, b]);

  const region = halfPlane(w1, w2, b);
  const norm = Math.hypot(w1, w2) || 1;

  // Two far-apart points on the decision line.
  let line: [P, P] | null = null;
  if (Math.abs(w2) > 1e-6 || Math.abs(w1) > 1e-6) {
    if (Math.abs(w2) >= Math.abs(w1)) {
      const y = (x: number) => -(w1 * x + b) / w2;
      line = [
        [-3, y(-3)],
        [3, y(3)],
      ];
    } else {
      const x = (y: number) => -(w2 * y + b) / w1;
      line = [
        [x(-3), -3],
        [x(3), 3],
      ];
    }
  }

  return (
    <View style={simStyles.stack}>
      <View style={[simStyles.plot, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          {region.length > 2 && (
            <Polygon
              points={region.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')}
              fill={tint}
              fillOpacity={0.1}
            />
          )}
          <Line x1={sx(0)} y1={0} x2={sx(0)} y2={size} stroke={colors.border} />
          <Line x1={0} y1={sy(0)} x2={size} y2={sy(0)} stroke={colors.border} />
          {line && (
            <Line
              x1={sx(line[0][0])}
              y1={sy(line[0][1])}
              x2={sx(line[1][0])}
              y2={sy(line[1][1])}
              stroke={tint}
              strokeWidth={3}
            />
          )}
          {/* Weight vector: always perpendicular to the boundary. */}
          <Line
            x1={sx(0)}
            y1={sy(0)}
            x2={sx((w1 / norm) * 0.5)}
            y2={sy((w2 / norm) * 0.5)}
            stroke={colors.text}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          <Circle
            cx={sx((w1 / norm) * 0.5)}
            cy={sy((w2 / norm) * 0.5)}
            r={4}
            fill={colors.text}
          />
          {data.map((d, i) => {
            const wrong = predict(d.x, d.y) !== d.label;
            return (
              <Circle
                key={i}
                cx={sx(d.x)}
                cy={sy(d.y)}
                r={i === focus ? 9 : 6}
                fill={d.label ? tint : palette.lime}
                stroke={wrong ? palette.coral : colors.surface}
                strokeWidth={wrong ? 3 : 1.5}
              />
            );
          })}
        </Svg>
      </View>

      <Readouts
        items={[
          {
            label: 'Accuracy',
            value: `${Math.round((correct / data.length) * 100)}%`,
            color: tint,
          },
          { label: 'Misclassified', value: String(data.length - correct) },
          { label: '|w|', value: norm.toFixed(2) },
        ]}
      />

      <Slider
        label="Weight w₁"
        value={w1}
        min={-3}
        max={3}
        onChange={setW1}
        tint={tint}
      />
      <Slider
        label="Weight w₂"
        value={w2}
        min={-3}
        max={3}
        onChange={setW2}
        tint={tint}
      />
      <Slider
        label="Bias b"
        value={b}
        min={-3}
        max={3}
        onChange={setB}
        tint={tint}
      />

      <Toolbar>
        <Button
          testID="perceptron-learn"
          label={learning ? 'Learning…' : 'Learn'}
          icon={learning ? 'pause' : 'play'}
          tint={tint}
          onPress={() => setLearning(l => !l)}
        />
        <Button
          label="Scramble"
          icon="reset"
          variant="ghost"
          onPress={() => {
            setLearning(false);
            setFocus(null);
            setW1(Math.random() * 4 - 2);
            setW2(Math.random() * 4 - 2);
            setB(Math.random() * 2 - 1);
          }}
        />
      </Toolbar>
    </View>
  );
}
