import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Cover } from '@/components/shared/ui/cover';
import { useTheme } from '@/lib/shared/use-theme';

import type { Service } from './types';
import { minutes, money } from '@/lib/shared/format';

/** Popular service; tap opens its page, where it is booked. */
export function ServiceCard({ service, onOpen }: { service: Service; onOpen: () => void }) {
  const theme = useTheme();

  return (
    <Pressable
      role="link"
      aria-label={`${service.name}, ${money(service.price)}`}
      onPress={onOpen}
      style={({ pressed }) => [styles.card, { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.85 : 1 }]}
    >
      <Cover art={service.art} alt={service.name} width={166} height={112} />
      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
          {service.name}
        </Text>
        <Text numberOfLines={1} style={[styles.from, { color: theme.muted }]}>
          {service.from ? `${service.from} · ` : ''}
          {minutes(service.duration)}
        </Text>
        <Text style={[styles.price, { color: theme.fg }]}>{money(service.price)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: 168, borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  body: { padding: 12, paddingTop: 10 },
  name: { fontSize: 14.5, fontWeight: '700', letterSpacing: -0.2 },
  from: { fontSize: 12.5, marginTop: 2 },
  price: { fontSize: 15.5, fontWeight: '700', fontVariant: ['tabular-nums'], marginTop: 8 },
});
