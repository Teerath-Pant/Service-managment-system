import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SearchX } from 'lucide-react-native';

import { ProCard } from '@/components/pro-card';
import { SectionHead } from '@/components/ui/section-head';
import { useTheme } from '@/hooks/use-theme';

import { MOVE } from '../constants';
import { PILLS } from '../data';
import type { Mode, Pro } from '@/data/pros';

import type { PillKey } from '../types';
import { FilterPill } from './filter-pill';


type Props = {
  title: string;
  pros: Pro[];
  mode: Mode;
  liked: string[];
  onLike: (id: string) => void;
  pills: PillKey[];
  onTogglePill: (key: PillKey) => void;
  onClearFilters: () => void;
};

/** Filter pills and the full list of professionals; cards glide into place as filters change. */
export function ProList({ title, pros, mode, liked, onLike, pills, onTogglePill, onClearFilters }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  return (
    <>
      {/* Only fixed-size blocks get a layout transition, so they glide without stretching. */}
      <Animated.View layout={MOVE}>
        <SectionHead title={title} note={`${pros.length} ${pros.length === 1 ? 'pro' : 'pros'}`} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          {PILLS.map((p) => (
            <FilterPill key={p.key} label={p.label} on={pills.includes(p.key)} onPress={() => onTogglePill(p.key)} />
          ))}
        </ScrollView>
      </Animated.View>
      <View style={styles.list}>
        {pros.map((p) => (
          <Animated.View key={p.id} layout={MOVE} entering={FadeIn.duration(260)} exiting={FadeOut.duration(160)}>
            <ProCard pro={p} width={width - 32} photoH={150} mode={mode} liked={liked.includes(p.id)} onLike={() => onLike(p.id)} />
          </Animated.View>
        ))}
        {pros.length === 0 ? (
          <Animated.View entering={FadeIn.delay(160).duration(260)} style={styles.empty}>
            <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
              <SearchX size={26} color={theme.muted} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.fg }]}>No professionals match yet</Text>
            <Text style={[styles.emptyBody, { color: theme.muted }]}>Try fewer filters, another category or a shorter search.</Text>
            <Pressable
              role="button"
              aria-label="Clear all filters"
              hitSlop={10}
              onPress={onClearFilters}
              style={({ pressed }) => [styles.emptyAction, { opacity: pressed ? 0.55 : 1 }]}
            >
              <Text style={[styles.emptyActionLabel, { color: theme.accentInk }]}>Clear filters</Text>
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  pills: { paddingHorizontal: 16, gap: 8 },
  list: { paddingHorizontal: 16, paddingTop: 16, gap: 24 },
  empty: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 24 },
  emptyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3, marginTop: 16 },
  emptyBody: { fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 6 },
  emptyAction: { marginTop: 16 },
  emptyActionLabel: { fontSize: 15, fontWeight: '700' },
});
