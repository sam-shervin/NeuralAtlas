import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import type { Topic } from '@/data/topics';
import { colors, fonts, radius, serifLine, type } from '@/theme';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { TopicGlyph } from './TopicGlyph';

type Props = {
  topic: Topic;
  index: number;
  scrollY: SharedValue<number>;
  viewportHeight: number;
  onPress: () => void;
};

/**
 * Curriculum card. Rises, un-tilts and scales into place as it scrolls into
 * the viewport — the effect is driven purely by the scroll offset on the UI
 * thread, so it runs in both directions.
 */
export function TopicCard({
  topic,
  index,
  scrollY,
  viewportHeight,
  onPress,
}: Props) {
  const y = useSharedValue(0);

  const reveal = useAnimatedStyle(() => {
    const top = y.value - scrollY.value;
    const p = interpolate(
      top,
      [viewportHeight, viewportHeight - 220],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return {
      opacity: 0.2 + p * 0.8,
      transform: [
        { perspective: 900 },
        { translateY: (1 - p) * 70 },
        { rotateX: `${(1 - p) * 18}deg` },
        { rotateZ: `${(1 - p) * (index % 2 ? 2.5 : -2.5)}deg` },
        { scale: 0.9 + p * 0.1 },
      ],
    };
  });

  return (
    <Animated.View
      style={[styles.wrap, reveal]}
      onLayout={e => {
        y.value = e.nativeEvent.layout.y;
      }}
    >
      <PressableScale
        testID={`topic-card-${topic.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${topic.index} ${topic.title}`}
        onPress={onPress}
        pressedScale={0.97}
        style={[styles.card, { backgroundColor: topic.pastel }]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.index, { color: topic.tint }]}>
            {topic.index}
          </Text>
          <View style={styles.meta}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{topic.level}</Text>
            </View>
            <View style={styles.chip}>
              <Icon name="clock" size={12} color={colors.textSecondary} />
              <Text style={styles.chipText}>{topic.minutes} min</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.text}>
            <Text style={styles.title}>{topic.title}</Text>
            <Text style={[styles.kicker, { color: topic.tint }]}>
              {topic.kicker}
            </Text>
            <Text style={styles.summary} numberOfLines={3}>
              {topic.summary}
            </Text>
          </View>
          <TopicGlyph id={topic.id} color={topic.tint} size={92} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Study + simulate</Text>
          <View style={[styles.go, { backgroundColor: topic.tint }]}>
            <Icon name="arrow-up-right" size={18} color={colors.surface} />
          </View>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, marginBottom: 14 },
  card: {
    borderRadius: radius.xl,
    padding: 22,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  index: {
    fontFamily: fonts.serifItalic,
    fontSize: 34,
    lineHeight: serifLine(34),
  },
  meta: { flexDirection: 'row', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  chipText: { ...type.caption, color: colors.textSecondary },
  body: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { flex: 1, gap: 4 },
  title: { ...type.title, color: colors.text },
  kicker: {
    fontFamily: fonts.serifItalic,
    fontSize: 18,
    lineHeight: serifLine(18),
  },
  summary: { ...type.callout, color: colors.textSecondary, marginTop: 6 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(12,11,20,0.12)',
    paddingTop: 14,
  },
  footerText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  go: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
