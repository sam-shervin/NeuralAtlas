import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { QuizItem } from '@/data/topics';
import { colors, fonts, palette, radius, springs, type } from '@/theme';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

type Props = { items: QuizItem[]; tint: string };

export function Quiz({ items, tint }: Props) {
  return (
    <View style={styles.list}>
      {items.map((item, i) => (
        <Question key={item.question} item={item} number={i + 1} tint={tint} />
      ))}
    </View>
  );
}

function Question({
  item,
  number,
  tint,
}: {
  item: QuizItem;
  number: number;
  tint: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const shake = useSharedValue(0);
  const pop = useSharedValue(1);
  const answered = picked !== null;
  const correct = picked === item.answer;

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }, { scale: pop.value }],
  }));

  const choose = (i: number) => {
    if (answered) {
      return;
    }
    setPicked(i);
    if (i === item.answer) {
      pop.value = withSequence(
        withSpring(1.03, springs.snappy),
        withSpring(1, springs.bouncy),
      );
    } else {
      shake.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 70 }),
        withTiming(-7, { duration: 60 }),
        withTiming(7, { duration: 60 }),
        withSpring(0, springs.snappy),
      );
    }
  };

  return (
    <Animated.View
      layout={LinearTransition.springify()}
      style={[styles.card, cardStyle]}
    >
      <Text style={[styles.number, { color: tint }]}>Q{number}</Text>
      <Text style={styles.question}>{item.question}</Text>
      <View style={styles.options}>
        {item.options.map((opt, i) => {
          const isAnswer = i === item.answer;
          const isPicked = i === picked;
          const state = !answered
            ? 'idle'
            : isAnswer
            ? 'right'
            : isPicked
            ? 'wrong'
            : 'dim';
          return (
            <PressableScale
              key={opt}
              testID={`quiz-q${number}-opt${i}`}
              onPress={() => choose(i)}
              disabled={answered}
              pressedScale={0.98}
              style={[styles.option, optionStyles[state]]}
            >
              <View style={[styles.bullet, bulletStyles[state]]}>
                {state === 'right' && (
                  <Icon name="check" size={14} color={colors.surface} />
                )}
                {state === 'wrong' && (
                  <Icon name="close" size={14} color={colors.surface} />
                )}
                {(state === 'idle' || state === 'dim') && (
                  <Text style={styles.bulletText}>
                    {String.fromCharCode(65 + i)}
                  </Text>
                )}
              </View>
              <Text
                style={[styles.optionText, state === 'dim' && styles.dimText]}
              >
                {opt}
              </Text>
            </PressableScale>
          );
        })}
      </View>
      {answered && (
        <Animated.View entering={FadeIn.duration(300)} style={styles.explain}>
          <Text
            style={[
              styles.verdict,
              correct ? styles.verdictRight : styles.verdictWrong,
            ]}
          >
            {correct ? 'Exactly right.' : 'Not quite.'}
          </Text>
          <Text style={styles.explainText}>{item.explain}</Text>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const optionStyles = StyleSheet.create({
  idle: { backgroundColor: colors.surface, borderColor: colors.border },
  right: { backgroundColor: palette.mintSoft, borderColor: palette.mint },
  wrong: { backgroundColor: palette.coralSoft, borderColor: palette.coral },
  dim: {
    backgroundColor: colors.surface,
    borderColor: colors.hairline,
    opacity: 0.55,
  },
});

const bulletStyles = StyleSheet.create({
  idle: { backgroundColor: colors.surfaceMuted },
  right: { backgroundColor: palette.mint },
  wrong: { backgroundColor: palette.coral },
  dim: { backgroundColor: colors.surfaceMuted },
});

const styles = StyleSheet.create({
  list: { gap: 14 },
  card: {
    padding: 18,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: 8,
  },
  number: { fontFamily: fonts.serifItalic, fontSize: 22 },
  question: { ...type.heading, fontSize: 18, color: colors.text },
  options: { gap: 8, marginTop: 6 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  bullet: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  optionText: { ...type.callout, color: colors.text, flex: 1 },
  dimText: { color: colors.textTertiary },
  explain: { marginTop: 6, gap: 4 },
  verdict: { fontFamily: fonts.semibold, fontSize: 15 },
  verdictRight: { color: '#0E8A5F' },
  verdictWrong: { color: palette.coral },
  explainText: { ...type.callout, color: colors.textSecondary },
});
