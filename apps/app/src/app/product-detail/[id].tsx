import { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { BadgeCheck, CalendarClock, RotateCcw, Star } from 'lucide-react-native';

import type { Art } from '@/components/ui/cover';
import { SlotPicker } from '@/components/slot-picker';
import { APP_NAME } from '@/constants/app';
import { common } from '@/constants/colors';
import { PROS, SLOTS } from '@/data/pros';
import { reviewsFor } from '@/data/reviews';
import { useTheme } from '@/hooks/use-theme';
import { BOOKING_BAR_H, BookingBar } from '@/screens/product-detail/components/booking-bar';
import { InfoCard } from '@/screens/product-detail/components/info-card';
import { OptionLabel } from '@/screens/product-detail/components/option-label';
import { Gallery } from '@/screens/product-detail/components/gallery';
import { BAR_H, TopBar } from '@/screens/product-detail/components/top-bar';
import { ReadMore } from '@/screens/product-detail/components/read-more';
import { ReviewsSection } from '@/screens/product-detail/components/reviews-section';
import { ServicePicker } from '@/screens/product-detail/components/service-picker';
import { useAppStore } from '@/store/app-store';
import { minutes, money } from '@/utils/format';

/** How far the sheet's rounded top slides up over the photo. */
const OVERLAP = 24;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pro = PROS.find((p) => p.id === id);
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { saved, toggleSaved, cartCount, addToCart } = useAppStore();

  const [serviceIdx, setServiceIdx] = useState(0);
  const [slot, setSlot] = useState(() => SLOTS.find((s) => !pro?.booked.includes(s)) ?? SLOTS[0]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // "Added to cart" shows briefly, then the button returns to the price.
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1400);
    return () => clearTimeout(t);
  }, [added]);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  if (!pro) return <Redirect href="/home" />;

  const heroH = Math.round(width * 1.02);
  const service = pro.services[serviceIdx];
  const arts: Art[] = pro.services.map((s) => ({ icon: s.icon, bg: pro.art.bg, ink: pro.art.ink, image: s.image }));
  const off = service.mrp ? Math.round((1 - service.price / service.mrp) * 100) : 0;
  const day = pro.today ? 'Today' : 'Tomorrow';
  const freeSlots = SLOTS.length - pro.booked.length;

  const share = () => Share.share({ message: `${pro.name} on ${APP_NAME}: rated ${pro.rating} by ${pro.jobs} customers. ${pro.blurb}.` });
  const add = () => {
    addToCart({ id: `${pro.id}:${service.id}:${slot}`, name: service.name, price: service.price, detail: pro.name, slot: `${day}, ${slot}`, art: arts[serviceIdx] }, qty);
    setAdded(true);
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: BOOKING_BAR_H + 40 }}>
        <Gallery arts={arts} height={heroH} overlap={OVERLAP} index={serviceIdx} onIndexChange={setServiceIdx} scrollY={scrollY} />

        <View style={[styles.sheet, { backgroundColor: theme.bg }]}>
          <Animated.View entering={FadeInDown.duration(380)}>
            <View style={styles.eyebrowRow}>
              <Text numberOfLines={1} style={[styles.eyebrow, { color: theme.muted }]}>
                {pro.categories[0]} · {pro.km.toFixed(1)} km away
              </Text>
              <View style={styles.rating}>
                <Star size={13} color={common.star} fill={common.star} />
                <Text style={[styles.ratingValue, { color: theme.fg }]}>{pro.rating.toFixed(1)}</Text>
                <Text style={[styles.ratingCount, { color: theme.muted }]}>({pro.jobs})</Text>
              </View>
            </View>

            <View style={styles.titleRow}>
              <Text style={[styles.title, { color: theme.fg }]}>{pro.name}</Text>
              {pro.verified ? <BadgeCheck size={20} color={theme.verified} strokeWidth={2.4} aria-label="Verified" /> : null}
            </View>

            <View style={styles.priceRow}>
              <Animated.Text key={service.id} entering={FadeInDown.duration(180)} style={[styles.price, { color: theme.fg }]}>
                {money(service.price)}
              </Animated.Text>
              {service.mrp ? <Text style={[styles.mrp, { color: theme.muted }]}>{money(service.mrp)}</Text> : null}
              {off ? <Text style={[styles.off, { color: theme.fg }]}>−{off}%</Text> : null}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(60).duration(380)} style={styles.section}>
            <OptionLabel name="Service" value={`${service.name} · ${minutes(service.duration)}`} />
            <ServicePicker arts={arts} names={pro.services.map((s) => s.name)} selected={serviceIdx} onSelect={setServiceIdx} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120).duration(380)} style={styles.section}>
            <OptionLabel name="Time" value={`(${day.toLowerCase()})`} note={`${freeSlots} of ${SLOTS.length} free`} />
            <SlotPicker slots={SLOTS} booked={pro.booked} selected={slot} onSelect={setSlot} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(180).duration(380)} style={styles.section}>
            <InfoCard
              rows={[
                { icon: CalendarClock, title: `Next free: ${pro.slot}`, note: `Or at your door in ${pro.arrive} min with Instant` },
                { icon: RotateCcw, title: 'Free re-service in 7 days', note: 'Not happy? They come back at no cost.' },
              ]}
            />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(240).duration(380)} style={styles.section}>
            <ReadMore title="About" text={pro.about} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(380)} style={styles.section}>
            <ReviewsSection rating={pro.rating} count={pro.jobs} reviews={reviewsFor(pro)} />
          </Animated.View>
        </View>
      </Animated.ScrollView>

      <TopBar
        scrollY={scrollY}
        solidAt={heroH - OVERLAP - BAR_H}
        title={pro.name}
        saved={saved.includes(pro.id)}
        onToggleSaved={() => toggleSaved(pro.id)}
        onShare={share}
        cartCount={cartCount}
      />
      <BookingBar qty={qty} onQty={setQty} total={service.price * qty} added={added} onAdd={add} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  sheet: { marginTop: -OVERLAP, borderTopLeftRadius: OVERLAP, borderTopRightRadius: OVERLAP, paddingHorizontal: 20, paddingTop: 22 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  eyebrow: { flex: 1, fontSize: 11.5, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingValue: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  ratingCount: { fontSize: 13, fontVariant: ['tabular-nums'] },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  title: { flexShrink: 1, fontSize: 27, lineHeight: 32, fontWeight: '800', letterSpacing: -0.9 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 10 },
  price: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
  mrp: { fontSize: 15, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  off: { fontSize: 13, fontWeight: '700' },
  section: { marginTop: 26 },
});
