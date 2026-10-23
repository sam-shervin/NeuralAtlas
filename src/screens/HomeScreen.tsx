import React, { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { CHROME_BAR_HEIGHT, ScrollChrome } from '@/components/ScrollChrome';
import { Icon } from '@/components/Icon';
import { Marquee } from '@/components/Marquee';
import { NeuralHero } from '@/components/NeuralHero';
import { PressableScale } from '@/components/PressableScale';
import { TickGauge } from '@/components/TickGauge';
import { TopicCard } from '@/components/TopicCard';
import { TOPICS } from '@/data/topics';
import { useScrollStatusBar } from '@/hooks/useScrollStatusBar';
import type { ScreenProps } from '@/navigation/types';
import {
  colors,
  fonts,
  palette,
  radius,
  serifLine,
  shadow,
  space,
  type,
} from '@/theme';

const PAGE = 20;
const COURSE_PROGRESS = 0.42;

export function HomeScreen({ navigation }: ScreenProps<'Home'>) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [heroHeight, setHeroHeight] = useState(0);

  // The chrome turns white once the hero's bottom edge passes under it.
  const threshold = heroHeight
    ? heroHeight - (insets.top + CHROME_BAR_HEIGHT)
    : Number.MAX_SAFE_INTEGER;
  const { scrollY, onScroll, barStyle } = useScrollStatusBar({ threshold });

  const heroContent = useAnimatedStyle(() => {
    const y = scrollY.value;
    return {
      opacity: interpolate(
        y,
        [0, heroHeight * 0.75],
        [1, 0],
        Extrapolation.CLAMP,
      ),
      transform: [
        { translateY: y > 0 ? y * 0.3 : 0 },
        {
          scale: interpolate(
            y,
            [-200, 0, heroHeight],
            [1.06, 1, 0.94],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  const heroGlow = useAnimatedStyle(() => ({
    transform: [
      { translateY: scrollY.value * 0.2 },
      { rotate: `${scrollY.value * 0.05}deg` },
    ],
  }));

  const open = (id: (typeof TOPICS)[number]['id']) =>
    navigation.navigate('Topic', { id });

  return (
    <View style={styles.root}>
      <ScrollChrome scrollY={scrollY} threshold={threshold} barStyle={barStyle}>
        <View style={styles.chromeBrand}>
          <BrandMark size={22} color={colors.brand} />
          <Text style={styles.chromeTitle}>Neural Atlas</Text>
        </View>
        <View style={styles.chromePill}>
          <Text style={styles.chromePillText}>
            {Math.round(COURSE_PROGRESS * 100)}% done
          </Text>
        </View>
      </ScrollChrome>

      <Animated.ScrollView
        testID="home-scroll"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        {/* Extends the brand colour above the content for overscroll. */}
        <View style={styles.heroOverscroll} />

        {/* ───────────── Hero (sits under the status bar) ───────────── */}
        <View
          testID="home-hero"
          style={[styles.hero, { paddingTop: insets.top + 8 }]}
          onLayout={e => setHeroHeight(Math.round(e.nativeEvent.layout.height))}
        >
          <Animated.View
            style={[StyleSheet.absoluteFill, heroGlow]}
            pointerEvents="none"
          >
            <HeroBackdrop width={width} height={heroHeight || height * 0.8} />
          </Animated.View>

          <Animated.View style={heroContent}>
            <View style={styles.topRow}>
              <View style={styles.brandRow}>
                <BrandMark size={26} color={colors.accent} />
                <Text style={styles.brandText}>Neural Atlas</Text>
              </View>
              <View style={styles.streak}>
                <Icon name="flame" size={14} color={palette.lime} />
                <Text style={styles.streakText}>12 day streak</Text>
              </View>
            </View>

            <View style={styles.headline}>
              {['Learn how', 'machines'].map((line, i) => (
                <Animated.Text
                  key={line}
                  entering={FadeInDown.delay(120 + i * 110)
                    .springify()
                    .damping(15)}
                  style={styles.headlineText}
                >
                  {line}
                </Animated.Text>
              ))}
              <Animated.Text
                entering={FadeInDown.delay(340).springify().damping(15)}
                style={[styles.headlineText, styles.headlineAccent]}
              >
                actually learn.
              </Animated.Text>
            </View>

            <Animated.Text
              entering={FadeInDown.delay(460).springify()}
              style={styles.heroSub}
            >
              Eight interactive chapters. Drag weights, fire neurons, train real
              networks — right on your phone.
            </Animated.Text>

            <Animated.View
              entering={FadeInDown.delay(560).springify()}
              style={styles.network}
            >
              <NeuralHero width={width - PAGE * 2} height={176} />
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(680).springify()}>
              <PressableScale
                testID="continue-card"
                onPress={() => open('descent')}
                style={styles.continueCard}
              >
                <View style={styles.continueBody}>
                  <Text style={styles.continueKicker}>
                    CONTINUE · CHAPTER 05
                  </Text>
                  <Text style={styles.continueTitle}>Gradient Descent</Text>
                  <View style={styles.progressTrack}>
                    <View style={styles.progressFill} />
                  </View>
                </View>
                <View style={styles.continueGo}>
                  <Icon name="arrow-right" size={20} color={colors.text} />
                </View>
              </PressableScale>
            </Animated.View>
          </Animated.View>
        </View>

        {/* ───────────── Ticker ───────────── */}
        <View style={styles.marquee}>
          <Marquee
            items={[
              'Perceptrons',
              'Backprop',
              'ReLU',
              'Softmax',
              'Attention',
              'Convolutions',
              'Momentum',
            ]}
          />
        </View>

        {/* ───────────── Bento stats ───────────── */}
        <Animated.View
          entering={FadeInDown.delay(250).springify()}
          style={styles.bento}
        >
          <View style={[styles.bentoCard, styles.bentoLarge]}>
            <Text style={styles.overline}>YOUR PROGRESS</Text>
            <TickGauge
              value={COURSE_PROGRESS}
              size={128}
              label="of the atlas"
            />
            <Text style={styles.bentoCaption}>3 of 8 chapters complete</Text>
          </View>
          <View style={styles.bentoColumn}>
            <View style={[styles.bentoCard, styles.bentoLime]}>
              <Icon name="flame" size={22} color={colors.text} />
              <Text style={styles.bentoNumber}>12</Text>
              <Text style={styles.bentoLabel}>day streak</Text>
            </View>
            <View style={[styles.bentoCard, styles.bentoInk]}>
              <Icon name="clock" size={22} color={palette.lime} />
              <Text style={[styles.bentoNumber, styles.onInk]}>60</Text>
              <Text style={[styles.bentoLabel, styles.onInkMuted]}>
                minutes total
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* ───────────── Curriculum ───────────── */}
        <View style={styles.sectionHead}>
          <Text style={styles.overline}>THE CURRICULUM</Text>
          <Text style={styles.sectionTitle}>
            Eight ideas behind{' '}
            <Text style={styles.sectionTitleItalic}>modern AI</Text>
          </Text>
        </View>

        {TOPICS.map((topic, i) => (
          <TopicCard
            key={topic.id}
            topic={topic}
            index={i}
            scrollY={scrollY}
            viewportHeight={height}
            onPress={() => open(topic.id)}
          />
        ))}

        {/* ───────────── Footer ───────────── */}
        <View style={styles.footer}>
          <Text style={styles.footerBig}>
            Stay <Text style={styles.footerItalic}>curious.</Text>
          </Text>
          <Text style={styles.footerSmall}>
            Neural Atlas · Made for people who like to poke at things.
          </Text>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

export function BrandMark({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={5} cy={6} r={3} fill={color} />
      <Circle cx={5} cy={18} r={3} fill={color} />
      <Circle cx={19} cy={12} r={4} fill={color} />
      <Rect
        x={5}
        y={5.2}
        width={14.5}
        height={1.6}
        rx={0.8}
        fill={color}
        transform="rotate(23 5 6)"
      />
      <Rect
        x={5}
        y={17.2}
        width={14.5}
        height={1.6}
        rx={0.8}
        fill={color}
        transform="rotate(-23 5 18)"
      />
    </Svg>
  );
}

function HeroBackdrop({ width, height }: { width: number; height: number }) {
  const dots = [];
  const gap = 22;
  for (let y = gap; y < height; y += gap) {
    for (let x = gap / 2; x < width; x += gap) {
      dots.push(
        <Circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r={0.9}
          fill="#FFFFFF"
          fillOpacity={0.12}
        />,
      );
    }
  }
  return (
    <Svg width={width} height={height}>
      <Defs>
        <RadialGradient id="glowA" cx="85%" cy="18%" r="60%">
          <Stop offset="0" stopColor={palette.lime} stopOpacity={0.32} />
          <Stop offset="1" stopColor={palette.lime} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="glowB" cx="5%" cy="85%" r="70%">
          <Stop offset="0" stopColor={palette.rose} stopOpacity={0.35} />
          <Stop offset="1" stopColor={palette.rose} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={height} fill="url(#glowB)" />
      <Rect width={width} height={height} fill="url(#glowA)" />
      {dots}
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },

  chromeBrand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  chromeTitle: { ...type.heading, fontSize: 17, color: colors.text },
  chromePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.brandSoft,
  },
  chromePillText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.brand,
  },

  hero: {
    backgroundColor: colors.brand,
    paddingHorizontal: PAGE,
    paddingBottom: 36,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  heroOverscroll: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -1200,
    height: 1240,
    backgroundColor: colors.brand,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandText: {
    fontFamily: fonts.semibold,
    fontSize: 17,
    color: colors.textOnBrand,
    letterSpacing: -0.3,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  streakText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textOnBrand,
  },

  headline: { marginTop: 28 },
  headlineText: {
    ...type.display,
    fontSize: 58,
    lineHeight: serifLine(58),
    // Pull stacked lines together without shrinking each line box.
    marginBottom: -12,
    color: colors.textOnBrand,
  },
  headlineAccent: { fontFamily: fonts.serifItalic, color: palette.lime },
  heroSub: {
    ...type.body,
    color: colors.textOnBrandMuted,
    marginTop: 16,
    maxWidth: 320,
  },
  network: { marginTop: 22, marginBottom: 18 },

  continueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.32)',
  },
  continueBody: { flex: 1, gap: 4 },
  continueKicker: {
    ...type.overline,
    fontSize: 10,
    color: colors.textOnBrandMuted,
  },
  continueTitle: {
    fontFamily: fonts.serif,
    fontSize: 26,
    color: colors.textOnBrand,
    letterSpacing: -0.4,
  },
  progressTrack: {
    height: 4,
    marginTop: 6,
    marginRight: 16,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressFill: {
    width: '62%',
    height: 4,
    borderRadius: 2,
    backgroundColor: palette.lime,
  },
  continueGo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },

  marquee: { marginTop: -16, paddingHorizontal: PAGE, zIndex: 2 },

  bento: {
    flexDirection: 'row',
    gap: space.sm,
    paddingHorizontal: PAGE,
    marginTop: space.xxl,
  },
  bentoCard: {
    borderRadius: radius.lg,
    padding: space.md,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  bentoLarge: { flex: 1.25, alignItems: 'center', gap: 10 },
  bentoColumn: { flex: 1, gap: space.sm },
  bentoLime: {
    flex: 1,
    backgroundColor: palette.lime,
    justifyContent: 'space-between',
  },
  bentoInk: {
    flex: 1,
    backgroundColor: colors.text,
    justifyContent: 'space-between',
  },
  bentoNumber: { ...type.bigNumber, color: colors.text, marginTop: 6 },
  bentoLabel: { ...type.caption, color: colors.text },
  bentoCaption: { ...type.caption, color: colors.textSecondary },
  onInk: { color: colors.surface },
  onInkMuted: { color: 'rgba(255,255,255,0.6)' },

  overline: {
    ...type.overline,
    color: colors.textTertiary,
    alignSelf: 'flex-start',
  },

  sectionHead: {
    paddingHorizontal: PAGE,
    marginTop: 44,
    marginBottom: 18,
    gap: 10,
  },
  sectionTitle: {
    ...type.display,
    fontSize: 44,
    lineHeight: serifLine(44),
    color: colors.text,
  },
  sectionTitleItalic: { fontFamily: fonts.serifItalic, color: colors.brand },

  footer: { paddingHorizontal: PAGE, marginTop: 48, gap: 10 },
  footerBig: {
    ...type.display,
    fontSize: 64,
    lineHeight: serifLine(64),
    color: colors.text,
  },
  footerItalic: { fontFamily: fonts.serifItalic, color: colors.brand },
  footerSmall: { ...type.callout, color: colors.textTertiary },
});
