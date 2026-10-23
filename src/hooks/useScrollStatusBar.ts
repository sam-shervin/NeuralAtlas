import { useCallback, useRef, useState } from 'react';
import { StatusBar, StatusBarStyle } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

type Options = {
  /**
   * Scroll offset (in pt) at which the hero has fully left the top chrome.
   * The chrome is fully white from here on.
   */
  threshold: number;
  /** Distance over which the white chrome fades in, ending at `threshold`. */
  fadeDistance?: number;
  /** Bar style while the coloured hero sits under the status bar. */
  heroStyle?: StatusBarStyle;
  /** Bar style once the chrome has turned white. */
  chromeStyle?: StatusBarStyle;
};

/**
 * Drives the iOS status bar from scroll position.
 *
 * - At rest the status bar floats over the brand-coloured hero, so the
 *   system icons (time, signal, Wi-Fi, battery) are rendered light.
 * - As the hero scrolls away, a white scrim fades in behind the status
 *   bar and the icons switch to dark so they stay visible.
 *
 * Info.plist sets `UIViewControllerBasedStatusBarAppearance = NO`, which
 * makes `StatusBar.setBarStyle` authoritative app-wide. Each screen
 * re-asserts its own style on focus, so navigating back restores the
 * correct style for wherever that screen was scrolled to.
 */
export function useScrollStatusBar({
  threshold,
  fadeDistance = 44,
  heroStyle = 'light-content',
  chromeStyle = 'dark-content',
}: Options) {
  const scrollY = useSharedValue(0);
  const currentStyle = useRef<StatusBarStyle>(heroStyle);
  const [barStyle, setBarStyleState] = useState<StatusBarStyle>(heroStyle);

  const applyStyle = useCallback((style: StatusBarStyle) => {
    currentStyle.current = style;
    StatusBar.setBarStyle(style, true);
    setBarStyleState(style);
  }, []);

  const onScroll = useAnimatedScrollHandler({
    onScroll: event => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // Flip the icons halfway through the fade, when the scrim is opaque
  // enough that dark icons read better than light ones.
  const flipAt = threshold - fadeDistance / 2;
  useAnimatedReaction(
    () => scrollY.value >= flipAt,
    (isPast, wasPast) => {
      if (wasPast === null || isPast !== wasPast) {
        scheduleOnRN(applyStyle, isPast ? chromeStyle : heroStyle);
      }
    },
    [flipAt, heroStyle, chromeStyle],
  );

  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle(currentStyle.current, true);
    }, []),
  );

  return { scrollY, onScroll, barStyle };
}
