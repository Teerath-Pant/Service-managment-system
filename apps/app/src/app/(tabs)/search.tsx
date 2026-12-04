import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Clock, SearchX, TrendingUp, X } from 'lucide-react-native';

import { ProCard } from '@/components/pro-card';
import { SearchField } from '@/components/ui/search-field';
import { Tap } from '@/components/ui/tap';
import { Cover } from '@/components/ui/cover';
import { ART, CATEGORIES, PROS, type Pro } from '@/data/pros';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

const MOVE = LinearTransition.springify().damping(18);
const POPULAR = ['AC repair', 'Bathroom cleaning', 'Haircut', 'Plumber', 'Electrician', 'Massage'];

// ponytail: plain substring match over local data; move to a server search endpoint when the catalogue grows.
const matches = (p: Pro, term: string) =>
  [p.name, p.blurb, ...p.categories, ...p.services.map((s) => s.name)].some((text) => text.toLowerCase().includes(term));

export default function SearchScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { saved, toggleSaved } = useAppStore();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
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

  const tileW = (width - 32 - 2 * 10) / 3;
  const term = query.trim().toLowerCase();
  const results = term ? PROS.filter((p) => matches(p, term)) : [];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Text role="heading" style={[styles.title, { color: theme.fg }]}>
        Search
      </Text>
      <View style={styles.field}>
        <SearchField value={query} onChange={setQuery} inputRef={inputRef} onSubmit={remember} />
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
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
              <View style={styles.labelRow}>
                <Text style={[styles.label, { color: theme.fg }]}>Trending</Text>
                <TrendingUp size={16} color={theme.muted} strokeWidth={2.2} />
              </View>
              <View style={styles.chips}>
                {POPULAR.map((p, i) => (
                  <Animated.View key={p} entering={FadeInDown.delay(i * 40).duration(300)}>
                    <Tap label={`Search ${p}`} onPress={() => searchFor(p)}>
                      <View style={[styles.chip, { backgroundColor: theme.field }]}>
                        <Text style={[styles.chipText, { color: theme.fg }]}>{p}</Text>
                      </View>
                    </Tap>
                  </Animated.View>
                ))}
              </View>
            </Animated.View>

            <Animated.View layout={MOVE}>
              <Text style={[styles.label, styles.labelGap, { color: theme.fg }]}>Browse by category</Text>
              <View style={styles.grid}>
                {CATEGORIES.map((c, i) => (
                  <Animated.View key={c} entering={FadeInDown.delay(120 + i * 35).duration(320)} style={{ width: tileW }}>
                    <Tap label={`Search ${c}`} onPress={() => searchFor(c)}>
                      <View style={styles.tile}>
                        <Cover art={ART[c]} alt="" width={tileW} height={tileW * 0.8} iconSize={26} style={styles.tileArt} />
                        <Text numberOfLines={2} style={[styles.tileText, { color: theme.fg }]}>
                          {c}
                        </Text>
                      </View>
                    </Tap>
                  </Animated.View>
                ))}
              </View>
            </Animated.View>
          </Animated.View>
        ) : results.length ? (
          <>
            <Text style={[styles.label, { color: theme.muted }]}>
              {results.length} {results.length === 1 ? 'professional' : 'professionals'}
            </Text>
            {results.map((p, i) => (
              <Animated.View key={p.id} entering={FadeInDown.delay(i * 60).duration(320)}>
                <ProCard pro={p} width={width - 32} photoH={150} mode="scheduled" liked={saved.includes(p.id)} onLike={() => toggleSaved(p.id)} />
              </Animated.View>
            ))}
          </>
        ) : (
          <View style={styles.empty}>
            <SearchX size={34} color={theme.muted} strokeWidth={1.8} />
            <Text style={[styles.emptyTitle, { color: theme.fg }]}>No results for “{query.trim()}”</Text>
            <Text style={[styles.emptyNote, { color: theme.muted }]}>Try a service like “cleaning” or “AC”.</Text>
          </View>
        )}
      </ScrollView>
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
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.9, paddingHorizontal: 16, paddingTop: 12 },
  field: { paddingHorizontal: 16, paddingTop: 14 },
  content: { padding: 16, gap: 14 },
  label: { fontSize: 15, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 38, paddingHorizontal: 15, borderRadius: 19, justifyContent: 'center' },
  chipText: { fontSize: 13.5, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 17, fontWeight: '800', marginTop: 14, textAlign: 'center' },
  emptyNote: { fontSize: 14, marginTop: 6 },
});
