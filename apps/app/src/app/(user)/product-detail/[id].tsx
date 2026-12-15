import { useState } from 'react';
import { ActivityIndicator, Pressable, Share, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, ZoomIn, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { CalendarClock, Check, Clock, ShoppingCart } from 'lucide-react-native';
import { common } from '@/constants/colors';
import { toast } from 'sonner-native';

import { APP_NAME } from '@/constants/app';
import { useTheme } from '@/lib/shared/use-theme';
import { artFor, priceOf, usePackage, usePackageExtras } from '@/lib/shared/catalog';
import { BOOKING_BAR_H, BookingBar } from '@/components/user/product-detail/booking-bar';
import { Gallery } from '@/components/user/product-detail/gallery';
import { InfoCard } from '@/components/shared/info-card';
import { OptionLabel } from '@/components/user/product-detail/option-label';
import { ReadMore } from '@/components/user/product-detail/read-more';
import { BAR_H, TopBar } from '@/components/user/product-detail/top-bar';
import { useAppStore } from '@/lib/shared/app-store';
import { minutes, money } from '@/lib/shared/format';

/** How far the sheet's rounded top slides up over the photo. */
const OVERLAP = 24;

/** One service package: what's included, optional add-ons, Add to cart and Book now (as on the web). */
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pkg = usePackage(id);
  const { features, addons } = usePackageExtras(id);
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { cart, cartCount, addToCart, setQty, setAddons } = useAppStore();

  // Once the package is in the cart, its add-ons live there; before that, here.
  const line = cart.find((i) => i.packageId === id);
  const [draft, setDraft] = useState<string[]>([]);
  const picked = line?.addonIds ?? draft;
  const toggle = (addonId: string) => {
    const next = picked.includes(addonId) ? picked.filter((x) => x !== addonId) : [...picked, addonId];
    if (line) setAddons(line.id, next);
    else setDraft(next);
  };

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
  const total = price + addonTotal;

  const share = () => Share.share({ message: `${p.name} on ${APP_NAME}: ${money(price)}, ${minutes(p.durationMinutes)}.` });
  // "Haircut added to cart / 2 in cart · ₹798"; a tap on the toast opens the cart.
  const added = (qty: number) => {
    const id = toast(`${p.name} added to cart`, {
      description: `${qty} in cart · ${money(price * qty + addonTotal)}${chosen.length ? ` · ${chosen.length} add-on${chosen.length > 1 ? 's' : ''}` : ''}`,
      icon: <ShoppingCart size={21} color={common.white} strokeWidth={2.2} />,
      onPress: () => {
        toast.dismiss(id);
        router.push('/cart');
      },
    });
  };
  // Guests are sent to login by addToCart. The toast shows on the tap; a server error shows its own.
  const add = () => {
    if (line) {
      setQty(line.id, line.qty + 1);
      added(line.qty + 1);
    } else {
      addToCart(p.id, picked, () => added(1));
    }
  };
  const book = () => (line ? router.push('/cart') : addToCart(p.id, picked, () => router.push('/cart')));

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
              {off ? <Text style={[styles.off, { color: theme.brandInk, backgroundColor: theme.brandSoft }]}>{off}% off</Text> : null}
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
                      onPress={() => toggle(a.id)}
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
        onShare={share}
        cartCount={cartCount}
      />
      <BookingBar total={total} inCart={line?.qty ?? 0} onAdd={add} onBook={book} />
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
  off: { fontSize: 12.5, fontWeight: '700', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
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
