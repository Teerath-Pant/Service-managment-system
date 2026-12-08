import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { Plus } from 'lucide-react-native';

import { Cover } from '@/components/ui/cover';
import { useTheme } from '@/hooks/use-theme';
import { pop } from '@/constants/motion';

import type { Service } from '../types';
import { minutes, money } from '@/utils/format';

/** Popular service with a one-tap Add that turns into a quantity. */
export function ServiceCard({ service, qty, onAdd, onOpen }: { service: Service; qty: number; onAdd: () => void; onOpen?: () => void }) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ink = qty ? theme.onAccent : theme.accentInk;

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Pressable role="link" aria-label={`Open ${service.name}`} onPress={onOpen} disabled={!onOpen}>
        <Cover art={service.art} alt={service.name} width={166} height={112} />
      </Pressable>
      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
          {service.name}
        </Text>
        <Text numberOfLines={1} style={[styles.from, { color: theme.muted }]}>
          {service.from ? `${service.from} · ` : ''}
          {minutes(service.duration)}
        </Text>
        <View style={styles.row}>
          <Text style={[styles.price, { color: theme.fg }]}>{money(service.price)}</Text>
          <Pressable
            role="button"
            aria-label={qty ? `Add another ${service.name}, ${qty} in cart` : `Add ${service.name} to cart`}
            hitSlop={8}
            onPress={() => {
              scale.set(pop(1.18));
              onAdd();
            }}
          >
            <Animated.View style={[styles.add, { backgroundColor: qty ? theme.accent : theme.accentSoft }, style]}>
              <Plus size={14} color={ink} strokeWidth={3} />
              <Animated.Text key={qty} entering={FadeInDown.duration(180)} style={[styles.addLabel, { color: ink }]}>
                {qty || 'Add'}
              </Animated.Text>
            </Animated.View>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: 168, borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  body: { padding: 12, paddingTop: 10 },
  name: { fontSize: 14.5, fontWeight: '700', letterSpacing: -0.2 },
  from: { fontSize: 12.5, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  price: { fontSize: 15.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  add: { height: 32, minWidth: 68, paddingHorizontal: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  addLabel: { fontSize: 13.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
