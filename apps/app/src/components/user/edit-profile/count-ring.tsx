import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/lib/shared/use-theme';

import { NOTES_DANGER, NOTES_LIMIT, NOTES_WARN } from './constants';

const R = 8.5;
const LEN = 2 * Math.PI * R;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const SOFT = { duration: 220, easing: Easing.out(Easing.cubic) };

/** Characters used, as a ring that fills, then turns amber and red near the limit. */
export function CountRing({ count }: { count: number }) {
  const theme = useTheme();
  const fill = useSharedValue(0);
  const bump = useSharedValue(1);
  const first = useRef(true);
  const share = Math.min(1, count / NOTES_LIMIT);
  const full = count >= NOTES_LIMIT;

  useEffect(() => {
    // Sweeps in once on open, then follows each keystroke.
    fill.set(first.current ? withDelay(320, withTiming(share, { duration: 620, easing: Easing.out(Easing.cubic) })) : withTiming(share, SOFT));
    first.current = false;
  }, [share, fill]);
  useEffect(() => {
    if (full) bump.set(withSequence(withTiming(1.3, { duration: 110 }), withTiming(1, { duration: 200, easing: Easing.out(Easing.back(2)) })));
  }, [full, bump]);

  const arc = useAnimatedProps(() => ({ strokeDashoffset: LEN * (1 - fill.get()) }));
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: bump.get() }, { rotate: '-90deg' }] }));
  const tone = count >= NOTES_DANGER ? theme.danger : count >= NOTES_WARN ? theme.warn : theme.primary;

  return (
    <View pointerEvents="none" role="status" aria-label={`${count} of ${NOTES_LIMIT} characters`} style={styles.counter}>
      {count >= NOTES_WARN ? (
        <Animated.Text entering={FadeIn.duration(180)} style={[styles.left, { color: tone }]}>
          {full ? 'Limit reached' : `${NOTES_LIMIT - count} left`}
        </Animated.Text>
      ) : null}
      <Text style={[styles.value, { color: count >= NOTES_WARN ? tone : theme.muted }]}>
        {count}/{NOTES_LIMIT}
      </Text>
      <Animated.View style={ring}>
        <Svg width={22} height={22} viewBox="0 0 22 22">
          <Circle cx={11} cy={11} r={R} stroke={theme.track} strokeWidth={2.6} fill="none" />
          <AnimatedCircle cx={11} cy={11} r={R} stroke={tone} strokeWidth={2.6} strokeLinecap="round" strokeDasharray={`${LEN} ${LEN}`} animatedProps={arc} fill="none" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  counter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8, height: 24, marginTop: 6, marginBottom: 10 },
  left: { fontSize: 12.5, fontWeight: '600', marginRight: 2 },
  value: { fontSize: 12.5, fontWeight: '500', fontVariant: ['tabular-nums'] },
});
