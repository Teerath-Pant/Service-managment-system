import { useEffect, type ComponentRef, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn, ZoomOut, interpolate, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Bell, ChevronDown, MapPin, ShoppingCart } from 'lucide-react-native';

import { SearchField } from '@/components/ui/search-field';
import { Tap } from '@/components/ui/tap';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';
import { pop } from '@/constants/motion';
import { common } from '@/constants/colors';

import { TOP_H } from '../constants';
import type { Address } from '@/data/addresses';

import type { Mode } from '@/data/pros';
import { ModeSwitch } from './mode-switch';


type Props = {
  scrollY: SharedValue<number>;
  mode: Mode;
  onModeChange: (m: Mode) => void;
  address: Address;
  sheetOpen: boolean;
  onOpenAddresses: () => void;
  cartCount: number;
  query: string;
  onQueryChange: (v: string) => void;
  inputRef: RefObject<ComponentRef<typeof TextInput> | null>;
};

/** Opaque header. The address row and switch scroll away; the search field sticks under the status bar. */
export function HomeHeader({ scrollY, mode, onModeChange, address, sheetOpen, onOpenAddresses, cartCount, query, onQueryChange, inputRef }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.max(0, Math.min(TOP_H, scrollY.value)) }] }));
  const fadeTop = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [0, TOP_H * 0.7], [1, 0], 'clamp') }));
  const hairline = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [TOP_H - 12, TOP_H + 8], [0, 1], 'clamp') }));

  return (
    <>
      <Animated.View style={[styles.header, { paddingTop: insets.top, backgroundColor: theme.bg }, slide]}>
        <Animated.View style={[styles.top, fadeTop]}>
          <View style={styles.addressRow}>
            <Pressable
              role="button"
              aria-label={`Service at ${address.label}, ${address.street}. Change address`}
              aria-expanded={sheetOpen}
              onPress={onOpenAddresses}
              style={({ pressed }) => [styles.addressButton, { opacity: pressed ? 0.6 : 1 }]}
            >
              <View style={[styles.pin, { backgroundColor: theme.accentSoft }]}>
                <MapPin size={18} color={theme.accentInk} strokeWidth={2.4} />
              </View>
              <View style={styles.addressLines}>
                <Text style={[styles.caption, { color: theme.muted }]}>{mode === 'scheduled' ? 'Service at' : 'Instant service at'}</Text>
                <View style={styles.addressValue}>
                  <Animated.Text key={address.id} entering={FadeIn.duration(220)} numberOfLines={1} style={[styles.addressName, { color: theme.fg }]}>
                    {address.label}, {address.street}
                  </Animated.Text>
                  <ChevronDown size={17} color={theme.fg} strokeWidth={2.6} />
                </View>
              </View>
            </Pressable>
            <BellButton />
            <Tap label={cartCount ? `Cart, ${cartCount} services` : 'Cart, empty'} onPress={() => router.push('/cart')} to={0.9}>
              <View style={[styles.cartButton, { backgroundColor: theme.field }]}>
                <ShoppingCart size={20} color={theme.fg} strokeWidth={2.1} />
                {cartCount > 0 ? <CountBadge count={cartCount} /> : null}
              </View>
            </Tap>
          </View>
          <ModeSwitch mode={mode} onChange={onModeChange} />
        </Animated.View>
        <SearchField value={query} onChange={onQueryChange} inputRef={inputRef} />
        <Animated.View style={[styles.hairline, { backgroundColor: theme.line }, hairline]} />
      </Animated.View>
      {/* Keeps the status bar clear while the header slides under it. */}
      <View pointerEvents="none" style={[styles.statusCover, { height: insets.top, backgroundColor: theme.bg }]} />
    </>
  );
}

/** Opens notifications. With unread ones it shows a dot and swings once to catch the eye. */
function BellButton() {
  const theme = useTheme();
  const unread = useAppStore().notices.filter((n) => !n.read).length;
  const swing = useSharedValue(0);
  useEffect(() => {
    if (!unread) return;
    const t = (deg: number) => withTiming(deg, { duration: 90 });
    swing.set(withDelay(600, withSequence(t(16), t(-14), t(10), t(-8), t(4), t(0))));
  }, [unread, swing]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.get()}deg` }] }));

  return (
    <Tap label={unread ? `Notifications, ${unread} unread` : 'Notifications'} onPress={() => router.push('/notifications')} to={0.9}>
      <View style={[styles.cartButton, { backgroundColor: theme.field }]}>
        <Animated.View style={[styles.bellPivot, style]}>
          <Bell size={20} color={theme.fg} strokeWidth={2.1} />
        </Animated.View>
        {unread ? (
          <Animated.View entering={ZoomIn.duration(180)} exiting={ZoomOut.duration(140)} style={[styles.unread, { backgroundColor: common.heart, borderColor: theme.field }]} />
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
      style={[styles.badge, { borderColor: theme.field, backgroundColor: theme.accent }, style]}
    >
      <Animated.Text key={count} entering={FadeInDown.duration(180)} style={[styles.badgeText, { color: theme.onAccent }]}>
        {count}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16 },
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
  hairline: { height: StyleSheet.hairlineWidth, marginTop: 10, marginHorizontal: -16 },
});
