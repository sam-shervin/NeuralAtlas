import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Button } from '@/components/Button';
import { Segmented } from '@/components/Segmented';
import { Slider } from '@/components/Slider';
import { DatasetName, makeDataset, MLP } from '@/lib/nn';
import { colors, palette } from '@/theme';
import { Readouts, scale, SimProps, simStyles, Toolbar } from './shared';

const GRID = 22;
const DOMAIN = 1.15;
const STEPS_PER_FRAME = 6;

const DATASETS = [
  { value: 'xor', label: 'XOR' },
  { value: 'circle', label: 'Circle' },
  { value: 'moons', label: 'Moons' },
  { value: 'spiral', label: 'Spiral' },
] as const;

const WIDTHS = [
  { value: '2', label: '2' },
  { value: '4', label: '4' },
  { value: '8', label: '8' },
  { value: '16', label: '16' },
] as const;

type Width = (typeof WIDTHS)[number]['value'];

export function PlaygroundSim({ width, tint }: SimProps) {
  const [dataset, setDataset] = useState<DatasetName>('circle');
  const [hidden, setHidden] = useState<Width>('8');
  const [lr, setLr] = useState(0.6);
  const [running, setRunning] = useState(false);
  const [, setFrame] = useState(0);

  const data = useMemo(() => makeDataset(dataset, 140, 9), [dataset]);
  const model = useRef(new MLP([2, 8, 8, 1], 4));
  const epoch = useRef(0);
  const losses = useRef<number[]>([]);

  const reset = useCallback(() => {
    const h = Number(hidden);
    model.current = new MLP([2, h, h, 1], 4);
    epoch.current = 0;
    losses.current = [];
    setFrame(f => f + 1);
  }, [hidden]);

  useEffect(() => {
    reset();
  }, [reset, dataset]);

  useEffect(() => {
    if (!running) {
      return;
    }
    let raf = 0;
    let last = 0;
    const tick = (ts: number) => {
      // ~20 fps of rendering, several gradient steps per rendered frame.
      if (ts - last > 48) {
        last = ts;
        let l = 0;
        for (let i = 0; i < STEPS_PER_FRAME; i++) {
          l = model.current.step(data, lr);
        }
        epoch.current += STEPS_PER_FRAME;
        losses.current.push(l);
        if (losses.current.length > 160) {
          losses.current.shift();
        }
        setFrame(f => f + 1);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, data, lr]);

  const size = width;
  const cell = size / GRID;
  const sx = scale(-DOMAIN, DOMAIN, 0, size);
  const sy = scale(-DOMAIN, DOMAIN, size, 0);

  const cells = [];
  for (let gy = 0; gy < GRID; gy++) {
    for (let gx = 0; gx < GRID; gx++) {
      const x = -DOMAIN + ((gx + 0.5) / GRID) * DOMAIN * 2;
      const y = DOMAIN - ((gy + 0.5) / GRID) * DOMAIN * 2;
      const p = model.current.predict(x, y);
      const conf = Math.abs(p - 0.5) * 2;
      cells.push(
        <Rect
          key={gy * GRID + gx}
          x={gx * cell}
          y={gy * cell}
          width={cell + 0.5}
          height={cell + 0.5}
          fill={p > 0.5 ? tint : palette.lime}
          fillOpacity={0.08 + conf * 0.5}
        />,
      );
    }
  }

  const ls = losses.current;
  const sparkH = 56;
  const maxL = Math.max(0.1, ...ls);
  const spark = ls
    .map(
      (l, i) =>
        `${i ? 'L' : 'M'}${((i / 159) * width).toFixed(1)} ${(
          sparkH -
          (l / maxL) * (sparkH - 6) -
          3
        ).toFixed(1)}`,
    )
    .join('');
  const loss = ls.length ? ls[ls.length - 1] : NaN;

  return (
    <View style={simStyles.stack}>
      <Segmented
        options={DATASETS}
        value={dataset as (typeof DATASETS)[number]['value']}
        onChange={setDataset}
        tint={tint}
      />
      <View style={[simStyles.plot, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          {cells}
          {data.map((d, i) => (
            <Circle
              key={i}
              cx={sx(d.x)}
              cy={sy(d.y)}
              r={4.5}
              fill={d.label ? tint : palette.lime}
              stroke={colors.surface}
              strokeWidth={1.5}
            />
          ))}
        </Svg>
      </View>
      <Readouts
        items={[
          { label: 'Epoch', value: String(epoch.current) },
          {
            label: 'Loss',
            value: Number.isNaN(loss) ? '—' : loss.toFixed(3),
            color: tint,
          },
          {
            label: 'Accuracy',
            value: `${Math.round(model.current.accuracy(data) * 100)}%`,
          },
        ]}
      />
      <View style={[simStyles.plot, { width, height: sparkH }]}>
        <Svg width={width} height={sparkH}>
          {spark ? (
            <Path d={spark} stroke={tint} strokeWidth={2.5} fill="none" />
          ) : null}
        </Svg>
      </View>
      <Slider
        label="Learning rate"
        value={lr}
        min={0.05}
        max={2}
        onChange={setLr}
        tint={tint}
      />
      <Segmented
        options={WIDTHS.map(w => ({ ...w, label: `${w.label} units` }))}
        value={hidden}
        onChange={setHidden}
        tint={tint}
      />
      <Toolbar>
        <Button
          testID="playground-train"
          label={running ? 'Pause' : 'Train'}
          icon={running ? 'pause' : 'play'}
          tint={tint}
          onPress={() => setRunning(r => !r)}
        />
        <Button label="Reset" icon="reset" variant="ghost" onPress={reset} />
      </Toolbar>
    </View>
  );
}
