import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Button } from '@/components/Button';
import { Segmented } from '@/components/Segmented';
import { colors, fonts, palette, radius, type } from '@/theme';
import { SimProps, simStyles, Toolbar } from './shared';

const IMAGE = [
  '..........',
  '..######..',
  '.#......#.',
  '#..#..#..#',
  '#........#',
  '#.#....#.#',
  '#..####..#',
  '.#......#.',
  '..######..',
  '..........',
].map(row => row.split('').map(c => (c === '#' ? 1 : 0)));

const KERNELS = {
  edge: { label: 'Edges', k: [-1, -1, -1, -1, 8, -1, -1, -1, -1] },
  vertical: { label: 'Vertical', k: [-1, 0, 1, -2, 0, 2, -1, 0, 1] },
  blur: { label: 'Blur', k: [1, 1, 1, 1, 1, 1, 1, 1, 1].map(v => v / 9) },
  sharpen: { label: 'Sharpen', k: [0, -1, 0, -1, 5, -1, 0, -1, 0] },
} as const;
type KernelName = keyof typeof KERNELS;
const OPTIONS = (Object.keys(KERNELS) as KernelName[]).map(k => ({
  value: k,
  label: KERNELS[k].label,
}));

const IN = 10;
const OUT = 8;

function convolve(k: readonly number[]) {
  const out: number[] = [];
  for (let i = 0; i < OUT; i++) {
    for (let j = 0; j < OUT; j++) {
      let s = 0;
      for (let m = 0; m < 3; m++) {
        for (let n = 0; n < 3; n++) {
          s += IMAGE[i + m][j + n] * k[m * 3 + n];
        }
      }
      out.push(s);
    }
  }
  return out;
}

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

export function ConvolutionSim({ width, tint }: SimProps) {
  const [kernel, setKernel] = useState<KernelName>('edge');
  const [pos, setPos] = useState(OUT * OUT - 1);
  const [playing, setPlaying] = useState(false);
  const [revealed, setRevealed] = useState(OUT * OUT);

  const k = KERNELS[kernel].k;
  const out = useMemo(() => convolve(k), [k]);
  const maxAbs = Math.max(1e-6, ...out.map(Math.abs));

  const gap = 14;
  const inSize = Math.floor((width - gap) * 0.555);
  const outSize = width - gap - inSize;
  const inCell = inSize / IN;
  const outCell = outSize / OUT;

  const wx = useSharedValue(0);
  const wy = useSharedValue(0);
  const row = Math.floor(pos / OUT);
  const col = pos % OUT;

  useEffect(() => {
    wx.value = withSpring(col * inCell, { damping: 18, stiffness: 260 });
    wy.value = withSpring(row * inCell, { damping: 18, stiffness: 260 });
  }, [row, col, inCell, wx, wy]);

  useEffect(() => {
    if (!playing) {
      return;
    }
    const id = setInterval(() => {
      setPos(p => {
        const next = p + 1;
        if (next >= OUT * OUT) {
          setPlaying(false);
          return p;
        }
        setRevealed(next + 1);
        return next;
      });
    }, 150);
    return () => clearInterval(id);
  }, [playing]);

  const windowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: wx.value }, { translateY: wy.value }],
  }));
  const outWindowStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: (wx.value / inCell) * outCell },
      { translateY: (wy.value / inCell) * outCell },
    ],
  }));

  const play = () => {
    setPos(0);
    setRevealed(1);
    setPlaying(true);
  };

  const patch = [0, 1, 2].flatMap(m =>
    [0, 1, 2].map(n => IMAGE[row + m][col + n]),
  );

  return (
    <View style={simStyles.stack}>
      <Segmented
        options={OPTIONS}
        value={kernel}
        onChange={setKernel}
        tint={tint}
      />
      <View style={[styles.grids, { gap }]}>
        <View>
          <Text style={styles.gridLabel}>Input 10×10</Text>
          <View style={{ width: inSize, height: inSize }}>
            {IMAGE.map((r, i) =>
              r.map((v, j) => (
                <View
                  key={`${i}-${j}`}
                  style={[
                    styles.cell,
                    {
                      left: j * inCell,
                      top: i * inCell,
                      width: inCell - 1,
                      height: inCell - 1,
                      backgroundColor: v ? colors.text : colors.surfaceMuted,
                    },
                  ]}
                />
              )),
            )}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.window,
                { width: inCell * 3, height: inCell * 3, borderColor: tint },
                windowStyle,
              ]}
            />
          </View>
        </View>
        <View>
          <Text style={styles.gridLabel}>Feature map 8×8</Text>
          <View style={{ width: outSize, height: outSize }}>
            {out.map((v, idx) => {
              const i = Math.floor(idx / OUT);
              const j = idx % OUT;
              const shown = idx < revealed;
              const a = Math.abs(v) / maxAbs;
              const opacity = shown ? 0.15 + a * 0.85 : 0.6;
              return (
                <Pressable
                  key={idx}
                  testID={`conv-out-${idx}`}
                  onPress={() => {
                    setPlaying(false);
                    setRevealed(OUT * OUT);
                    setPos(idx);
                  }}
                  style={[
                    styles.cell,
                    {
                      left: j * outCell,
                      top: i * outCell,
                      width: outCell - 1,
                      height: outCell - 1,
                      backgroundColor: !shown
                        ? colors.surfaceMuted
                        : v >= 0
                        ? tint
                        : palette.coral,
                      opacity,
                    },
                  ]}
                />
              );
            })}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.window,
                { width: outCell, height: outCell, borderColor: colors.text },
                outWindowStyle,
              ]}
            />
          </View>
        </View>
      </View>

      <View style={styles.math}>
        <View style={styles.kernel}>
          {k.map((v, i) => (
            <View key={i} style={styles.kCell}>
              {v !== 0 && (
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    styles.kFill,
                    {
                      backgroundColor: v > 0 ? tint : palette.coral,
                      opacity: 0.25 + Math.min(1, Math.abs(v) / 4) * 0.6,
                    },
                  ]}
                />
              )}
              <Text style={[styles.kText, v !== 0 && styles.kTextOn]}>
                {fmt(v)}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.sum}>
          <Text style={styles.sumLabel}>
            Window ({row}, {col}) · Σ x·k
          </Text>
          <Text style={styles.sumExpr} numberOfLines={3}>
            {patch
              .map((x, i) => (x && k[i] ? fmt(k[i]) : null))
              .filter(Boolean)
              .join(' + ')
              .replace(/\+ -/g, '− ') || '0'}
          </Text>
          <Text
            style={[
              styles.sumValue,
              { color: out[pos] >= 0 ? tint : palette.coral },
            ]}
          >
            = {fmt(Math.round(out[pos] * 100) / 100)}
          </Text>
        </View>
      </View>

      <Toolbar>
        <Button
          testID="conv-play"
          label={playing ? 'Sliding…' : 'Play sweep'}
          icon="play"
          tint={tint}
          onPress={play}
        />
      </Toolbar>
    </View>
  );
}

const styles = StyleSheet.create({
  grids: { flexDirection: 'row' },
  gridLabel: { ...type.caption, color: colors.textTertiary, marginBottom: 6 },
  cell: { position: 'absolute', borderRadius: 3 },
  window: {
    position: 'absolute',
    left: -1,
    top: -1,
    borderWidth: 2.5,
    borderRadius: 5,
  },
  math: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  kernel: { width: 108, flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  kCell: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  kFill: { borderRadius: 8 },
  kText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textSecondary,
  },
  kTextOn: { color: colors.surface },
  sum: {
    flex: 1,
    gap: 4,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  sumLabel: { ...type.caption, color: colors.textTertiary },
  sumExpr: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  sumValue: { fontFamily: fonts.serif, fontSize: 30 },
});
