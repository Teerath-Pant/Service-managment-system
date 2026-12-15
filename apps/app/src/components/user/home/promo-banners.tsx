import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
// Gesture-handler's ScrollView, so the swipe works inside the home pull-to-refresh list.
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

import { Tap } from '@/components/shared/ui/tap';
import { promos } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

// ponytail: dummy banners with local CC0 photos; swap for admin-managed banners when the API serves them.
const BANNERS: { id: string; kicker: string; title: string; cta: string; image: ImageSource | number; tone: (typeof promos)[keyof typeof promos] }[] = [
  { id: 'welcome', kicker: 'NEW HERE?', title: 'Flat 20% off on\nyour first booking', cta: 'Book now', image: require('@/assets/images/photos/welcome-family.webp'), tone: promos.welcome },
  { id: 'clean', kicker: 'HOME CLEANING', title: 'Deep clean your\nhome from ₹499', cta: 'Explore', image: require('@/assets/images/photos/kitchen.webp'), tone: promos.plus },
  { id: 'salon', kicker: 'SALON AT HOME', title: 'Haircut & beard\nstarting ₹199', cta: 'Explore', image: require('@/assets/images/photos/beard.webp'), tone: promos.summer },
];

const GAP = 12;

/** Swipeable offer banners under the category row; dots show which one is in view. */
export function PromoBanners() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const cardW = width - 32;
  const [index, setIndex] = useState(0);

  return (
    <Animated.View entering={FadeInDown.delay(80).duration(420)} style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={cardW + GAP}
        contentContainerStyle={styles.row}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / (cardW + GAP)))}
      >
        {BANNERS.map((b) => (
          <Tap key={b.id} label={`${b.title.replace('\n', ' ')}. ${b.cta}`} role="link" onPress={() => router.push('/search')} to={0.98}>
            <View style={[styles.card, { width: cardW }]}>
              <Image source={b.image} alt="" contentFit="cover" style={StyleSheet.absoluteFill} />
              {/* Solid colour on the left for the text, fading to the photo on the right. */}
              <LinearGradient colors={[b.tone.gradient[1], b.tone.gradient[0], 'transparent']} locations={[0, 0.45, 0.85]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
              <View style={styles.body}>
                <Text style={[styles.kicker, { color: b.tone.ink }]}>{b.kicker}</Text>
                <Text style={[styles.title, { color: b.tone.ink }]}>{b.title}</Text>
                <View style={[styles.pill, { backgroundColor: b.tone.pill }]}>
                  <Text style={[styles.pillText, { color: b.tone.pillInk }]}>{b.cta}</Text>
                </View>
              </View>
            </View>
          </Tap>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {BANNERS.map((b, i) => (
          <View key={b.id} style={[styles.dot, { backgroundColor: i === index ? theme.fg : theme.track, width: i === index ? 16 : 6 }]} />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // The next home section opens with a 24px band plus the heading's own 22px top padding.
  // Cancel the band, so only the heading's padding sits under the dots.
  wrap: { marginTop: 16, marginBottom: -24 },
  row: { paddingHorizontal: 16, gap: GAP },
  card: { height: 180, borderRadius: 20, overflow: 'hidden' },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 18, gap: 6 },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2, opacity: 0.85 },
  title: { fontSize: 19, fontWeight: '800', letterSpacing: -0.4, lineHeight: 24 },
  pill: { alignSelf: 'flex-start', height: 30, paddingHorizontal: 14, borderRadius: 15, justifyContent: 'center', marginTop: 4 },
  pillText: { fontSize: 12.5, fontWeight: '800' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 8 },
  dot: { height: 6, borderRadius: 3 },
});
