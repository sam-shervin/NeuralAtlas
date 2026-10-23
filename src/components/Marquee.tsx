import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors, fonts, serifLine } from '@/theme';
import { Icon } from './Icon';

type Props = {
  items: string[];
  /** Points per second. */
  speed?: number;
  background?: string;
  color?: string;
  rotate?: string;
};

/** Endless ticker strip. Two copies of the row slide left in lock-step. */
export function Marquee({
  items,
  speed = 40,
  background = colors.text,
  color = colors.accent,
  rotate = '-3deg',
}: Props) {
  const [rowWidth, setRowWidth] = useState(0);
  const x = useSharedValue(0);

  useEffect(() => {
    if (!rowWidth) {
      return;
    }
    x.value = 0;
    x.value = withRepeat(
      withTiming(-rowWidth, {
        duration: (rowWidth / speed) * 1000,
        easing: Easing.linear,
      }),
      -1,
    );
    return () => cancelAnimation(x);
  }, [rowWidth, speed, x]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  const onLayout = (e: LayoutChangeEvent) =>
    setRowWidth(Math.round(e.nativeEvent.layout.width));

  const row = (key: string, measure?: boolean) => (
    <View
      key={key}
      style={styles.row}
      onLayout={measure ? onLayout : undefined}
    >
      {items.map(item => (
        <View key={item} style={styles.item}>
          <Text style={[styles.text, { color }]}>{item}</Text>
          <Icon name="spark" size={14} color={color} />
        </View>
      ))}
    </View>
  );

  return (
    <View
      style={[
        styles.strip,
        { backgroundColor: background, transform: [{ rotate }] },
      ]}
    >
      <Animated.View style={[styles.track, style]}>
        {row('a', true)}
        {row('b')}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    overflow: 'hidden',
    paddingVertical: 14,
    marginHorizontal: -20,
  },
  track: {
    flexDirection: 'row',
  },
  row: {
    flexDirection: 'row',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingRight: 14,
  },
  text: {
    fontFamily: fonts.serifItalic,
    fontSize: 26,
    lineHeight: serifLine(26),
    letterSpacing: -0.4,
  },
});
