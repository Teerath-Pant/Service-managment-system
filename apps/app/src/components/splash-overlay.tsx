import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, Keyframe } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as SplashScreen from 'expo-splash-screen';

import { LogoMark } from '@/components/ui/logo';
import { useTheme } from '@/hooks/use-theme';

// Matches `imageWidth` of the expo-splash-screen plugin in app.json, so the hand-off is seamless.
const MARK = 96;
const DURATION = 520;

const fadeOut = new Keyframe({
  0: { opacity: 1, transform: [{ scale: 1 }] },
  35: { opacity: 1, transform: [{ scale: 0.94 }], easing: Easing.out(Easing.quad) },
  100: { opacity: 0, transform: [{ scale: 1.25 }], easing: Easing.in(Easing.cubic) },
});

/** Copies the native splash, hides it, then lets the logo dip and fade into the app. */
export function SplashOverlay() {
  const theme = useTheme();
  const [leaving, setLeaving] = useState(false);
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  const layer = [styles.layer, { backgroundColor: theme.bg }];
  return leaving ? (
    <Animated.View
      pointerEvents="none"
      entering={fadeOut.duration(DURATION).withCallback((finished) => {
        'worklet';
        if (finished) scheduleOnRN(setVisible, false);
      })}
      style={layer}
    >
      <LogoMark size={MARK} />
    </Animated.View>
  ) : (
    <View onLayout={() => SplashScreen.hideAsync().finally(() => setLeaving(true))} style={layer}>
      <LogoMark size={MARK} />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
});
