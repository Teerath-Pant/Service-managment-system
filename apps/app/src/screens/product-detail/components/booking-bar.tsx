import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Send } from 'lucide-react-native';

import { Tap } from '@/components/ui/tap';
import { useTheme } from '@/hooks/use-theme';
import { money } from '@/utils/format';

export const BOOKING_BAR_H = 76;

/** Pinned bottom bar: the request button with the total. */
export function BookingBar({ total, onPress }: { total: number; onPress: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const label = `Send request · ${money(total)}`;

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 10, backgroundColor: theme.bg, borderTopColor: theme.line }]}>
      <Tap label={label} onPress={onPress} to={0.97} style={styles.slot}>
        <View style={[styles.button, { backgroundColor: theme.primary }]}>
          <Send size={18} color={theme.onPrimary} strokeWidth={2.2} />
          <Text numberOfLines={1} style={[styles.label, { color: theme.onPrimary }]}>
            {label}
          </Text>
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  slot: { flex: 1 },
  button: { height: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 },
  label: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2, fontVariant: ['tabular-nums'] },
});
