import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

/** Height of the bar above the safe area, for the list's bottom padding. */
export const ACTION_BAR_H = 78;

export type BarAction = {
  label: string;
  onPress: () => void;
  /** main: green, the step most people take. ghost: grey. danger: soft red. */
  tone?: 'main' | 'ghost' | 'danger';
};

/** Pinned bottom bar in the cart's style: white with a rounded top and soft shadow, square-ish buttons side by side. */
export function ActionBar({ actions, delay = 0 }: { actions: BarAction[]; delay?: number }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tones = {
    main: { bg: theme.good, fg: common.white },
    ghost: { bg: theme.field, fg: theme.fg },
    danger: { bg: theme.dangerSoft, fg: theme.danger },
  };
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(380)}
      style={[styles.bar, { paddingBottom: insets.bottom + 12, backgroundColor: theme.surface, shadowColor: theme.fg }]}
    >
      {actions.map(({ label, onPress, tone = 'main' }) => (
        <View key={label} style={tone === 'main' ? styles.wide : styles.flex}>
          <Tap label={label} onPress={onPress} to={0.97}>
            <View style={[styles.button, { backgroundColor: tones[tone].bg }]}>
              <Text style={[styles.label, { color: tones[tone].fg }]}>{label}</Text>
            </View>
          </Tap>
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Soft shadow above the bar instead of a border.
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
    elevation: 12,
  },
  flex: { flex: 1 },
  wide: { flex: 1.6 },
  button: { height: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16, fontWeight: '800' },
});
