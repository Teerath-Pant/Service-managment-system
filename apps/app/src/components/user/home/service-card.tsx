import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Cover } from '@/components/shared/ui/cover';
import { Bone } from '@/components/shared/ui/skeleton';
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
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.75 : 1 }]}
    >
      <Cover art={service.art} alt={service.name} width={156} height={124} style={styles.photo} />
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

/** ServiceCard while loading. Use inside a `Skeleton`. */
export function ServiceCardSkeleton() {
  return (
    <View style={styles.card}>
      <Bone w={156} h={124} r={14} />
      <View style={[styles.body, styles.ghost]}>
        <Bone w="85%" h={14} />
        <Bone w="55%" h={11} />
        <Bone w={64} h={15} style={styles.ghostPrice} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // No card box, like Urban Company: only the photo has a tile, the text sits on the page.
  card: { width: 156 },
  ghost: { gap: 7 },
  ghostPrice: { marginTop: 4 },
  photo: { borderRadius: 14 },
  body: { paddingTop: 9 },
  name: { fontSize: 14.5, fontWeight: '700', letterSpacing: -0.2 },
  from: { fontSize: 12.5, marginTop: 2 },
  price: { fontSize: 15.5, fontWeight: '700', fontVariant: ['tabular-nums'], marginTop: 8 },
});
