import { useRef, type ReactNode } from 'react';
import { StyleSheet, type FlatListProps, type ScrollViewProps } from 'react-native';
import LottieView from 'lottie-react-native';
import { FlatList, GestureDetector, ScrollView, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useQueryClient } from '@tanstack/react-query';


const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);
// createAnimatedComponent drops FlatList's item type; PullFlatList puts it back.
const AnimatedFlatList = Animated.createAnimatedComponent(FlatList) as unknown as typeof FlatList;
const LOADER = require('@/assets/lootie/loading.json');

/** Pull this far (and hold here while loading) to refresh. */
const GAP = 56;
const MAX = 120;
/** The list moves half as far as the finger, like iOS. */
const RESIST = 0.5;
/** Long enough to see the spinner even when the data comes back at once. */
const MIN_MS = 700;

type Extra = {
  /** The content's `gap`, cancelled so the folded spinner takes no room. */
  contentGap?: number;
  /** Receives the scroll offset, for headers that react to scrolling. */
  scrollY?: SharedValue<number>;
};

/**
 * Pull-to-refresh, iOS Mail style: at the top, dragging down pulls the list with the finger and
 * shows a small spinner above it. Let go past GAP and every query on screen refetches; the list
 * holds there until the data is in, then slides back. A pan gesture runs alongside the scroll
 * (react-native-gesture-handler), so it works on Android, where the list cannot move past the top.
 */
function usePull(outerY: SharedValue<number> | undefined, contentGap: number) {
  const queryClient = useQueryClient();
  const ownY = useSharedValue(0);
  const scrollY = outerY ?? ownY;
  const pull = useSharedValue(0);
  // Drag bookkeeping, read only in gesture callbacks.
  const drag = useRef({ base: 0, armed: false, busy: false });

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const refresh = () => {
    const d = drag.current;
    d.busy = true;
    pull.set(withTiming(GAP, { duration: 180 }));
    const wait = new Promise((resolve) => setTimeout(resolve, MIN_MS));
    void Promise.all([queryClient.refetchQueries({ type: 'active' }), wait]).finally(() => {
      d.busy = false;
      pull.set(withTiming(0, { duration: 250 }));
    });
  };

  const pan = usePanGesture({
    runOnJS: true,
    // Only a downward drag starts it; a sideways swipe (a horizontal shelf) does not.
    activeOffsetY: 10,
    failOffsetX: [-15, 15],
    onActivate: (e) => {
      drag.current.base = e.translationY;
      drag.current.armed = false;
    },
    onUpdate: (e) => {
      const d = drag.current;
      if (d.busy) return;
      // Still scrolling back to the top: count the pull from wherever the top is reached.
      if (scrollY.get() > 0) {
        d.base = e.translationY;
        return;
      }
      const p = Math.min(MAX, Math.max(0, (e.translationY - d.base) * RESIST));
      pull.set(p);
      // A tick each time the pull crosses the line, so the user feels when letting go will refresh.
      if (p >= GAP !== d.armed) {
        d.armed = p >= GAP;
        if (d.armed) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    },
    onFinalize: () => {
      const d = drag.current;
      if (d.busy) return;
      if (d.armed) refresh();
      else pull.set(withTiming(0, { duration: 200 }));
      d.armed = false;
    },
  });

  const gapStyle = useAnimatedStyle(() => ({ height: pull.get(), opacity: Math.min(1, pull.get() / GAP) }));
  const spinner = (
    <Animated.View style={[styles.gap, { marginBottom: -contentGap }, gapStyle]}>
      <LottieView source={LOADER} autoPlay loop style={styles.loader} />
    </Animated.View>
  );

  // The pull replaces the platform's bounce and stretch at the top.
  const scrollProps = { onScroll, scrollEventThrottle: 16, bounces: false, overScrollMode: 'never' as const };
  return { pan, spinner, scrollProps };
}

/** A vertical ScrollView with pull-to-refresh. */
export function PullScrollView({ children, contentGap = 0, scrollY, ...scroll }: Omit<ScrollViewProps, 'onScroll' | 'refreshControl'> & Extra & { children: ReactNode }) {
  const { pan, spinner, scrollProps } = usePull(scrollY, contentGap);
  return (
    <GestureDetector gesture={pan}>
      <AnimatedScrollView {...scroll} {...scrollProps} simultaneousWith={pan}>
        {spinner}
        {children}
      </AnimatedScrollView>
    </GestureDetector>
  );
}

/** A FlatList (renders only the rows near the screen) with the same pull-to-refresh. */
export function PullFlatList<T>({
  contentGap = 0,
  scrollY,
  header,
  ...list
}: Omit<FlatListProps<T>, 'onScroll' | 'refreshControl' | 'ListHeaderComponent'> & Extra & { /** Shown above the rows, under the spinner. */ header?: ReactNode }) {
  const { pan, spinner, scrollProps } = usePull(scrollY, contentGap);
  return (
    <GestureDetector gesture={pan}>
      <AnimatedFlatList
        {...list}
        {...scrollProps}
        simultaneousWith={pan}
        ListHeaderComponent={
          <>
            {spinner}
            {header}
          </>
        }
      />
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  gap: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  loader: { width: 44, height: 44 },
});
