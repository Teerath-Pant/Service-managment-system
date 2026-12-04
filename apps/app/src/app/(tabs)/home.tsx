import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProCard } from '@/components/pro-card';
import { SectionHead } from '@/components/ui/section-head';
import { PROS, type Category, type Mode } from '@/data/pros';
import { useTheme } from '@/hooks/use-theme';
import { AddressSheet } from '@/components/address-sheet';
import { CartBar } from '@/screens/home/components/cart-bar';
import { CategoryChips } from '@/screens/home/components/category-chips';
import { HomeHeader } from '@/screens/home/components/home-header';
import { ProList } from '@/screens/home/components/pro-list';
import { PromoCarousel } from '@/screens/home/components/promo-carousel';
import { ServiceCard } from '@/screens/home/components/service-card';
import { CART_H, HEADER_H } from '@/screens/home/constants';
import { SERVICES } from '@/screens/home/data';
import type { PillKey } from '@/screens/home/types';
import { featuredPros, filterPros, toggle } from '@/screens/home/utils';
import { useAppStore } from '@/store/app-store';

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<Mode>('scheduled');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [pills, setPills] = useState<PillKey[]>([]);
  const { saved: liked, toggleSaved: toggleLike, cartCount: count, cartTotal: total, qtyInCart, addToCart, address, setAddressId } = useAppStore();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  // Browsing shows offers and shelves; a category or a search folds them away so results sit under the chips.
  const term = query.trim().toLowerCase();
  const browsing = category === null && term === '';
  const featured = featuredPros(PROS, mode);
  const results = filterPros(PROS, { category, term, pills, mode });
  const listTitle = term ? 'Results' : category ? `${category} near you` : 'All professionals';

  const clearFilters = () => {
    setPills([]);
    setCategory(null);
    setQuery('');
  };

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + HEADER_H, paddingBottom: 24 + (count > 0 ? CART_H + 12 : 0) }}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <CategoryChips selected={category} onSelect={setCategory} />
        </Animated.View>

        {browsing ? (
          <Animated.View key="shelves" entering={FadeIn.duration(260)} exiting={FadeOut.duration(160)}>
            <Animated.View entering={FadeInDown.delay(70).duration(420)}>
              <PromoCarousel />
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(140).duration(420)}>
              <SectionHead
                title={mode === 'scheduled' ? 'Top-rated near you' : 'Can reach you soonest'}
                note={mode === 'scheduled' ? 'Verified pros' : 'From 15 min'}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
                {featured.map((p) => (
                  <ProCard key={p.id} pro={p} width={236} photoH={128} mode={mode} liked={liked.includes(p.id)} onLike={() => toggleLike(p.id)} compact />
                ))}
              </ScrollView>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(210).duration(420)}>
              <SectionHead title="Most booked services" note="One tap to add" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
                {SERVICES.map((s) => (
                  <ServiceCard key={s.id} service={s} qty={qtyInCart(s.id)} onAdd={() => addToCart({ id: s.id, name: s.name, price: s.price, detail: s.from, art: s.art })} />
                ))}
              </ScrollView>
            </Animated.View>
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInDown.delay(280).duration(420)}>
          <ProList
            title={listTitle}
            pros={results}
            mode={mode}
            liked={liked}
            onLike={toggleLike}
            pills={pills}
            onTogglePill={(key) => setPills((s) => toggle(s, key))}
            onClearFilters={clearFilters}
          />
        </Animated.View>
      </Animated.ScrollView>

      <HomeHeader
        scrollY={scrollY}
        mode={mode}
        onModeChange={setMode}
        address={address}
        sheetOpen={sheetOpen}
        onOpenAddresses={() => setSheetOpen(true)}
        cartCount={count}
        query={query}
        onQueryChange={setQuery}
        inputRef={inputRef}
      />
      <CartBar count={count} total={total} bottom={10} />
      <AddressSheet
        open={sheetOpen}
        selected={address.id}
        onClose={() => setSheetOpen(false)}
        onSelect={(id) => {
          setAddressId(id);
          setTimeout(() => setSheetOpen(false), 220);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  shelf: { paddingHorizontal: 16, gap: 12 },
});
