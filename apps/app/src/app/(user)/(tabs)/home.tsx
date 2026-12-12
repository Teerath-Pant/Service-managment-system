import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
// Gesture-handler's ScrollView, so the sideways shelves work inside the pull-to-refresh list (also a gesture-handler one).
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeInDown, FadeOut, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SearchX } from 'lucide-react-native';

import { AddressSheet } from '@/components/user/address-sheet';
import { PackageRow } from '@/components/user/package-row';
import { SubCategorySection } from '@/components/user/sub-category-section';
import { SectionHead } from '@/components/shared/ui/section-head';
import { PullScrollView } from '@/components/user/pull-scroll-view';
import { useTheme } from '@/lib/shared/use-theme';
import { toService, useCategories, useHomeFeatured, usePackages, useSubCategories, type Package } from '@/lib/shared/catalog';
import { CartBar } from '@/components/user/home/cart-bar';
import { CategoryChips } from '@/components/user/home/category-chips';
import { HomeHeader } from '@/components/user/home/home-header';
import { ServiceCard } from '@/components/user/home/service-card';
import { CART_H, HEADER_H } from '@/components/user/home/constants';
import { useAppStore } from '@/lib/shared/app-store';

/** How far below the header the blue takes to fade into the page. */
const FADE = 150;

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const { cartCount: count, cartTotal: total, address, setAddressId } = useAppStore();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const categories = useCategories();
  const featured = usePackages({ featured: true });
  const all = usePackages();
  const subs = useSubCategories(categoryId);
  const homeFeatured = useHomeFeatured();

  // A horizontal row of package cards; used by the featured categories and the "most booked" shelf.
  const shelfOf = (packages: Package[]) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
      {packages.map((p) => {
        const s = toService(p);
        return (
          <ServiceCard key={s.id} service={s} onOpen={() => router.push({ pathname: '/product-detail/[id]', params: { id: s.id } })} />
        );
      })}
    </ScrollView>
  );

  // Browsing shows offers and the featured shelf; a category or a search folds them away.
  const term = query.trim().toLowerCase();
  const category = categories.data.find((c) => c.id === categoryId);
  // ponytail: search filters the first 100 packages on the phone; move it to the server when the catalog grows.
  const results = term ? all.data.filter((p) => `${p.name} ${p.description ?? ''}`.toLowerCase().includes(term)) : [];
  // No featured packages yet? Show the newest ones so the shelf is never empty.
  const shelf = (featured.data.length ? featured.data : all.data).slice(0, 10);

  const scrollY = useSharedValue(0);

  // Plain space between home sections.
  const band = <View style={styles.band} />;

  const loading = categories.isPending || all.isPending;
  const failed = categories.isError || all.isError;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <PullScrollView
        scrollY={scrollY}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + HEADER_H, paddingBottom: 24 + (count > 0 ? CART_H + 12 : 0) }}
      >
        {/* The header's blue carries on below it and fades out behind the categories; scrolls with the page. */}
        <LinearGradient
          pointerEvents="none"
          colors={[theme.head, theme.head, theme.bg]}
          locations={[0, (insets.top + HEADER_H) / (insets.top + HEADER_H + FADE), 1]}
          style={[styles.wash, { height: insets.top + HEADER_H + FADE }]}
        />
        <Animated.View entering={FadeInDown.duration(400)}>
          <CategoryChips categories={categories.data} selected={categoryId} onSelect={setCategoryId} />
        </Animated.View>

        {loading ? (
          <ActivityIndicator style={styles.loader} color={theme.muted} />
        ) : failed ? (
          <Empty title="Could not load services" body="Check your connection and that the server is running." action="Try again" onAction={() => void Promise.all([categories.refetch(), all.refetch()])} />
        ) : term ? (
          <Animated.View key="search" entering={FadeIn.duration(220)}>
            <SectionHead title="Results" note={`${results.length} ${results.length === 1 ? 'service' : 'services'}`} />
            <View style={styles.list}>
              {results.map((p) => (
                <PackageRow key={p.id} pkg={p} />
              ))}
            </View>
            {results.length === 0 ? <Empty title="No services match" body="Try a shorter or different word." action="Clear search" onAction={() => setQuery('')} /> : null}
          </Animated.View>
        ) : category ? (
          <Animated.View key={category.id} entering={FadeIn.duration(220)}>
            {subs.isPending ? <ActivityIndicator style={styles.loader} color={theme.muted} /> : null}
            {subs.data.map((s) => (
              <SubCategorySection key={s.id} sub={s} />
            ))}
            {!subs.isPending && subs.data.length === 0 ? (
              <Empty title={`No ${category.name} services yet`} body="Pick another category." action="Show all" onAction={() => setCategoryId(null)} />
            ) : null}
          </Animated.View>
        ) : (
          <Animated.View key="shelves" entering={FadeIn.duration(260)} exiting={FadeOut.duration(160)}>
            {homeFeatured.data.map((c, i) => (
              <Animated.View key={c.id} entering={FadeInDown.delay(110 + i * 40).duration(420)}>
                {band}
                <SectionHead title={c.name} note="See all" onNote={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })} />
                {shelfOf(c.packages)}
              </Animated.View>
            ))}

            {shelf.length ? (
              <Animated.View entering={FadeInDown.delay(140).duration(420)}>
                {band}
                <SectionHead title={featured.data.length ? 'Most booked services' : 'Services'} note="One tap to add" />
                {shelfOf(shelf)}
              </Animated.View>
            ) : (
              <Empty title="No services yet" body="Services added from the admin panel show up here." />
            )}

            <Animated.View entering={FadeInDown.delay(210).duration(420)}>
              {band}
              <SectionHead title="All services" note={`${all.data.length}`} />
              <View style={styles.list}>
                {all.data.map((p) => (
                  <PackageRow key={p.id} pkg={p} />
                ))}
              </View>
            </Animated.View>
          </Animated.View>
        )}
      </PullScrollView>

      <HomeHeader
        scrollY={scrollY}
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
        selected={address?.id ?? null}
        onClose={() => setSheetOpen(false)}
        onSelect={(id) => {
          setAddressId(id);
          setTimeout(() => setSheetOpen(false), 220);
        }}
      />
    </View>
  );
}

function Empty({ title, body, action, onAction }: { title: string; body: string; action?: string; onAction?: () => void }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeIn.delay(120).duration(260)} style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
        <SearchX size={26} color={theme.muted} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.fg }]}>{title}</Text>
      <Text style={[styles.emptyBody, { color: theme.muted }]}>{body}</Text>
      {action && onAction ? (
        <Pressable role="button" hitSlop={10} onPress={onAction} style={({ pressed }) => [styles.emptyAction, { opacity: pressed ? 0.55 : 1 }]}>
          <Text style={[styles.emptyActionLabel, { color: theme.brandInk }]}>{action}</Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  shelf: { paddingHorizontal: 16, gap: 12 },
  list: { paddingHorizontal: 16, gap: 18 },
  band: { height: 24 },
  // Behind the pull-to-refresh spinner too.
  wash: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: -1 },
  loader: { marginTop: 48 },
  empty: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 24 },
  emptyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3, marginTop: 16, textAlign: 'center' },
  emptyBody: { fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 6 },
  emptyAction: { marginTop: 16 },
  emptyActionLabel: { fontSize: 15, fontWeight: '700' },
});
