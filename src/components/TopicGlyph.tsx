import React, { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import type { TopicId } from '@/data/topics';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

type Props = { id: TopicId; color: string; size?: number };

/** Small looping illustration for each topic card. */
export function TopicGlyph({ id, color, size = 96 }: Props) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [t]);

  // Every glyph uses the same clock but reads it differently.
  const orbit = useAnimatedProps(() => ({
    cx: 48 + Math.cos(t.value * Math.PI * 2) * 30,
    cy: 48 + Math.sin(t.value * Math.PI * 2) * 30,
  }));
  const sweep = useAnimatedProps(() => ({
    x: 14 + t.value * 44,
    y: 14 + (t.value > 0.5 ? 22 : 0),
  }));
  const ball = useAnimatedProps(() => {
    const x = 14 + t.value * 68;
    const u = (x - 48) / 34;
    return { cx: x, cy: 78 - (1 - u * u) * 50 - 6 };
  });
  const dash = useAnimatedProps(() => ({
    strokeDashoffset: 120 - t.value * 120,
  }));
  const pulseR = useAnimatedProps(() => ({ r: 6 + t.value * 6 }));

  return (
    <Svg width={size} height={size} viewBox="0 0 96 96">
      {id === 'perceptron' && (
        <G>
          {[22, 48, 74].map(y => (
            <Line
              key={y}
              x1={14}
              y1={y}
              x2={74}
              y2={48}
              stroke={color}
              strokeWidth={1.5}
              strokeOpacity={0.5}
            />
          ))}
          {[22, 48, 74].map(y => (
            <Circle key={`n${y}`} cx={14} cy={y} r={6} fill={color} />
          ))}
          <AnimatedCircle cx={74} cy={48} fill={color} animatedProps={pulseR} />
        </G>
      )}
      {id === 'activations' && (
        <G>
          <Line
            x1={8}
            y1={70}
            x2={88}
            y2={70}
            stroke={color}
            strokeOpacity={0.3}
          />
          <AnimatedPath
            d="M8 70 C 36 70, 44 70, 48 62 S 64 22, 88 20"
            stroke={color}
            strokeWidth={3}
            fill="none"
            strokeDasharray="120"
            animatedProps={dash}
          />
        </G>
      )}
      {id === 'forward' && (
        <G>
          {[0, 1, 2].map(c =>
            [0, 1, 2].map(r => (
              <Circle
                key={`${c}${r}`}
                cx={18 + c * 30}
                cy={22 + r * 26}
                r={6}
                fill={color}
                fillOpacity={0.35 + c * 0.25}
              />
            )),
          )}
          <AnimatedCircle r={4} fill={color} animatedProps={orbit} />
        </G>
      )}
      {id === 'backprop' && (
        <G>
          <Path
            d="M14 48 H 82"
            stroke={color}
            strokeWidth={2}
            strokeOpacity={0.35}
          />
          <AnimatedPath
            d="M82 48 H 14"
            stroke={color}
            strokeWidth={3}
            strokeDasharray="10 8"
            animatedProps={dash}
          />
          {[14, 48, 82].map(x => (
            <Circle key={x} cx={x} cy={48} r={8} fill={color} />
          ))}
        </G>
      )}
      {id === 'descent' && (
        <G>
          <Path
            d="M10 18 Q 48 118 86 18"
            stroke={color}
            strokeWidth={2.5}
            fill="none"
            strokeOpacity={0.5}
          />
          <AnimatedCircle r={6} fill={color} animatedProps={ball} />
        </G>
      )}
      {id === 'playground' && (
        <G>
          {Array.from({ length: 36 }, (_, i) => {
            const x = (i % 6) * 13 + 10;
            const y = Math.floor(i / 6) * 13 + 10;
            const on = Math.hypot(x - 42, y - 42) < 22;
            return (
              <Rect
                key={i}
                x={x}
                y={y}
                width={10}
                height={10}
                rx={3}
                fill={color}
                fillOpacity={on ? 0.85 : 0.18}
              />
            );
          })}
        </G>
      )}
      {id === 'convolution' && (
        <G>
          {Array.from({ length: 25 }, (_, i) => (
            <Rect
              key={i}
              x={(i % 5) * 14 + 12}
              y={Math.floor(i / 5) * 14 + 12}
              width={12}
              height={12}
              rx={2}
              fill={color}
              fillOpacity={0.18}
            />
          ))}
          <AnimatedRect
            width={40}
            height={40}
            rx={4}
            stroke={color}
            strokeWidth={2.5}
            fill={color}
            fillOpacity={0.2}
            animatedProps={sweep}
          />
        </G>
      )}
      {id === 'attention' && (
        <G>
          {[14, 34, 54, 74].map((x, i) => (
            <Rect
              key={x}
              x={x - 6}
              y={70}
              width={14}
              height={10}
              rx={3}
              fill={color}
              fillOpacity={i === 3 ? 1 : 0.4}
            />
          ))}
          {[14, 34, 54].map((x, i) => (
            <Path
              key={`a${x}`}
              d={`M75 68 Q ${(75 + x) / 2} ${18 + i * 8} ${x + 1} 68`}
              stroke={color}
              strokeWidth={4 - i * 1.2}
              fill="none"
              strokeOpacity={0.9 - i * 0.25}
            />
          ))}
        </G>
      )}
    </Svg>
  );
}
