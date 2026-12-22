import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { toast } from 'sonner-native';

import { Cover } from '@/components/shared/ui/cover';
import { useAppStore } from '@/lib/shared/app-store';
import { toService, type Package } from '@/lib/shared/catalog';
import { minutes, money } from '@/lib/shared/format';
import { useTheme } from '@/lib/shared/use-theme';
import { useCartSuggestions, type AddonSuggestion } from '@/lib/user/cart';

import { CartSection } from './cart-section';

const GAP = 10;
const ADDON_W = 168;
// Cards visible at once in the "You might also like" row: the last one is cut off, to show that it scrolls.
const VISIBLE = 2.6;
const MAX_SERVICES = 10;
/** Fixed-width cards: the list knows each one's place without measuring. */
const addonLayout = (_: unknown, index: number) => ({ length: ADDON_W + GAP, offset: (ADDON_W + GAP) * index, index });
const Gap = () => <View style={styles.gap} />;

/**
 * Under the cart lines, Blinkit-style: add-ons for the services in the cart (a side-scrolling row),
 * then "You might also like", a second side-scrolling row with an ADD button on each photo.
 */
export function CartSuggestions() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { cart, cartBusy, addToCart, setAddons } = useAppStore();
  const { addons, services } = useCartSuggestions(cart);
  // The card whose Add was tapped shows the spinner; every Add waits while the cart is saving.
  const [tapped, setTapped] = useState<string | null>(null);
  const spinning = (id: string) => cartBusy && tapped === id;
  // The row runs to the section card's edges (see `bleed`), so it is as wide as the card, minus one side's padding.
  const cardW = Math.floor((width - 2 * 16 - 14) / VISIBLE - GAP);
  const serviceLayout = (_: unknown, index: number) => ({ length: cardW + GAP, offset: (cardW + GAP) * index, index });

  const addAddon = (a: AddonSuggestion) => {
    setTapped(a.id);
    setAddons(a.lineId, [...a.addonIds, a.id]);
  };
  const addService = (p: Package) => {
    setTapped(p.id);
    addToCart(p.id, undefined, () => toast.success(`${p.name} added`));
  };

  return (
    <>
      {addons.length ? (
        <CartSection title="Add to your service" note="Extras for what's in your cart" delay={80}>
          <FlatList
            horizontal
            data={addons}
            keyExtractor={(a) => `${a.lineId}:${a.id}`}
            showsHorizontalScrollIndicator={false}
            style={styles.bleed}
            contentContainerStyle={styles.row}
            ItemSeparatorComponent={Gap}
            getItemLayout={addonLayout}
            initialNumToRender={3}
            renderItem={({ item: a }) => (
              <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} style={[styles.addon, { backgroundColor: theme.brandSoft }]}>
                <Text numberOfLines={2} style={[styles.name, { color: theme.fg }]}>
                  {a.name}
                </Text>
                <Text numberOfLines={1} style={[styles.meta, { color: theme.muted }]}>
                  for {a.service}
                </Text>
                <View style={styles.foot}>
                  <Text style={[styles.price, { color: theme.fg }]}>+{money(a.price)}</Text>
                  <AddButton label={`Add ${a.name} to ${a.service}`} busy={cartBusy} spinning={spinning(a.id)} onPress={() => addAddon(a)} />
                </View>
              </Animated.View>
            )}
          />
        </CartSection>
      ) : null}

      {services.length ? (
        <CartSection title="You might also like" delay={120}>
          <FlatList
            horizontal
            data={services.slice(0, MAX_SERVICES)}
            keyExtractor={(p) => p.id}
            showsHorizontalScrollIndicator={false}
            style={styles.bleed}
            contentContainerStyle={styles.row}
            ItemSeparatorComponent={Gap}
            getItemLayout={serviceLayout}
            initialNumToRender={4}
            renderItem={({ item: p }) => {
              const s = toService(p);
              return (
                <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(160)} style={{ width: cardW }}>
                  <Pressable
                    role="link"
                    aria-label={`${s.name}, ${money(s.price)}`}
                    onPress={() => router.push({ pathname: '/product-detail/[id]', params: { id: s.id } })}
                    style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}
                  >
                    <Cover art={s.art} alt={s.name} width={cardW} height={cardW} style={styles.photo} />
                    <View style={styles.prices}>
                      <Text style={[styles.price, { color: theme.fg }]}>{money(s.price)}</Text>
                      {s.mrp ? <Text style={[styles.mrp, { color: theme.muted }]}>{money(s.mrp)}</Text> : null}
                    </View>
                    <Text numberOfLines={2} style={[styles.name, { color: theme.fg }]}>
                      {s.name}
                    </Text>
                    <Text numberOfLines={1} style={[styles.meta, { color: theme.muted }]}>
                      {minutes(s.duration)}
                    </Text>
                  </Pressable>
                  {/* Over the photo's bottom edge, like Blinkit's ADD. */}
                  <AddButton label={`Add ${s.name} to cart`} busy={cartBusy} spinning={spinning(s.id)} onPress={() => addService(p)} style={[styles.onPhoto, { top: cardW - 17 }]} />
                </Animated.View>
              );
            }}
          />
        </CartSection>
      ) : null}
    </>
  );
}

/** White "ADD" with a green outline and green text; a spinner while its add is on the way. */
function AddButton({ label, busy, spinning, onPress, style }: { label: string; busy: boolean; spinning: boolean; onPress: () => void; style?: object }) {
  const theme = useTheme();
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={busy}
      disabled={busy}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.add, { backgroundColor: theme.surface, borderColor: theme.good, opacity: pressed ? 0.6 : 1 }, style]}
    >
      {spinning ? (
        <ActivityIndicator size="small" color={theme.good} />
      ) : (
        <>
          <Plus size={13} color={theme.good} strokeWidth={3} />
          <Text style={[styles.addText, { color: theme.good }]}>ADD</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The add-on and service rows run to the card's edges; the card's padding moves inside them.
  bleed: { marginHorizontal: -14 },
  row: { paddingHorizontal: 14 },
  gap: { width: GAP },
  addon: { width: ADDON_W, padding: 12, borderRadius: 14 },
  photo: { borderRadius: 14 },
  // Room under the photo for the half of the ADD button that hangs below it.
  prices: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 5, marginTop: 24 },
  name: { fontSize: 13, fontWeight: '700', letterSpacing: -0.2, lineHeight: 17, marginTop: 2 },
  meta: { fontSize: 11.5, marginTop: 3 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  price: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  mrp: { fontSize: 11.5, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  add: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, minWidth: 62, height: 34, paddingHorizontal: 10, borderRadius: 9, borderWidth: 1.2 },
  addText: { fontSize: 13.5, fontWeight: '800', letterSpacing: 0.3 },
  onPhoto: { position: 'absolute', right: 6 },
});
