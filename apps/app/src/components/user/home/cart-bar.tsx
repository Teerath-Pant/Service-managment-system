import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition, ZoomIn, ZoomOut, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { router } from 'expo-router';
import { ChevronRight, Sparkles } from 'lucide-react-native';

import { Cover } from '@/components/shared/ui/cover';
import { Tap } from '@/components/shared/ui/tap';
import { common, tiles } from '@/constants/colors';
import { useAppStore } from '@/lib/shared/app-store';
import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

import { CART_H } from './constants';

const THUMB = 40;
const MAX_THUMBS = 3;
const FALLBACK_ART = { icon: Sparkles, ...tiles.cleaning };
const MOVE = LinearTransition.springify().damping(18);

/**
 * Floating "View cart" pill, Blinkit-style: the latest services as round photos, the count and total,
 * and an arrow. It springs up once something is in the cart and gives a small bounce when the cart changes.
 */
export function CartBar({ count, total, bottom }: { count: number; total: number; bottom: number }) {
  const theme = useTheme();
  const { cart } = useAppStore();
  const shown = count > 0;
  const t = useSharedValue(0);
  const bump = useSharedValue(1);
  const last = useRef(count);

  useEffect(() => {
    t.set(withSpring(shown ? 1 : 0, { damping: 16, stiffness: 190, mass: 0.8 }));
  }, [shown, t]);
  // A small bounce when something is added or removed while the pill is up.
  useEffect(() => {
    if (last.current && count && count !== last.current) bump.set(withSequence(withTiming(1.06, { duration: 120 }), withSpring(1, { damping: 9, stiffness: 260 })));
    last.current = count;
  }, [count, bump]);

  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, t.get() * 2), transform: [{ translateY: (1 - t.get()) * 90 }, { scale: bump.get() }] }));
  const services = count === 1 ? '1 service' : `${count} services`;
  // Newest first, so the one just added sits in front.
  const thumbs = cart.slice(-MAX_THUMBS).reverse();

  return (
    <Animated.View pointerEvents={shown ? 'box-none' : 'none'} aria-hidden={!shown} style={[styles.slot, { bottom }, style]}>
      <Tap label={`View cart, ${services}, ${money(total)}`} onPress={() => router.push('/cart')} to={0.96}>
        <Animated.View layout={MOVE} style={[styles.pill, { backgroundColor: theme.good, shadowColor: theme.good }]}>
          <View style={styles.thumbs}>
            {thumbs.map((item, i) => (
              <Animated.View
                key={item.id}
                entering={ZoomIn.springify().damping(12)}
                exiting={ZoomOut.duration(140)}
                layout={MOVE}
                style={[styles.thumb, i > 0 && styles.behind, { zIndex: MAX_THUMBS - i }]}
              >
                <Cover art={item.art ?? FALLBACK_ART} alt="" width={THUMB} height={THUMB} iconSize={18} style={styles.round} />
              </Animated.View>
            ))}
          </View>

          <View style={styles.text}>
            <Text style={styles.title}>View cart</Text>
            <Animated.Text key={`${count}:${total}`} entering={FadeInDown.duration(200)} style={styles.note}>
              {services} · {money(total)}
            </Animated.Text>
          </View>

          <View style={styles.go}>
            <ChevronRight size={20} color={common.white} strokeWidth={2.8} />
          </View>
        </Animated.View>
      </Tap>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Centred and only as wide as its content.
  slot: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  pill: {
    height: CART_H,
    borderRadius: CART_H / 2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 8,
    gap: 12,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  thumbs: { flexDirection: 'row' },
  // A white ring sets each photo apart where they overlap.
  thumb: { width: THUMB + 4, height: THUMB + 4, borderRadius: (THUMB + 4) / 2, padding: 2, backgroundColor: common.white },
  behind: { marginLeft: -20 },
  round: { borderRadius: THUMB / 2 },
  text: { minWidth: 96 },
  title: { color: common.white, fontSize: 16.5, fontWeight: '800', letterSpacing: -0.3 },
  note: { color: 'rgba(255,255,255,0.86)', fontSize: 12.5, fontWeight: '600', marginTop: 1, fontVariant: ['tabular-nums'] },
  go: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.16)' },
});
