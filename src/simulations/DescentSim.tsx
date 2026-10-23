import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Button } from '@/components/Button';
import { Segmented } from '@/components/Segmented';
import { Slider } from '@/components/Slider';
import { colors, fonts, palette, radius } from '@/theme';
import { Readouts, scale, SimProps, simStyles, Toolbar } from './shared';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// A double-well loss: shallow local minimum on the right, global on the left.
const loss = (w: number) => 0.15 * w ** 4 - 0.9 * w ** 2 + 0.35 * w + 2;
const grad = (w: number) => 0.6 * w ** 3 - 1.8 * w + 0.35;
const W0 = -3.2;
const W1 = 3.2;
const L0 = -0.3;
const L1 = 4.6;
const START = 2.8;

type Mode = 'plain' | 'momentum';
const MODES = [
  { value: 'plain', label: 'Plain GD' },
  { value: 'momentum', label: 'Momentum 0.9' },
] as const;

export function DescentSim({ width, tint }: SimProps) {
  const h = Math.round(width * 0.66);
  const sx = useMemo(() => scale(W0, W1, 0, width), [width]);
  const sy = useMemo(() => scale(L0, L1, h, 0), [h]);

  const [lr, setLr] = useState(0.08);
  const [mode, setMode] = useState<Mode>('plain');
  const [w, setW] = useState(START);
  const [steps, setSteps] = useState(0);
  const [trail, setTrail] = useState<number[]>([START]);
  const [running, setRunning] = useState(false);
  const [diverged, setDiverged] = useState(false);
  const v = useRef(0);
  const wRef = useRef(START);

  const bx = useSharedValue(sx(START));
  const by = useSharedValue(sy(loss(START)));

  useEffect(() => {
    bx.value = withSpring(sx(Math.max(W0, Math.min(W1, w))), {
      damping: 16,
      stiffness: 180,
    });
    by.value = withSpring(sy(Math.min(L1 + 2, loss(w))), {
      damping: 16,
      stiffness: 180,
    });
  }, [w, sx, sy, bx, by]);

  useEffect(() => {
    if (!running) {
      return;
    }
    const id = setInterval(() => {
      const cur = wRef.current;
      const g = grad(cur);
      v.current = mode === 'momentum' ? 0.9 * v.current + g : g;
      const next = cur - lr * v.current;
      if (!Number.isFinite(next) || Math.abs(next) > 6) {
        setRunning(false);
        setDiverged(true);
        return;
      }
      wRef.current = next;
      setW(next);
      setTrail(t => [...t.slice(-40), next]);
      setSteps(n => n + 1);
      if (Math.abs(next - cur) < 1e-4 && Math.abs(g) < 1e-3) {
        setRunning(false);
      }
    }, 90);
    return () => clearInterval(id);
  }, [running, lr, mode]);

  const reset = (start = START) => {
    setRunning(false);
    setDiverged(false);
    v.current = 0;
    wRef.current = start;
    setW(start);
    setSteps(0);
    setTrail([start]);
  };

  // Drag the ball to choose a starting point.
  const place = (px: number) => reset(W0 + (px / width) * (W1 - W0));
  const pan = Gesture.Pan()
    .minDistance(0)
    .activeOffsetX([-3, 3])
    .failOffsetY([-12, 12])
    .onUpdate(e => {
      const x = Math.max(4, Math.min(width - 4, e.x));
      scheduleOnRN(place, x);
    });

  const curve = useMemo(() => {
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const ww = W0 + ((W1 - W0) * i) / 120;
      d += `${i ? 'L' : 'M'}${sx(ww).toFixed(1)} ${sy(loss(ww)).toFixed(1)}`;
    }
    return d;
  }, [sx, sy]);

  const fill = `${curve}L${width} ${h}L0 ${h}Z`;
  const slope = grad(w);
  const tan = 0.6;
  const ball = useAnimatedProps(() => ({ cx: bx.value, cy: by.value - 9 }));

  return (
    <View style={simStyles.stack}>
      <Segmented
        options={MODES}
        value={mode}
        onChange={m => {
          setMode(m);
          reset(w);
        }}
        tint={tint}
      />
      <GestureDetector gesture={pan}>
        <View style={[simStyles.plot, { width, height: h }]}>
          <Svg width={width} height={h}>
            <Path d={fill} fill={tint} fillOpacity={0.07} />
            <Path d={curve} stroke={tint} strokeWidth={3} fill="none" />
            {trail.map((t, i) => (
              <Circle
                key={i}
                cx={sx(t)}
                cy={sy(Math.min(L1 + 2, loss(t))) - 9}
                r={2.5}
                fill={palette.coral}
                fillOpacity={(i + 1) / trail.length}
              />
            ))}
            {!diverged && (
              <Line
                x1={sx(w - tan)}
                y1={sy(loss(w) - slope * tan)}
                x2={sx(w + tan)}
                y2={sy(loss(w) + slope * tan)}
                stroke={colors.text}
                strokeOpacity={0.4}
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
            )}
            <AnimatedCircle
              animatedProps={ball}
              r={9}
              fill={palette.coral}
              stroke={colors.surface}
              strokeWidth={3}
            />
          </Svg>
          {diverged && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                Diverged — learning rate too high
              </Text>
            </View>
          )}
        </View>
      </GestureDetector>
      <Readouts
        items={[
          { label: 'Step', value: String(steps) },
          { label: 'w', value: w.toFixed(2) },
          { label: 'Loss', value: loss(w).toFixed(3), color: tint },
          { label: 'Slope', value: slope.toFixed(2), color: palette.coral },
        ]}
      />
      <Slider
        label="Learning rate η"
        value={lr}
        min={0.01}
        max={0.7}
        onChange={setLr}
        tint={tint}
        format={x => x.toFixed(3)}
      />
      <Toolbar>
        <Button
          testID="descent-play"
          label={running ? 'Pause' : 'Play'}
          icon={running ? 'pause' : 'play'}
          tint={tint}
          onPress={() => {
            if (diverged) {
              reset();
            }
            setRunning(r => !r);
          }}
        />
        <Button
          label="Reset"
          icon="reset"
          variant="ghost"
          onPress={() => reset()}
        />
      </Toolbar>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: palette.coral,
  },
  badgeText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.surface,
  },
});
