import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Share, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, ZoomIn, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { CalendarClock, Check, Clock } from 'lucide-react-native';

import { APP_NAME } from '@/constants/app';
import { useTheme } from '@/hooks/use-theme';
import { artFor, priceOf, usePackage, usePackageExtras } from '@/lib/catalog';
import { BOOKING_BAR_H, BookingBar } from '@/screens/product-detail/components/booking-bar';
import { Gallery } from '@/screens/product-detail/components/gallery';
import { InfoCard } from '@/screens/product-detail/components/info-card';
import { OptionLabel } from '@/screens/product-detail/components/option-label';
import { ReadMore } from '@/screens/product-detail/components/read-more';
import { BAR_H, TopBar } from '@/screens/product-detail/components/top-bar';
import { useAppStore } from '@/store/app-store';
import { minutes, money } from '@/utils/format';

/** How far the sheet's rounded top slides up over the photo. */
const OVERLAP = 24;

/** One service package: what's included, optional add-ons, and Add to cart. */
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pkg = usePackage(id);
  const { features, addons } = usePackageExtras(id);
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { saved, toggleSaved, cartCount, addToCart } = useAppStore();

  const [picked, setPicked] = useState<string[]>([]);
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

  if (pkg.isError) return <Redirect href="/home" />;
  if (!pkg.data) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: theme.bg }]}>
        <ActivityIndicator color={theme.muted} />
      </View>
    );
  }

  const p = pkg.data;
  const heroH = Math.round(width * 0.9);
  const art = artFor(p.name, p.image);
  const { price, mrp } = priceOf(p);
  const off = mrp ? Math.round((1 - price / mrp) * 100) : 0;
  const chosen = addons.filter((a) => picked.includes(a.id));
  const addonTotal = chosen.reduce((sum, a) => sum + Number(a.price), 0);
  // Server rule: add-ons count once per line, not per quantity.
  const total = price * qty + addonTotal;

  const share = () => Share.share({ message: `${p.name} on ${APP_NAME}: ${money(price)}, ${minutes(p.durationMinutes)}.` });
  const add = () => {
    addToCart(
      {
        // The server keeps one line per package; adding again raises its quantity and replaces its add-ons.
        id: p.id,
        packageId: p.id,
        addonIds: picked,
        name: p.name,
        price,
        detail: chosen.length ? `+ ${chosen.map((a) => a.name).join(', ')}` : undefined,
        art,
      },
      qty,
    );
    setAdded(true);
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: BOOKING_BAR_H + 40 }}>
        <Gallery arts={[art]} height={heroH} overlap={OVERLAP} index={0} onIndexChange={() => {}} scrollY={scrollY} />

        <View style={[styles.sheet, { backgroundColor: theme.bg }]}>
          <Animated.View entering={FadeInDown.duration(380)}>
            <Text style={[styles.eyebrow, { color: theme.muted }]}>{minutes(p.durationMinutes)}</Text>
            <Text style={[styles.title, { color: theme.fg }]}>{p.name}</Text>
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: theme.fg }]}>{money(price)}</Text>
              {mrp ? <Text style={[styles.mrp, { color: theme.muted }]}>{money(mrp)}</Text> : null}
              {off ? <Text style={[styles.off, { color: theme.fg }]}>−{off}%</Text> : null}
            </View>
          </Animated.View>

          {features.length ? (
            <Animated.View entering={FadeInDown.delay(60).duration(380)} style={styles.section}>
              <Text style={[styles.heading, { color: theme.fg }]}>What’s included</Text>
              {features.map((f) => (
                <View key={f.id} style={styles.feature}>
                  <Check size={16} color={theme.good} strokeWidth={3} />
                  <Text style={[styles.featureText, { color: theme.fg }]}>{f.title}</Text>
                </View>
              ))}
            </Animated.View>
          ) : null}

          {addons.length ? (
            <Animated.View entering={FadeInDown.delay(120).duration(380)} style={styles.section}>
              <OptionLabel name="Add-ons" value="" note={chosen.length ? `${chosen.length} added` : 'Optional'} />
              <View style={[styles.addons, { borderColor: theme.line }]}>
                {addons.map((a, i) => {
                  const on = picked.includes(a.id);
                  return (
                    <Pressable
                      key={a.id}
                      role="checkbox"
                      aria-checked={on}
                      onPress={() => setPicked((s) => (on ? s.filter((x) => x !== a.id) : [...s, a.id]))}
                      style={[styles.addon, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.line }]}
                    >
                      <View style={[styles.box, { borderColor: on ? theme.primary : theme.faint, backgroundColor: on ? theme.primary : 'transparent' }]}>
                        {on ? (
                          <Animated.View entering={ZoomIn.duration(140)}>
                            <Check size={14} color={theme.onPrimary} strokeWidth={3.2} />
                          </Animated.View>
                        ) : null}
                      </View>
                      <Text style={[styles.addonName, { color: theme.fg }]}>{a.name}</Text>
                      <Text style={[styles.addonPrice, { color: theme.fg }]}>+{money(Number(a.price))}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Animated.View>
          ) : null}

          <Animated.View entering={FadeInDown.delay(180).duration(380)} style={styles.section}>
            <InfoCard
              rows={[
                { icon: Clock, title: `Takes about ${minutes(p.durationMinutes)}`, note: 'Time at your home, per service' },
                { icon: CalendarClock, title: 'Pick your time at checkout', note: 'Then choose a professional near you' },
              ]}
            />
          </Animated.View>

          {p.description ? (
            <Animated.View entering={FadeInDown.delay(240).duration(380)} style={styles.section}>
              <ReadMore title="About" text={p.description} />
            </Animated.View>
          ) : null}
        </View>
      </Animated.ScrollView>

      <TopBar
        scrollY={scrollY}
        solidAt={heroH - OVERLAP - BAR_H}
        title={p.name}
        saved={saved.includes(p.id)}
        onToggleSaved={() => toggleSaved(p.id)}
        onShare={share}
        cartCount={cartCount}
      />
      <BookingBar qty={qty} onQty={setQty} total={total} added={added} onAdd={add} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  sheet: { marginTop: -OVERLAP, borderTopLeftRadius: OVERLAP, borderTopRightRadius: OVERLAP, paddingHorizontal: 20, paddingTop: 22 },
  eyebrow: { fontSize: 11.5, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { fontSize: 27, lineHeight: 32, fontWeight: '800', letterSpacing: -0.9, marginTop: 8 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 10 },
  price: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
  mrp: { fontSize: 15, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  off: { fontSize: 13, fontWeight: '700' },
  section: { marginTop: 26 },
  heading: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  featureText: { flex: 1, fontSize: 14.5, lineHeight: 20 },
  addons: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  addon: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  addonName: { flex: 1, fontSize: 14.5, fontWeight: '600' },
  addonPrice: { fontSize: 14.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
