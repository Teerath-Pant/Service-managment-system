import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { Order } from '@/store/app-store';

const LABEL: Record<Order['state'], string> = { upcoming: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };

/** Coloured label for a booking's state. */
export function StatusPill({ state }: { state: Order['state'] }) {
  const theme = useTheme();
  const color = state === 'upcoming' ? theme.good : state === 'cancelled' ? theme.danger : theme.muted;
  return (
    <View style={[styles.pill, { backgroundColor: theme.field }]}>
      <Text style={[styles.label, { color }]}>{LABEL[state]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { justifyContent: 'center', height: 26, paddingHorizontal: 10, borderRadius: 13, alignSelf: 'flex-start' },
  label: { fontSize: 12, fontWeight: '700' },
});
