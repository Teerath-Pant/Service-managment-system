import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import { MapPin } from 'lucide-react-native';

import { Button } from '@/components/shared/ui/button';
import { useAppStore } from '@/lib/shared/app-store';
import { useSessionUser } from '@/lib/shared/auth-client';
import { useTheme } from '@/lib/shared/use-theme';
import { useAddresses } from '@/lib/user/addresses';

/** Screens the gate stays off: the form that satisfies it, its links, and signing in or up. */
const OPEN_PATHS = ['/address-form', '/legal', '/login', '/signup', '/getting-ready', '/onboarding', '/forgot-password', '/reset-password'];

/**
 * A signed-in customer can't use the app without a saved address: this covers every screen until there is one.
 * Guests browse freely. Not a native Modal, so the splash stays above it and the address form opens normally.
 */
export function AddressGate() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const { role } = useSessionUser();
  // True only once the server has answered with an empty list, never while loading or offline.
  const { none } = useAddresses();
  const { signOut } = useAppStore();

  if (role !== 'customer' || !none || OPEN_PATHS.includes(path)) return null;

  const logOut = () =>
    void signOut().then(() => {
      if (router.canDismiss()) router.dismissAll();
      router.replace('/login');
    });

  return (
    <Animated.View accessibilityViewIsModal entering={FadeIn.duration(200)} style={[styles.layer, { backgroundColor: theme.scrim }]}>
      <Animated.View role="dialog" aria-label="Add your address" entering={FadeInDown.duration(320)} style={[styles.sheet, { backgroundColor: theme.surface, paddingBottom: insets.bottom + 16 }]}>
        <PinDrop />
        <Text role="heading" style={[styles.title, { color: theme.fg }]}>
          Add your address
        </Text>
        <Text style={[styles.body, { color: theme.muted }]}>We need your service address to show what&apos;s available near you and to send professionals to your door.</Text>
        <View style={styles.action}>
          <Button label="Add address" onPress={() => router.push('/address-form')} square />
          <Button label="Log out" onPress={logOut} variant="outline" square />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

/** A map pin that hops over its spot, with rings spreading on the ground. Still with reduced motion. */
function PinDrop() {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const hop = useSharedValue(0);
  useEffect(() => {
    if (!reduced) hop.set(withRepeat(withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) }), -1, true));
  }, [reduced, hop]);
  const pin = useAnimatedStyle(() => ({ transform: [{ translateY: -18 * hop.get() }] }));
  // The shadow shrinks as the pin rises.
  const shadow = useAnimatedStyle(() => ({ opacity: 0.22 - 0.12 * hop.get(), transform: [{ scaleX: 1 - 0.45 * hop.get() }] }));
  return (
    <View style={styles.scene} accessible={false}>
      <Ripple delay={0} />
      <Ripple delay={900} />
      <Animated.View style={[styles.shadow, { backgroundColor: theme.fg }, shadow]} />
      <Animated.View style={pin}>
        <MapPin size={72} color={theme.brand} fill={theme.brandSoft} strokeWidth={1.8} />
      </Animated.View>
    </View>
  );
}

function Ripple({ delay }: { delay: number }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!reduced) p.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1)));
  }, [reduced, delay, p]);
  const style = useAnimatedStyle(() => ({ opacity: p.get() === 0 ? 0 : 0.7 * (1 - p.get()), transform: [{ scale: 0.3 + p.get() }] }));
  return <Animated.View style={[styles.ripple, { borderColor: theme.brand }, style]} />;
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end', zIndex: 10 },
  sheet: { alignItems: 'center', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 28 },
  scene: { width: 160, height: 120, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 22 },
  // Flat ovals on the ground, centred under the pin's tip.
  ripple: { position: 'absolute', bottom: 8, width: 120, height: 34, borderRadius: 60, borderWidth: 2 },
  shadow: { position: 'absolute', bottom: 19, width: 44, height: 12, borderRadius: 22 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5, marginTop: 16, textAlign: 'center' },
  body: { fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 8 },
  action: { alignSelf: 'stretch', marginTop: 24, gap: 10 },
});
