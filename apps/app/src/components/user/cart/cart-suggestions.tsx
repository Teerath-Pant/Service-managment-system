import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { toast } from 'sonner-native';

import { Cover } from '@/components/shared/ui/cover';
import { useAppStore } from '@/lib/shared/app-store';
import { toService, type Package } from '@/lib/shared/catalog';
import { money } from '@/lib/shared/format';
import { useTheme } from '@/lib/shared/use-theme';
import { useCartSuggestions, type AddonSuggestion } from '@/lib/user/cart';

const GAP = 10;
const ADDON_W = 168;
const SERVICE_W = 140;
const MOVE = LinearTransition.duration(220);
/** Fixed-width cards: the list knows each one's place without measuring. */
const layoutOf = (width: number) => (_: unknown, index: number) => ({ length: width + GAP, offset: (width + GAP) * index, index });
const addonLayout = layoutOf(ADDON_W);
const serviceLayout = layoutOf(SERVICE_W);
const Gap = () => <View style={styles.gap} />;

/** Under the bill: add-ons for the services in the cart, then services to add, each a side-scrolling row. */
export function CartSuggestions() {
  const theme = useTheme();
  const { cart, cartBusy, addToCart, setAddons } = useAppStore();
  const { addons, services } = useCartSuggestions(cart);
  // The card whose Add was tapped shows the spinner; every Add waits while the cart is saving.
  const [tapped, setTapped] = useState<string | null>(null);
  const spinning = (id: string) => cartBusy && tapped === id;

  const addAddon = (a: AddonSuggestion) => {
    setTapped(a.id);
    setAddons(a.lineId, [...a.addonIds, a.id]);
  };
  const addService = (p: Package) => {
    setTapped(p.id);
    addToCart(p.id, undefined, () => toast.success(`${p.name} added`));
  };

  if (!addons.length && !services.length) return null;

  return (
    <Animated.View entering={FadeIn.duration(300)} layout={MOVE} style={styles.wrap}>
      {addons.length ? (
        <View>
          <Text style={[styles.title, { color: theme.fg }]}>Add to your service</Text>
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
                <Text numberOfLines={1} style={[styles.note, { color: theme.muted }]}>
                  for {a.service}
                </Text>
                <View style={styles.foot}>
                  <Text style={[styles.price, { color: theme.fg }]}>+{money(a.price)}</Text>
                  <AddButton label={`Add ${a.name} to ${a.service}`} busy={cartBusy} spinning={spinning(a.id)} onPress={() => addAddon(a)} />
                </View>
              </Animated.View>
            )}
          />
        </View>
      ) : null}

      {services.length ? (
        <View>
          <Text style={[styles.title, { color: theme.fg }]}>You may also like</Text>
          <FlatList
            horizontal
            data={services}
            keyExtractor={(p) => p.id}
            showsHorizontalScrollIndicator={false}
            style={styles.bleed}
            contentContainerStyle={styles.row}
            ItemSeparatorComponent={Gap}
            getItemLayout={serviceLayout}
            initialNumToRender={3}
            renderItem={({ item: p }) => {
              const s = toService(p);
              return (
                <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} style={styles.service}>
                  <Pressable
                    role="link"
                    aria-label={`${s.name}, ${money(s.price)}`}
                    onPress={() => router.push({ pathname: '/product-detail/[id]', params: { id: s.id } })}
                    style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}
                  >
                    <Cover art={s.art} alt={s.name} width={SERVICE_W} height={104} style={styles.photo} />
                    <Text numberOfLines={2} style={[styles.name, styles.below, { color: theme.fg }]}>
                      {s.name}
                    </Text>
                    <View style={styles.prices}>
                      <Text style={[styles.price, { color: theme.fg }]}>{money(s.price)}</Text>
                      {s.mrp ? <Text style={[styles.mrp, { color: theme.muted }]}>{money(s.mrp)}</Text> : null}
                    </View>
                  </Pressable>
                  {/* Over the photo's corner, like a quick-add on a shop shelf. */}
                  <AddButton label={`Add ${s.name} to cart`} busy={cartBusy} spinning={spinning(s.id)} onPress={() => addService(p)} style={styles.onPhoto} raised />
                </Animated.View>
              );
            }}
          />
        </View>
      ) : null}
    </Animated.View>
  );
}

function AddButton({ label, busy, spinning, onPress, style, raised }: { label: string; busy: boolean; spinning: boolean; onPress: () => void; style?: StyleProp<ViewStyle>; raised?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={busy}
      disabled={busy}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.add, raised && styles.raised, { backgroundColor: theme.bg, opacity: pressed ? 0.6 : 1 }, style]}
    >
      {spinning ? (
        <ActivityIndicator size="small" color={theme.good} />
      ) : (
        <>
          <Plus size={14} color={theme.good} strokeWidth={3} />
          <Text style={[styles.addText, { color: theme.good }]}>Add</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 18, marginTop: 8 },
  title: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2, marginBottom: 10 },
  // Rows run to the screen's edges; the cart's 16 side padding moves inside them.
  bleed: { marginHorizontal: -16 },
  row: { paddingHorizontal: 16 },
  gap: { width: GAP },
  addon: { width: ADDON_W, padding: 12, borderRadius: 16 },
  service: { width: SERVICE_W },
  photo: { borderRadius: 14 },
  name: { fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },
  below: { marginTop: 8 },
  note: { fontSize: 12, marginTop: 2 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  prices: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4 },
  price: { fontSize: 14.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  mrp: { fontSize: 12, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] },
  add: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, minWidth: 64, height: 30, paddingHorizontal: 10, borderRadius: 8 },
  // Lifts the button off the photo without a border.
  raised: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  addText: { fontSize: 13, fontWeight: '800' },
  onPhoto: { position: 'absolute', top: 104 - 30 - 8, right: 8 },
});
