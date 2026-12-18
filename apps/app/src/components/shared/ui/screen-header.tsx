import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

import { Tap } from './tap';

type Props = {
  title: string;
  /** Small muted line under the title, e.g. "2 services". */
  subtitle?: string;
  /** Shown right after the title, e.g. a count bubble. */
  badge?: ReactNode;
  /** Right-hand action; an empty slot keeps the title centred. */
  right?: ReactNode;
  /** Coloured bar (runs up under the status bar) with white title and back button. */
  fill?: string;
  /** Title sits at the left, next to a smaller back button. */
  start?: boolean;
};

/** Back when there is a screen behind; otherwise (deep link, reload, replaced stack) go to the start screen, which routes by role. */
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Back button, centred title, optional action. */
export function ScreenHeader({ title, subtitle, badge, right, fill, start }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const ink = fill ? common.white : theme.fg;
  return (
    <View style={[styles.bar, { paddingTop: insets.top, height: insets.top + 56, backgroundColor: fill }]}>
      <Tap label="Go back" onPress={goBack} to={0.88}>
        <View style={[styles.round, start && styles.small, { backgroundColor: fill ? common.onHeadFill : theme.field }]}>
          <ChevronLeft size={start ? 18 : 21} color={ink} strokeWidth={2.4} />
        </View>
      </Tap>
      <View style={[styles.titleBox, start && styles.titleStart]}>
        <View style={styles.titleRow}>
          <Text role="heading" style={[styles.title, { color: ink }]}>
            {title}
          </Text>
          {badge}
        </View>
        {subtitle ? (
          <Text numberOfLines={1} style={[styles.subtitle, { color: fill ? common.onHeadMuted : theme.muted }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ?? (start ? null : <View style={styles.round} />)}
    </View>
  );
}

/** Round button in the header's style, for the `right` slot. */
export function HeaderButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  const theme = useTheme();
  return (
    <Tap label={label} onPress={onPress} to={0.88}>
      <View style={[styles.round, { backgroundColor: theme.field }]}>{children}</View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  round: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  small: { width: 32, height: 32, borderRadius: 16 },
  titleBox: { alignItems: 'center' },
  titleStart: { flex: 1, alignItems: 'flex-start', marginLeft: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  subtitle: { fontSize: 12, fontWeight: '600', marginTop: 1 },
  title: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
});
