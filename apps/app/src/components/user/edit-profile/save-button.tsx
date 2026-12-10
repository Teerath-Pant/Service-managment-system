import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import Animated, { Easing, FadeIn, interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, ZoomIn, type SharedValue } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';

import { SPRING } from '@/constants/motion';
import { useTheme } from '@/lib/shared/use-theme';

export type SaveState = 'idle' | 'saving' | 'saved';

type Props = {
  /** Something changed and every field is valid. */
  ready: boolean;
  /** Something changed; pressing with errors shakes instead of saving. */
  dirty: boolean;
  state: SaveState;
  /** Sideways shake, driven by the screen. */
  nudge: SharedValue<number>;
  onPress: () => void;
};

/** Muted until there is something to save, then lights up; spins while saving and ticks green when done. */
export function SaveButton({ ready, dirty, state, nudge, onPress }: Props) {
  const theme = useTheme();
  const lit = state === 'saving' || (state === 'idle' && ready);
  const on = useSharedValue(0);
  const done = useSharedValue(0);
  const pop = useSharedValue(1);
  const press = useSharedValue(1);

  useEffect(() => {
    on.set(withTiming(lit ? 1 : 0, { duration: 260 }));
    // A small pop says the button just woke up.
    if (lit) pop.set(withSequence(withTiming(1.12, { duration: 140, easing: Easing.out(Easing.cubic) }), withTiming(1, { duration: 220, easing: Easing.out(Easing.back(2)) })));
  }, [lit, on, pop]);
  useEffect(() => {
    done.set(withTiming(state === 'saved' ? 1 : 0, { duration: 240 }));
  }, [state, done]);

  const pill = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.get(), [0, 1], [theme.field, theme.primary]),
    transform: [{ translateX: nudge.get() }, { scale: pop.get() * press.get() }],
  }));
  const text = useAnimatedStyle(() => ({ color: interpolateColor(on.get(), [0, 1], [theme.faint, theme.onPrimary]) }));
  const green = useAnimatedStyle(() => ({ opacity: done.get() }));

  return (
    <Pressable
      role="button"
      aria-label={state === 'saving' ? 'Saving' : state === 'saved' ? 'Saved' : 'Save'}
      aria-busy={state === 'saving'}
      disabled={!dirty || state !== 'idle'}
      hitSlop={8}
      onPress={onPress}
      onPressIn={() => press.set(withSpring(0.93, SPRING))}
      onPressOut={() => press.set(withSpring(1, SPRING))}
    >
      <Animated.View style={[styles.pill, pill]}>
        <Animated.View style={[styles.fill, { backgroundColor: theme.good }, green]} />
        {state === 'idle' ? (
          <Animated.Text key="label" entering={FadeIn.duration(160)} style={[styles.label, text]}>
            Save
          </Animated.Text>
        ) : state === 'saving' ? (
          <Animated.View key="spin" entering={FadeIn.duration(160)}>
            <ActivityIndicator size="small" color={theme.onPrimary} />
          </Animated.View>
        ) : (
          <Animated.View key="tick" entering={ZoomIn.duration(260)}>
            <Check size={19} color={theme.bg} strokeWidth={3.2} />
          </Animated.View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { width: 66, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  label: { fontSize: 15, fontWeight: '700' },
});
