import { StyleSheet, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';

export type MenuItem = {
  icon: LucideIcon;
  title: string;
  /** Second line under the title. */
  note?: string;
  /** Right-hand value, e.g. a count or "On". */
  value?: string | number;
  onPress: () => void;
};

/** Titled list of tappable rows, like a settings list; sits straight on the page. */
/** `ink`: icons in the text colour (grey fill) instead of brand blue. */
export function MenuGroup({ title, items, ink }: { title: string; items: MenuItem[]; ink?: boolean }) {
  const theme = useTheme();
  return (
    <View>
      <Text style={[styles.heading, { color: theme.muted }]}>{title}</Text>
      <View>
        {items.map(({ icon: Icon, title: label, note, value, onPress }, i) => (
          <View key={label}>
            {i > 0 ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
            <Tap label={note ? `${label}, ${note}` : label} onPress={onPress} to={0.98}>
              <View style={styles.row}>
                <View style={styles.icon}>
                  <Icon size={22} color={ink ? theme.fg : theme.icon} fill={ink ? theme.field : theme.iconSoft} strokeWidth={1.9} />
                </View>
                <View style={styles.text}>
                  <Text style={[styles.title, { color: theme.fg }]}>{label}</Text>
                  {note ? (
                    <Text numberOfLines={1} style={[styles.note, { color: theme.muted }]}>
                      {note}
                    </Text>
                  ) : null}
                </View>
                {value !== undefined ? <Text style={[styles.value, { color: theme.muted }]}>{value}</Text> : null}
                <ChevronRight size={17} color={theme.faint} strokeWidth={2.4} />
              </View>
            </Tap>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 13, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600' },
  note: { fontSize: 12.5, marginTop: 1 },
  value: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 48 },
});
