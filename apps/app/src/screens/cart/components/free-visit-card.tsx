import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { BadgePercent, Check } from 'lucide-react-native';

import { useTheme } from '@/hooks/use-theme';
import { money } from '@/utils/format';

import { FREE_VISIT_AT, VISIT_FEE } from '@/api/pricing';

/** Progress toward the item total that waives the visit fee. */
export function FreeVisitCard({ subtotal }: { subtotal: number }) {
  const theme = useTheme();
  const left = Math.max(0, FREE_VISIT_AT - subtotal);
  const done = left === 0;

  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withTiming(Math.min(1, subtotal / FREE_VISIT_AT), { duration: 500, easing: Easing.out(Easing.cubic) }));
  }, [subtotal, progress]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const Icon = done ? Check : BadgePercent;

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <View style={[styles.icon, { backgroundColor: done ? theme.good : theme.field }]}>
        <Icon size={17} color={done ? theme.onPrimary : theme.fg} strokeWidth={2.3} />
      </View>
      <View style={styles.body}>
        <Text style={[styles.text, { color: theme.fg }]}>
          {done ? (
            'Visit fee waived on this booking'
          ) : (
            <>
              Add <Text style={styles.strong}>{money(left)}</Text> more to skip the {money(VISIT_FEE)} visit fee
            </>
          )}
        </Text>
        <View style={[styles.track, { backgroundColor: theme.line }]}>
          <Animated.View style={[styles.fill, { backgroundColor: done ? theme.good : theme.fg }, fill]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, borderWidth: 1 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 9 },
  text: { fontSize: 13.5, fontWeight: '600' },
  strong: { fontWeight: '800' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
});
