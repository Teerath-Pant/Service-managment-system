import { StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { themes, type Theme } from '@/constants/colors';
import { useAppearance, type AppearanceChoice } from '@/lib/shared/appearance';
import { useTheme } from '@/lib/shared/use-theme';

const OPTIONS: { key: AppearanceChoice; label: string }[] = [
  { key: 'system', label: 'System' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
];

/** "Appearance" section, like macOS or iOS Settings: three mini screen previews; the chosen one gets a ring and a check. */
export function AppearancePicker() {
  const theme = useTheme();
  const [choice, setChoice] = useAppearance();
  return (
    <View>
      <Text style={[styles.heading, { color: theme.muted }]}>Appearance</Text>
      <View role="radiogroup" aria-label="Appearance" style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        {OPTIONS.map(({ key, label }) => {
          const on = key === choice;
          return (
            <Tap key={key} label={`${label} appearance`} onPress={() => setChoice(key)} to={0.95} style={styles.option}>
              <View aria-checked={on} style={styles.optionInner}>
                <View style={[styles.frame, { borderColor: on ? theme.primary : 'transparent' }]}>
                  <View style={[styles.preview, { borderColor: theme.line }]}>
                    {key === 'system' ? (
                      // Half light, half dark: follows the phone.
                      <View style={styles.split}>
                        <Screen t={themes.light} />
                        <Screen t={themes.dark} right />
                      </View>
                    ) : (
                      <Screen t={key === 'dark' ? themes.dark : themes.light} />
                    )}
                  </View>
                </View>
                <View style={styles.labelRow}>
                  <View style={[styles.radio, on ? { backgroundColor: theme.primary, borderColor: theme.primary } : { borderColor: theme.track }]}>
                    {on ? <Check size={11} color={theme.onPrimary} strokeWidth={3.4} /> : null}
                  </View>
                  <Text style={[styles.label, { color: on ? theme.fg : theme.muted }]}>{label}</Text>
                </View>
              </View>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

/** A tiny app screen in one theme: header bar, a card with lines, and a button. `right`: show its right half (for the split). */
function Screen({ t, right }: { t: Theme; right?: boolean }) {
  return (
    <View style={[styles.screen, { backgroundColor: t.bg }]}>
      <View style={[styles.screenInner, right && { marginLeft: -PREVIEW_W / 2 }]}>
        <View style={[styles.bar, { backgroundColor: t.fg, width: 26 }]} />
        <View style={[styles.mini, { backgroundColor: t.surface, borderColor: t.line }]}>
          <View style={[styles.bar, { backgroundColor: t.muted, width: 34 }]} />
          <View style={[styles.bar, { backgroundColor: t.faint, width: 22 }]} />
        </View>
        <View style={[styles.pill, { backgroundColor: t.primary }]} />
      </View>
    </View>
  );
}

const PREVIEW_W = 72;

const styles = StyleSheet.create({
  // Same as MenuGroup's heading.
  heading: { fontSize: 13, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 8, marginLeft: 4 },
  card: { flexDirection: 'row', borderRadius: 18, borderWidth: 1, paddingVertical: 14, paddingHorizontal: 8 },
  option: { flex: 1 },
  optionInner: { alignItems: 'center', gap: 10 },
  frame: { borderRadius: 16, borderWidth: 2, padding: 3 },
  preview: { width: PREVIEW_W, height: 92, borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  split: { flex: 1, flexDirection: 'row' },
  // In a split each half is clipped to half width but drawn full width (the right one shifted), so it reads as one screen cut in two.
  screen: { flex: 1, overflow: 'hidden' },
  screenInner: { width: PREVIEW_W - 2, padding: 8, gap: 7 },
  bar: { height: 5, borderRadius: 3 },
  mini: { borderRadius: 6, borderWidth: 1, padding: 6, gap: 5 },
  pill: { height: 10, borderRadius: 5, marginTop: 2 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 13.5, fontWeight: '700' },
});
