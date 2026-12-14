import { useCallback, useEffect, type ComponentRef, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn, ZoomOut, interpolate, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Bell, ChevronDown, MapPin, ShoppingCart } from 'lucide-react-native';

import { SearchField } from '@/components/shared/ui/search-field';
import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { useSessionUser } from '@/lib/shared/auth-client';
import { useUnreadCount } from '@/lib/shared/notifications';
import { pop } from '@/constants/motion';
import { common } from '@/constants/colors';

import { TOP_H } from './constants';
import type { Address } from '@/data/addresses';

type Props = {
  scrollY: SharedValue<number>;
  address: Address | null;
  sheetOpen: boolean;
  onOpenAddresses: () => void;
  cartCount: number;
  query: string;
  onQueryChange: (v: string) => void;
  inputRef: RefObject<ComponentRef<typeof TextInput> | null>;
};

/**
 * Blue header (white text) whose colour carries on into the page and fades out behind the categories
 * (the fade is drawn by the home screen). The address row scrolls away; the search field sticks under the status bar.
 */
export function HomeHeader({ scrollY, address, sheetOpen, onOpenAddresses, cartCount, query, onQueryChange, inputRef }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  // White clock and icons over the blue band while home is on screen.
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle('light');
      return () => StatusBar.setStyle('auto');
    }, []),
  );

  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.max(0, Math.min(TOP_H, scrollY.value)) }] }));
  const fadeTop = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [0, TOP_H * 0.7], [1, 0], 'clamp') }));

  return (
    <>
      {/* Flipkart-style: blue only behind the status bar and the address row; the search sits on the page colour. */}
      <Animated.View style={[styles.header, { backgroundColor: theme.bg }, slide]}>
        <View style={[styles.band, { paddingTop: insets.top, backgroundColor: theme.head }]}>
        <Animated.View style={[styles.top, fadeTop]}>
          <View style={styles.addressRow}>
            <Pressable
              role="button"
              aria-label={address ? `Service at ${address.label}, ${address.street}. Change address` : 'Add your address'}
              aria-expanded={sheetOpen}
              onPress={onOpenAddresses}
              style={({ pressed }) => [styles.addressButton, { opacity: pressed ? 0.6 : 1 }]}
            >
              <View style={[styles.pin, { backgroundColor: common.onHeadFill }]}>
                <MapPin size={18} color={common.white} strokeWidth={2.4} />
              </View>
              <View style={styles.addressLines}>
                <Text style={[styles.caption, { color: common.onHeadMuted }]}>Service at</Text>
                <View style={styles.addressValue}>
                  <Animated.Text key={address?.id ?? 'none'} entering={FadeIn.duration(220)} numberOfLines={1} style={[styles.addressName, { color: common.white }]}>
                    {address ? `${address.label}, ${address.street}` : 'Add your address'}
                  </Animated.Text>
                  <ChevronDown size={17} color={common.white} strokeWidth={2.6} />
                </View>
              </View>
            </Pressable>
            <BellButton />
            <Tap label={cartCount ? `Cart, ${cartCount} services` : 'Cart, empty'} onPress={() => router.push('/cart')} to={0.9}>
              <View style={styles.cartButton}>
                <ShoppingCart size={20} color={common.white} strokeWidth={2.1} />
                {cartCount > 0 ? <CountBadge count={cartCount} /> : null}
              </View>
            </Tap>
          </View>
        </Animated.View>
        </View>
        <View style={styles.searchRow}>
          <SearchField value={query} onChange={onQueryChange} inputRef={inputRef} />
        </View>
      </Animated.View>
      {/* Keeps the status bar clear while the header slides under it. */}
      <View pointerEvents="none" style={[styles.statusCover, { height: insets.top, backgroundColor: theme.head }]} />
    </>
  );
}

/** Opens notifications. With unread ones it shows a dot and swings once to catch the eye. */
function BellButton() {
  const theme = useTheme();
  const unread = useUnreadCount();
  const { user } = useSessionUser();
  const swing = useSharedValue(0);
  useEffect(() => {
    if (!unread) return;
    const t = (deg: number) => withTiming(deg, { duration: 90 });
    swing.set(withDelay(600, withSequence(t(16), t(-14), t(10), t(-8), t(4), t(0))));
  }, [unread, swing]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.get()}deg` }] }));

  return (
    <Tap label={unread ? `Notifications, ${unread} unread` : 'Notifications'} onPress={() => router.push(user ? '/notifications' : '/login')} to={0.9}>
      <View style={styles.cartButton}>
        <Animated.View style={[styles.bellPivot, style]}>
          <Bell size={20} color={common.white} strokeWidth={2.1} />
        </Animated.View>
        {unread ? (
          <Animated.View entering={ZoomIn.duration(180)} exiting={ZoomOut.duration(140)} style={[styles.unread, { backgroundColor: common.heart, borderColor: theme.head }]} />
        ) : null}
      </View>
    </Tap>
  );
}

/** Cart count: pops on change, the new digit rolls in. */
function CountBadge({ count }: { count: number }) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.set(pop(1.4));
  }, [count, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View
      pointerEvents="none"
      entering={ZoomIn.duration(180)}
      exiting={ZoomOut.duration(140)}
      style={[styles.badge, { borderColor: theme.head, backgroundColor: theme.brand }, style]}
    >
      <Animated.Text key={count} entering={FadeInDown.duration(180)} style={[styles.badgeText, { color: common.white }]}>
        {count}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', top: 0, left: 0, right: 0, paddingBottom: 10 },
  band: { paddingHorizontal: 16 },
  searchRow: { paddingHorizontal: 16, paddingTop: 10 },
  statusCover: { position: 'absolute', top: 0, left: 0, right: 0 },
  top: { height: TOP_H },
  addressRow: { height: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  addressButton: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  pin: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  addressLines: { flex: 1 },
  caption: { fontSize: 12, fontWeight: '500', lineHeight: 16 },
  addressValue: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  addressName: { fontSize: 16.5, fontWeight: '700', letterSpacing: -0.3, lineHeight: 22, flexShrink: 1 },
  cartButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  bellPivot: { transformOrigin: 'top' },
  unread: { position: 'absolute', top: 9, right: 10, width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  badge: { position: 'absolute', top: -3, right: -3, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 4, borderWidth: 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  badgeText: { fontSize: 10.5, fontWeight: '800', lineHeight: 13, fontVariant: ['tabular-nums'] },
});
