import { useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { ZoomIn, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import { Check } from 'lucide-react-native';

import { Cover } from '@/components/ui/cover';
import { PageDots } from '@/components/ui/page-dots';
import { Tap } from '@/components/ui/tap';
import { common } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';

import { PROMO_H } from '../constants';
import { PROMOS } from '../data';
import type { Promo } from '../types';
import { toggle } from '../utils';

/** Paged offers; each card's round tile drifts and turns as you swipe. */
export function PromoCarousel() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [claimed, setClaimed] = useState<string[]>([]);
  const x = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    x.set(e.contentOffset.x);
  });

  return (
    <View>
      <Animated.ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={onScroll} scrollEventThrottle={16} aria-label="Offers">
        {PROMOS.map((p, i) => (
          <Banner key={p.id} promo={p} index={i} x={x} width={width} claimed={claimed.includes(p.id)} onClaim={() => setClaimed((s) => toggle(s, p.id))} />
        ))}
      </Animated.ScrollView>
      <View style={styles.dots}>
        <PageDots count={PROMOS.length} x={x} width={width} color={theme.fg} />
      </View>
    </View>
  );
}

type BannerProps = { promo: Promo; index: number; x: SharedValue<number>; width: number; claimed: boolean; onClaim: () => void };

function Banner({ promo, index, x, width, claimed, onClaim }: BannerProps) {
  const drift = useAnimatedStyle(() => {
    const t = Math.max(-1, Math.min(1, x.value / width - index));
    return {
      transform: [{ translateX: interpolate(t, [-1, 0, 1], [36, 0, -36]) }, { rotate: `${interpolate(t, [-1, 0, 1], [40, 0, -40])}deg` }],
    };
  });
  const label = claimed ? `${promo.eyebrow} added to your account` : `${promo.cta}: ${promo.title.replace('\n', ' ')}`;

  return (
    <View style={[styles.banner, { width }]}>
      <LinearGradient colors={promo.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <Svg width={280} height={280} style={styles.rings}>
          <Circle cx={140} cy={140} r={138} stroke={promo.ink} strokeOpacity={0.16} strokeWidth={1.5} fill="none" />
          <Circle cx={140} cy={140} r={112} fill={promo.ink} fillOpacity={0.1} />
        </Svg>
        <Animated.View pointerEvents="none" style={[styles.plate, drift]}>
          <Cover art={promo.art} alt="" width={156} height={156} iconSize={64} style={styles.platePhoto} />
        </Animated.View>
        <View style={styles.body}>
          <Text style={[styles.eyebrow, { color: promo.ink }]}>{promo.eyebrow}</Text>
          <Text style={[styles.title, { color: promo.ink }]}>{promo.title}</Text>
          <Tap label={label} onPress={onClaim} style={styles.ctaSlot}>
            <View style={[styles.cta, { backgroundColor: promo.pill }]}>
              {claimed ? (
                <Animated.View entering={ZoomIn.duration(180)}>
                  <Check size={14} color={promo.pillInk} strokeWidth={3} />
                </Animated.View>
              ) : null}
              <Text style={[styles.ctaLabel, { color: promo.pillInk }]}>{claimed ? 'Applied' : promo.cta}</Text>
            </View>
          </Tap>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { paddingHorizontal: 16, paddingTop: 14 },
  card: { height: PROMO_H, borderRadius: 22, overflow: 'hidden' },
  rings: { position: 'absolute', right: -96, top: -66 },
  plate: {
    position: 'absolute',
    right: -34,
    top: -4,
    width: 164,
    height: 164,
    borderRadius: 82,
    borderWidth: 4,
    borderColor: common.plateRing,
    shadowColor: common.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  platePhoto: { borderRadius: 78 },
  body: { flex: 1, paddingLeft: 20, paddingRight: 120, justifyContent: 'center', alignItems: 'flex-start' },
  eyebrow: { opacity: 0.82, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { fontSize: 22, lineHeight: 26, fontWeight: '800', letterSpacing: -0.7, marginTop: 5 },
  ctaSlot: { marginTop: 12 },
  cta: { height: 32, paddingHorizontal: 14, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 5 },
  ctaLabel: { fontSize: 13, fontWeight: '700' },
  dots: { marginTop: 12 },
});
