import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { itemLine, type CartItem } from '@/lib/shared/app-store';
import { money } from '@/lib/shared/format';

/** Compact list of booked services: name × qty, provider and slot, line price. */
export function OrderLines({ items }: { items: CartItem[] }) {
  const theme = useTheme();
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item.id} style={styles.row}>
          <View style={styles.text}>
            <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
              {item.name}
              {item.qty > 1 ? <Text style={{ color: theme.muted }}> × {item.qty}</Text> : null}
            </Text>
            {itemLine(item) ? (
              <Text numberOfLines={1} style={[styles.detail, { color: theme.muted }]}>
                {itemLine(item)}
              </Text>
            ) : null}
          </View>
          <Text style={[styles.price, { color: theme.fg }]}>{money(item.lineTotal ?? item.price * item.qty)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  text: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700' },
  detail: { fontSize: 12.5, marginTop: 2 },
  price: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
