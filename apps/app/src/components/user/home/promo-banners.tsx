import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
// Gesture-handler's ScrollView, so the swipe works inside the home pull-to-refresh list.
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowUpRight } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

// ponytail: dummy banners with local CC0 photos; swap for admin-managed banners when the API serves them.
const BANNERS: { id: string; kicker: string; title: string; cta: string; image: ImageSource | number }[] = [
  { id: 'welcome', kicker: 'NEW HERE?', title: 'Flat 20% off on\nyour first booking', cta: 'Book now', image: require('@/assets/images/photos/welcome-family.webp') },
  { id: 'clean', kicker: 'HOME CLEANING', title: 'Deep clean your\nhome from ₹499', cta: 'Explore', image: require('@/assets/images/photos/kitchen.webp') },
  { id: 'salon', kicker: 'SALON AT HOME', title: 'Haircut & beard\nstarting ₹199', cta: 'Explore', image: require('@/assets/images/photos/beard.webp') },
];

const GAP = 10;
const AUTO_MS = 4500;

/**
 * Offer cards under the category row: a full photo, a deep shade rising from the bottom, and the offer set on it.
 * The next card peeks in, the row moves on by itself (not while a finger is on it, nor with reduced motion),
 * and the long dot fills as the time runs.
 */
export function PromoBanners() {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const { width } = useWindowDimensions();
  const cardW = width - 44;
  const step = cardW + GAP;
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const moving = !held && !reduced;

  useEffect(() => {
    if (!moving) return;
    const id = setTimeout(() => {
      const next = (index + 1) % BANNERS.length;
      list.current?.scrollTo({ x: next * step, animated: true });
      setIndex(next);
    }, AUTO_MS);
    return () => clearTimeout(id);
  }, [index, moving, step]);

  return (
    <Animated.View entering={FadeInDown.delay(80).duration(420)} style={styles.wrap}>
      <ScrollView
        ref={list}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={step}
        contentContainerStyle={styles.row}
        onScrollBeginDrag={() => setHeld(true)}
        onScrollEndDrag={() => setHeld(false)}
        onMomentumScrollEnd={(e) => setIndex(Math.min(BANNERS.length - 1, Math.round(e.nativeEvent.contentOffset.x / step)))}
      >
        {BANNERS.map((b) => (
          <Tap key={b.id} label={`${b.title.replace('\n', ' ')}. ${b.cta}`} role="link" onPress={() => router.push('/search')} to={0.98}>
            <View style={[styles.card, { width: cardW, backgroundColor: theme.field }]}>
              <Image source={b.image} alt="" contentFit="cover" transition={250} style={StyleSheet.absoluteFill} />
              <LinearGradient colors={['rgba(8,12,40,0)', 'rgba(8,12,40,0.35)', 'rgba(8,12,40,0.9)']} locations={[0.2, 0.55, 1]} style={StyleSheet.absoluteFill} />
              <Text style={styles.kicker}>{b.kicker}</Text>
              <View style={styles.foot}>
                <Text style={styles.title}>{b.title}</Text>
                <View style={styles.cta}>
                  <Text style={styles.ctaText}>{b.cta}</Text>
                  <ArrowUpRight size={13} color={common.ink} strokeWidth={2.6} />
                </View>
              </View>
            </View>
          </Tap>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {BANNERS.map((b, i) => (
          <View key={b.id} style={[styles.dot, { backgroundColor: theme.track, width: i === index ? 22 : 6 }]}>
            {i === index ? <Fill run={moving} color={theme.fg} /> : null}
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

/** The active dot: fills while the card waits to move on, or is simply full when it won't. */
function Fill({ run, color }: { run: boolean; color: string }) {
  const p = useSharedValue(run ? 0 : 1);
  useEffect(() => {
    p.set(run ? 0 : 1);
    if (run) p.set(withTiming(1, { duration: AUTO_MS, easing: Easing.linear }));
  }, [run, p]);
  const style = useAnimatedStyle(() => ({ width: `${p.get() * 100}%` }));
  return <Animated.View style={[styles.fill, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  // The next home section opens with a 24px band plus the heading's own 22px top padding.
  // Cancel the band, so only the heading's padding sits under the dots.
  wrap: { marginTop: 16, marginBottom: -24 },
  row: { paddingHorizontal: 16, gap: GAP },
  card: { height: 196, borderRadius: 24, overflow: 'hidden', justifyContent: 'space-between', padding: 16 },
  // Plain text on the photo: a soft shadow keeps it readable.
  kicker: { color: common.white, fontSize: 11, fontWeight: '800', letterSpacing: 1.3, textShadowColor: 'rgba(0,0,0,0.45)', textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  foot: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, color: common.white, fontSize: 21, fontWeight: '800', letterSpacing: -0.5, lineHeight: 26 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 32, paddingHorizontal: 12, borderRadius: 10, backgroundColor: common.white },
  ctaText: { color: common.ink, fontSize: 11.5, fontWeight: '800', letterSpacing: 0.2 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 10 },
  dot: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
});
