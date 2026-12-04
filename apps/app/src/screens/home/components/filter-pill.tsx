import { StyleSheet, Text } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';

import { Tap } from '@/components/ui/tap';
import { useTheme } from '@/hooks/use-theme';

import { MOVE } from '../constants';

export function FilterPill({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Tap label={label} onPress={onPress}>
      <Animated.View
        layout={MOVE}
        role="checkbox"
        aria-checked={on}
        style={[styles.pill, { backgroundColor: on ? theme.accentSoft : theme.bg, borderColor: on ? theme.accent : theme.line }]}
      >
        {on ? (
          <Animated.View entering={ZoomIn.duration(160)}>
            <Check size={14} color={theme.accentInk} strokeWidth={3} />
          </Animated.View>
        ) : null}
        <Text style={[styles.label, { color: on ? theme.accentInk : theme.fg }]}>{label}</Text>
      </Animated.View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  pill: { height: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 5 },
  label: { fontSize: 13.5, fontWeight: '600' },
});
