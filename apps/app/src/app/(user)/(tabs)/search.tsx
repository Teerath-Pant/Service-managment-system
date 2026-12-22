import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ChevronRight, Clock, SearchX, X } from 'lucide-react-native';

import { PackageRow, PackageRowSkeleton } from '@/components/user/package-row';
import { CategoryGridSkeleton } from '@/components/user/screen-skeletons';
import { Skeleton } from '@/components/shared/ui/skeleton';
import { SearchField } from '@/components/shared/ui/search-field';
import { Tap } from '@/components/shared/ui/tap';
import { Cover } from '@/components/shared/ui/cover';
import { PullFlatList, PullScrollView } from '@/components/user/pull-scroll-view';
import { AddressSheet } from '@/components/user/address-sheet';
import { UnservedCard } from '@/components/user/unserved-card';
import { useAppStore } from '@/lib/shared/app-store';
import { useTheme } from '@/lib/shared/use-theme';
import { artFor, useCategories, useSearch } from '@/lib/shared/catalog';

const MOVE = LinearTransition.springify().damping(18);
/** Space between result rows (the list's `gap`). */
const Gap = () => <View style={styles.gap} />;

export default function SearchScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const categories = useCategories();
  const { address, setAddressId } = useAppStore();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState('');
  // ponytail: kept while the app runs; persist it with the rest of the store later.
  const [recent, setRecent] = useState<string[]>([]);
  const remember = (v: string) => {
    const t = v.trim();
    if (t) setRecent((list) => [t, ...list.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6));
  };
  const searchFor = (v: string) => {
    setQuery(v);
    remember(v);
  };

  // Phones get 3 columns; wider screens fit more, with tiles never narrower than about 110.
  const cols = Math.min(6, Math.max(3, Math.floor((width - 32 + 10) / 120)));
  // Rounded down to a whole dp: tiles that add up to exactly the row's width can come out a hair too wide
  // on some phones (their pixel density), and the last one then drops to the next row, leaving a blank column.
  const tileW = Math.floor((width - 32 - (cols - 1) * 10) / cols);
  const { term, results, matchedCategories, isPending } = useSearch(query);

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      {/* Soft orange wash behind the search bar, fading into the page. */}
      <LinearGradient pointerEvents="none" colors={[theme.brandSoft, theme.bg]} style={[styles.wash, { height: insets.top + 200 }]} />
      {address?.unserved ? (
        <View style={styles.unserved}>
          <UnservedCard pin={address.raw?.postalCode} onChange={() => setSheetOpen(true)} />
        </View>
      ) : (
        <>
        <View style={styles.field}>
          <SearchField value={query} onChange={setQuery} inputRef={inputRef} onSubmit={remember} />
        </View>

        {term && results.length ? (
          // Virtualized: only the rows near the screen are built, however many match.
          <PullFlatList
            data={results}
            keyExtractor={(p) => p.id}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            initialNumToRender={8}
            windowSize={7}
            ItemSeparatorComponent={Gap}
            renderItem={({ item, index }) => (
              <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 50).duration(300)}>
                {index === 0 ? (
                  <>
                    {matchedCategories.length ? (
                      <View style={styles.cats}>
                        {matchedCategories.map((c) => (
                          <Tap key={c.id} label={c.name} role="link" onPress={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })} to={0.95}>
                            <View style={[styles.cat, { backgroundColor: theme.field }]}>
                              <Text numberOfLines={1} style={[styles.catText, { color: theme.fg }]}>
                                {c.name}
                              </Text>
                              <ChevronRight size={15} color={theme.muted} strokeWidth={2.4} />
                            </View>
                          </Tap>
                        ))}
                      </View>
                    ) : null}
                    <Text style={[styles.label, styles.count, { color: theme.muted }]}>
                      {results.length} {results.length === 1 ? 'service' : 'services'}
                    </Text>
                  </>
                ) : null}
                <PackageRow pkg={item} />
              </Animated.View>
            )}
          />
        ) : (
        <PullScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentGap={14} contentContainerStyle={styles.content}>
          {!term ? (
            <Animated.View entering={FadeIn.duration(250)} style={styles.idle}>
              {recent.length ? (
                <Animated.View layout={MOVE} exiting={FadeOut.duration(180)}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.label, { color: theme.fg }]}>Recent</Text>
                    <Text role="button" onPress={() => setRecent([])} style={[styles.clearAll, { color: theme.muted }]}>
                      Clear all
                    </Text>
                  </View>
                  <View style={[styles.recentCard, { backgroundColor: theme.surface, borderColor: theme.line }]}>
                    {recent.map((r, i) => (
                      <Animated.View key={r} entering={FadeInDown.duration(250)} exiting={FadeOut.duration(150)} layout={MOVE}>
                        {i > 0 ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
                        <View style={styles.recentRow}>
                          <Clock size={16} color={theme.muted} strokeWidth={2.2} />
                          <Text role="button" onPress={() => searchFor(r)} numberOfLines={1} style={[styles.recentText, { color: theme.fg }]}>
                            {r}
                          </Text>
                          <Tap label={`Remove ${r} from recent`} onPress={() => setRecent((list) => list.filter((x) => x !== r))} to={0.85}>
                            <X size={16} color={theme.faint} strokeWidth={2.4} />
                          </Tap>
                        </View>
                      </Animated.View>
                    ))}
                  </View>
                </Animated.View>
              ) : null}

              <Animated.View layout={MOVE}>
                <Text style={[styles.label, styles.labelGap, { color: theme.fg }]}>Browse by category</Text>
                {categories.isPending ? <CategoryGridSkeleton tileW={tileW} /> : null}
                <View style={styles.grid}>
                  {categories.data.map((c, i) => (
                    <Animated.View key={c.id} entering={FadeInDown.delay(i * 35).duration(320)} style={{ width: tileW }}>
                      <Tap label={c.name} role="link" onPress={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })}>
                        <View style={styles.tile}>
                          <Cover art={artFor(c.name, c.image)} alt="" width={tileW} height={tileW * 0.8} iconSize={26} style={styles.tileArt} />
                          <Text numberOfLines={2} style={[styles.tileText, { color: theme.fg }]}>
                            {c.name}
                          </Text>
                        </View>
                      </Tap>
                    </Animated.View>
                  ))}
                </View>
              </Animated.View>
            </Animated.View>
          ) : isPending ? (
            <Skeleton style={styles.ghost}>
              {[0, 1, 2, 3].map((i) => (
                <PackageRowSkeleton key={i} />
              ))}
            </Skeleton>
          ) : (
            <View style={styles.empty}>
              <SearchX size={34} color={theme.muted} strokeWidth={1.8} />
              <Text style={[styles.emptyTitle, { color: theme.fg }]}>No results for “{term}”</Text>
              <Text style={[styles.emptyNote, { color: theme.muted }]}>Try a service like “cleaning” or “AC”.</Text>
            </View>
          )}
        </PullScrollView>
        )}
        </>
      )}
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

const styles = StyleSheet.create({
  idle: { gap: 22 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  labelGap: { marginBottom: 10 },
  clearAll: { fontSize: 13, fontWeight: '700' },
  recentCard: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 14 },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 48 },
  recentText: { flex: 1, fontSize: 15 },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { gap: 6 },
  tileArt: { borderRadius: 16 },
  tileText: { fontSize: 12.5, fontWeight: '600', textAlign: 'center' },
  screen: { flex: 1 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0 },
  field: { paddingHorizontal: 16, paddingTop: 12 },
  content: { padding: 16, gap: 14 },
  unserved: { flex: 1, justifyContent: 'center', padding: 16 },
  label: { fontSize: 15, fontWeight: '700' },
  count: { marginBottom: 14 },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, paddingLeft: 14, paddingRight: 10, borderRadius: 18 },
  catText: { fontSize: 13.5, fontWeight: '700' },
  gap: { height: 14 },
  ghost: { gap: 14 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 17, fontWeight: '800', marginTop: 14, textAlign: 'center' },
  emptyNote: { fontSize: 14, marginTop: 6 },
});
