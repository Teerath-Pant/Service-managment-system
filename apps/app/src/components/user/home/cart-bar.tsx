import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';

import { CART_H } from './constants';
import { money } from '@/lib/shared/format';

/** Slides up once something is in the cart; count and total roll in on change. */
export function CartBar({ count, total, bottom }: { count: number; total: number; bottom: number }) {
  const theme = useTheme();
  const shown = count > 0;
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withSpring(shown ? 1 : 0, { damping: 16, stiffness: 190, mass: 0.8 }));
  }, [shown, t]);
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, t.value * 2), transform: [{ translateY: (1 - t.value) * 90 }] }));
  const services = count === 1 ? '1 service' : `${count} services`;
  const ink = { color: theme.onAccent };

  return (
    <Animated.View pointerEvents={shown ? 'auto' : 'none'} aria-hidden={!shown} style={[styles.slot, { bottom }, style]}>
      <Tap label={`View cart, ${services}, ${money(total)}`} onPress={() => router.push('/cart')} to={0.97}>
        <View style={[styles.cart, { backgroundColor: theme.accent, shadowColor: theme.accentShadow }]}>
          <View style={[styles.count, { backgroundColor: theme.onAccentFaint }]}>
            <Animated.Text key={count} entering={FadeInDown.duration(200)} style={[styles.countText, ink]}>
              {count}
            </Animated.Text>
          </View>
          <View style={styles.text}>
            <Text style={[styles.title, ink]}>View cart</Text>
            <Text style={[styles.note, { color: theme.onAccentMuted }]}>{services} · Pick a slot next</Text>
          </View>
          <Animated.Text key={total} entering={FadeInDown.duration(200)} style={[styles.total, ink]}>
            {money(total)}
          </Animated.Text>
          <ChevronRight size={18} color={theme.onAccent} strokeWidth={2.6} />
        </View>
      </Tap>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slot: { position: 'absolute', left: 16, right: 16 },
  cart: {
    height: CART_H,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    paddingRight: 12,
    gap: 10,
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  count: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  countText: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  text: { flex: 1 },
  title: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2 },
  note: { fontSize: 12.5, marginTop: 1 },
  total: { fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
