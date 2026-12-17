import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';

import { goBack } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';

/**
 * White top bar over the grey cart and checkout pages, Blinkit-style: back arrow with a small title
 * and note right beside it on the left, and an optional action on the right.
 */
export function PageBar({ title, note, right }: { title: string; note?: string; right?: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top, height: insets.top + 56, backgroundColor: theme.surface, shadowColor: theme.fg }]}>
      <Tap label="Go back" onPress={goBack} to={0.88}>
        <View style={[styles.round, { backgroundColor: theme.field }]}>
          <ArrowLeft size={19} color={theme.fg} strokeWidth={2.3} />
        </View>
      </Tap>
      <View style={styles.titles}>
        <Text role="heading" style={[styles.title, { color: theme.fg }]}>
          {title}
        </Text>
        {note ? <Text style={[styles.note, { color: theme.muted }]}>{note}</Text> : null}
      </View>
      {right}
    </View>
  );
}

/** Round button in the bar's style, for `right`. */
export function PageBarButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  const theme = useTheme();
  return (
    <Tap label={label} onPress={onPress} to={0.88}>
      <View style={[styles.round, { backgroundColor: theme.field }]}>{children}</View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  // A soft shadow under the bar instead of a border.
  bar: {
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  round: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  titles: { flex: 1 },
  title: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2 },
  note: { fontSize: 11.5, fontWeight: '600', marginTop: 1 },
});
