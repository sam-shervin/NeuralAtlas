import React, { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { Quiz } from '@/components/Quiz';
import { CHROME_BAR_HEIGHT, ScrollChrome } from '@/components/ScrollChrome';
import { TOPICS, topicById } from '@/data/topics';
import { useScrollStatusBar } from '@/hooks/useScrollStatusBar';
import type { ScreenProps } from '@/navigation/types';
import { SIMULATIONS } from '@/simulations';
import {
  colors,
  fonts,
  palette,
  radius,
  serifLine,
  shadow,
  type,
} from '@/theme';

const PAGE = 20;
const CARD_PAD = 16;

export function TopicScreen({ route, navigation }: ScreenProps<'Topic'>) {
  const topic = topicById(route.params.id);
  const order = TOPICS.findIndex(t => t.id === topic.id);
  const next = TOPICS[(order + 1) % TOPICS.length];
  const Simulation = SIMULATIONS[topic.id];

  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [heroHeight, setHeroHeight] = useState(0);
  const threshold = heroHeight
    ? heroHeight - (insets.top + CHROME_BAR_HEIGHT)
    : Number.MAX_SAFE_INTEGER;
  const { scrollY, onScroll, barStyle } = useScrollStatusBar({ threshold });

  const bigIndex = useAnimatedStyle(() => ({
    transform: [
      { translateY: scrollY.value * 0.5 },
      { translateX: scrollY.value * 0.15 },
      {
        rotate: `${interpolate(
          scrollY.value,
          [-150, 0, 300],
          [-6, 0, 8],
          Extrapolation.CLAMP,
        )}deg`,
      },
    ],
    opacity: interpolate(scrollY.value, [0, 260], [1, 0], Extrapolation.CLAMP),
  }));
  const heroBody = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [0, heroHeight * 0.7],
      [1, 0],
      Extrapolation.CLAMP,
    ),
    transform: [{ translateY: scrollY.value > 0 ? scrollY.value * 0.25 : 0 }],
  }));

  const simWidth = width - PAGE * 2 - CARD_PAD * 2;

  return (
    <View style={styles.root}>
      <ScrollChrome scrollY={scrollY} threshold={threshold} barStyle={barStyle}>
        <IconButton
          icon="arrow-left"
          tone="plain"
          accessibilityLabel="Back"
          onPress={navigation.goBack}
        />
        <Text style={styles.chromeTitle} numberOfLines={1}>
          {topic.title}
        </Text>
        <View style={[styles.chromeIndex, { backgroundColor: topic.tint }]}>
          <Text style={styles.chromeIndexText}>{topic.index}</Text>
        </View>
      </ScrollChrome>

      <Animated.ScrollView
        testID="topic-scroll"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <View style={[styles.overscroll, { backgroundColor: topic.tint }]} />
        <View
          testID="topic-hero"
          style={[
            styles.hero,
            { backgroundColor: topic.tint, paddingTop: insets.top + 6 },
          ]}
          onLayout={e => setHeroHeight(Math.round(e.nativeEvent.layout.height))}
        >
          <Animated.Text style={[styles.bigIndex, bigIndex]}>
            {topic.index}
          </Animated.Text>

          <View style={styles.heroTop}>
            <IconButton
              icon="arrow-left"
              accessibilityLabel="Back"
              onPress={navigation.goBack}
            />
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>
                CHAPTER {topic.index} / {String(TOPICS.length).padStart(2, '0')}
              </Text>
            </View>
          </View>

          <Animated.View style={heroBody}>
            <Animated.Text
              entering={FadeInDown.delay(80).springify()}
              style={styles.kicker}
            >
              {topic.kicker}
            </Animated.Text>
            <Animated.Text
              entering={FadeInDown.delay(160).springify().damping(14)}
              style={styles.title}
            >
              {topic.title}
            </Animated.Text>
            <Animated.Text
              entering={FadeInDown.delay(260).springify()}
              style={styles.summary}
            >
              {topic.summary}
            </Animated.Text>
            <Animated.View
              entering={FadeInDown.delay(340).springify()}
              style={styles.metaRow}
            >
              <Meta icon="layers" label={topic.level} />
              <Meta icon="clock" label={`${topic.minutes} min`} />
              <Meta icon="spark" label="Interactive" />
            </Animated.View>
          </Animated.View>
        </View>

        {/* ───────────── Simulation ───────────── */}
        <Animated.View
          entering={FadeInDown.delay(420).springify()}
          style={[styles.card, styles.simCard]}
        >
          <Text style={styles.overline}>SIMULATION</Text>
          <Text style={styles.cardTitle}>{topic.simTitle}</Text>
          <Text style={styles.hint}>{topic.simHint}</Text>
          <View style={styles.simBody}>
            <Simulation width={simWidth} tint={topic.tint} />
          </View>
        </Animated.View>

        {/* ───────────── Formula ───────────── */}
        <View style={styles.formula}>
          <Text style={[styles.overline, styles.formulaOverline]}>
            {topic.formula.label.toUpperCase()}
          </Text>
          <Text style={styles.formulaExpr}>{topic.formula.expr}</Text>
          <View style={styles.formulaLegend}>
            {topic.formula.legend.map(l => (
              <View key={l} style={styles.legendRow}>
                <View style={styles.legendDot} />
                <Text style={styles.legendText}>{l}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ───────────── Study notes ───────────── */}
        <View style={styles.section}>
          <Text style={styles.overline}>STUDY NOTES</Text>
          {topic.sections.map((s, i) => (
            <View key={s.heading} style={styles.note}>
              <Text style={[styles.noteIndex, { color: topic.tint }]}>
                {String(i + 1).padStart(2, '0')}
              </Text>
              <View style={styles.noteBody}>
                <Text style={styles.noteHeading}>{s.heading}</Text>
                <Text style={styles.noteText}>{s.body}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ───────────── Takeaways ───────────── */}
        <View style={[styles.takeaways, { backgroundColor: topic.pastel }]}>
          <Text style={styles.overline}>KEY TAKEAWAYS</Text>
          {topic.takeaways.map(t => (
            <View key={t} style={styles.takeRow}>
              <View style={[styles.takeCheck, { backgroundColor: topic.tint }]}>
                <Icon name="check" size={13} color={colors.surface} />
              </View>
              <Text style={styles.takeText}>{t}</Text>
            </View>
          ))}
        </View>

        {/* ───────────── Quiz ───────────── */}
        <View style={styles.section}>
          <Text style={styles.overline}>CHECK YOURSELF</Text>
          <Quiz items={topic.quiz} tint={topic.tint} />
        </View>

        {/* ───────────── Up next ───────────── */}
        <PressableScale
          testID="next-topic"
          onPress={() => navigation.push('Topic', { id: next.id })}
          style={[styles.next, { backgroundColor: next.tint }]}
        >
          <Text style={styles.nextOverline}>UP NEXT · {next.index}</Text>
          <Text style={styles.nextTitle}>{next.title}</Text>
          <View style={styles.nextRow}>
            <Text style={styles.nextKicker}>{next.kicker}</Text>
            <View style={styles.nextGo}>
              <Icon name="arrow-right" size={20} color={colors.text} />
            </View>
          </View>
        </PressableScale>
      </Animated.ScrollView>
    </View>
  );
}

function Meta({
  icon,
  label,
}: {
  icon: 'layers' | 'clock' | 'spark';
  label: string;
}) {
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={13} color={colors.surface} />
      <Text style={styles.metaText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },

  chromeTitle: {
    ...type.heading,
    fontSize: 17,
    color: colors.text,
    flex: 1,
    marginHorizontal: 12,
  },
  chromeIndex: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  chromeIndexText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.surface,
  },

  overscroll: {
    position: 'absolute',
    top: -1200,
    height: 1240,
    left: 0,
    right: 0,
  },
  hero: {
    paddingHorizontal: PAGE,
    paddingBottom: 58,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  bigIndex: {
    position: 'absolute',
    right: -18,
    top: 40,
    fontFamily: fonts.serifItalic,
    fontSize: 260,
    lineHeight: serifLine(260),
    color: 'rgba(255,255,255,0.1)',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
  },
  heroBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  heroBadgeText: { ...type.overline, fontSize: 10, color: colors.surface },
  kicker: {
    fontFamily: fonts.serifItalic,
    fontSize: 22,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 56,
  },
  title: {
    ...type.display,
    fontSize: 56,
    lineHeight: serifLine(56),
    color: colors.surface,
    marginTop: 4,
  },
  summary: { ...type.body, color: 'rgba(255,255,255,0.78)', marginTop: 14 },
  metaRow: { flexDirection: 'row', gap: 8, marginTop: 20, flexWrap: 'wrap' },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  metaText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.surface },

  card: {
    marginHorizontal: PAGE,
    borderRadius: 28,
    padding: CARD_PAD,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  simCard: { marginTop: -26 },
  overline: { ...type.overline, color: colors.textTertiary },
  cardTitle: { ...type.title, fontSize: 30, color: colors.text, marginTop: 8 },
  hint: { ...type.callout, color: colors.textSecondary, marginTop: 6 },
  simBody: { marginTop: 16 },

  formula: {
    marginHorizontal: PAGE,
    marginTop: 48,
    padding: 22,
    borderRadius: 28,
    backgroundColor: colors.text,
    gap: 14,
  },
  formulaOverline: { color: 'rgba(255,255,255,0.5)' },
  formulaExpr: {
    fontFamily: fonts.serifItalic,
    fontSize: 30,
    lineHeight: serifLine(30),
    color: palette.lime,
  },
  formulaLegend: { gap: 8 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: palette.lime,
  },
  legendText: { ...type.callout, color: 'rgba(255,255,255,0.8)', flex: 1 },

  section: { paddingHorizontal: PAGE, marginTop: 40, gap: 18 },
  note: { flexDirection: 'row', gap: 14 },
  noteIndex: {
    fontFamily: fonts.serifItalic,
    fontSize: 28,
    lineHeight: serifLine(28),
    width: 36,
  },
  noteBody: { flex: 1, gap: 6 },
  noteHeading: { ...type.heading, color: colors.text },
  noteText: { ...type.body, color: colors.textSecondary },

  takeaways: {
    marginHorizontal: PAGE,
    marginTop: 36,
    padding: 20,
    borderRadius: 28,
    gap: 14,
  },
  takeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  takeCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  takeText: { ...type.bodyMedium, color: colors.text, flex: 1 },

  next: {
    marginHorizontal: PAGE,
    marginTop: 44,
    borderRadius: 32,
    padding: 24,
    gap: 6,
  },
  nextOverline: { ...type.overline, color: 'rgba(255,255,255,0.65)' },
  nextTitle: {
    ...type.display,
    fontSize: 44,
    lineHeight: serifLine(44),
    color: colors.surface,
  },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  nextKicker: {
    fontFamily: fonts.serifItalic,
    fontSize: 19,
    color: 'rgba(255,255,255,0.8)',
    flex: 1,
  },
  nextGo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: palette.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
