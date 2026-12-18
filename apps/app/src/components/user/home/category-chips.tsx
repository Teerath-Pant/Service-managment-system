import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
// Gesture-handler's ScrollView, so it scrolls sideways inside the home screen's pull-to-refresh list.
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Cover } from '@/components/shared/ui/cover';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { SPRING } from '@/constants/motion';

import { artFor, type Category } from '@/lib/shared/catalog';

type Props = { categories: Category[]; selected: string | null; onSelect: (id: string | null) => void };

/** Round category chips. Tapping the selected one clears it. */
export function CategoryChips({ categories, selected, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} role="tablist" aria-label="Service categories" contentContainerStyle={styles.row}>
      {categories.map((c) => (
        <Chip
          key={c.id}
          category={c}
          selected={c.id === selected}
          dimmed={selected !== null && c.id !== selected}
          onPress={() => onSelect(c.id === selected ? null : c.id)}
        />
      ))}
    </ScrollView>
  );
}

function Chip({ category, selected, dimmed, onPress }: { category: Category; selected: boolean; dimmed: boolean; onPress: () => void }) {
  const name = category.name;
  const theme = useTheme();
  const on = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    on.set(withSpring(selected ? 1 : 0, SPRING));
  }, [selected, on]);
  // No ring: the picked one grows a little, its name goes bold, and the others dim.
  const plate = useAnimatedStyle(() => ({ transform: [{ scale: 1 + on.value * 0.08 }] }));

  return (
    <Tap label={name} onPress={onPress} to={0.92}>
      <View role="tab" aria-selected={selected} style={[styles.chip, { opacity: dimmed ? 0.55 : 1 }]}>
        <View style={styles.slot}>
          <Animated.View style={plate}>
            <Cover art={artFor(name, category.image)} alt="" width={58} height={58} iconSize={26} style={styles.photo} />
          </Animated.View>
        </View>
        <Text numberOfLines={2} style={[styles.label, { color: selected ? theme.accentInk : theme.fg, fontWeight: selected ? '700' : '500' }]}>
          {name}
        </Text>
      </View>
    </Tap>
  );
}

/** The chip row while categories load: as many round placeholders as fit on screen. */
export function CategoryChipsSkeleton() {
  return (
    <Skeleton style={[styles.row, styles.ghostRow]}>
      {Array.from({ length: 6 }, (_, i) => (
        <View key={i} style={styles.chip}>
          <View style={styles.slot}>
            <Bone w={58} h={58} round />
          </View>
          <Bone w={50} h={10} />
        </View>
      ))}
    </Skeleton>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 12, paddingTop: 4, gap: 4 },
  ghostRow: { flexDirection: 'row', overflow: 'hidden' },
  chip: { width: 76, alignItems: 'center', gap: 5 },
  slot: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center' },
  photo: { borderRadius: 29 },
  label: { fontSize: 12, lineHeight: 15, letterSpacing: -0.1, textAlign: 'center' },
});
