import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { PREFERENCES, type Preference } from '@/lib/shared/app-store';

/** Who should come to your home: one choice. */
export function PreferenceChips({ value, onChange }: { value: Preference; onChange: (v: Preference) => void }) {
  const theme = useTheme();
  return (
    <View role="radiogroup" aria-label="Preferred professional" style={styles.chips}>
      {PREFERENCES.map((p) => {
        const on = p === value;
        return (
          <Tap key={p} label={p} onPress={() => onChange(p)}>
            <View aria-checked={on} style={[styles.chip, { backgroundColor: on ? theme.primary : theme.field }]}>
              {on ? (
                <Animated.View entering={ZoomIn.duration(180)}>
                  <Check size={13} color={theme.onPrimary} strokeWidth={3.2} />
                </Animated.View>
              ) : null}
              <Text style={[styles.label, { color: on ? theme.onPrimary : theme.fg }]}>{p}</Text>
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10, marginLeft: 36 },
  chip: { height: 34, paddingHorizontal: 13, borderRadius: 17, flexDirection: 'row', alignItems: 'center', gap: 5 },
  label: { fontSize: 13.5, fontWeight: '600' },
});
