import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

// One cycle: hop up, bounce down, rest. The ring pulses once per cycle.
const UP = 320;
const DOWN = 460;
const REST = 900;
const CYCLE = UP + DOWN + REST;

/** Orange map pin that hops and pulses, so it reads as "tap for the way to the customer". */
export function DirectionsButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  const hop = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    hop.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: UP, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: DOWN, easing: Easing.bounce }),
          withTiming(0, { duration: REST }),
        ),
        -1,
      ),
    );
    ring.set(withRepeat(withTiming(1, { duration: CYCLE, easing: Easing.out(Easing.quad) }), -1));
    return () => {
      cancelAnimation(hop);
      cancelAnimation(ring);
    };
  }, [hop, ring]);

  const pinStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -5 * hop.get() }] }));
  // The shadow shrinks and fades while the pin is in the air.
  const shadowStyle = useAnimatedStyle(() => ({ opacity: 0.45 - 0.25 * hop.get(), transform: [{ scaleX: 1 - 0.4 * hop.get() }] }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: 0.4 * (1 - ring.get()), transform: [{ scale: 1 + 0.4 * ring.get() }] }));

  return (
    <Tap label="Get directions" onPress={onPress} to={0.9}>
      <View style={styles.box}>
        <Animated.View style={[styles.fill, { backgroundColor: theme.brand }, ringStyle]} />
        <View style={[styles.fill, styles.center, { backgroundColor: theme.brandSoft }]}>
          <Animated.View style={pinStyle}>
            <Svg width={20} height={25} viewBox="0 0 24 30">
              <Path d="M12 1C6.2 1 1.5 5.6 1.5 11.3 1.5 18.9 12 29 12 29s10.5-10.1 10.5-17.7C22.5 5.6 17.8 1 12 1z" fill={theme.brand} />
              <Circle cx={12} cy={11.2} r={4.2} fill={common.white} />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.shadow, { backgroundColor: theme.brand }, shadowStyle]} />
        </View>
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  box: { width: 42, height: 42 },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 21 },
  center: { alignItems: 'center', justifyContent: 'center', paddingTop: 2 },
  shadow: { width: 10, height: 3, borderRadius: 2, marginTop: 1 },
});
