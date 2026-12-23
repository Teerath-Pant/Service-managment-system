import { StyleSheet, Text, View } from 'react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';

type Props<K extends string> = {
  tabs: { key: K; label: string }[];
  tab: K;
  onChange: (key: K) => void;
  /** Small count shown beside a tab's name. */
  counts?: Partial<Record<K, string | number>>;
};

/** Underlined tabs with a small count beside each name. */
export function UnderlineTabs<K extends string>({ tabs, tab, onChange, counts }: Props<K>) {
  const theme = useTheme();
  return (
    <View style={[styles.tabs, { borderColor: theme.line }]}>
      {tabs.map((t) => {
        const on = t.key === tab;
        const n = counts?.[t.key];
        return (
          <Tap key={t.key} label={t.label} role="button" onPress={() => onChange(t.key)} to={0.97}>
            <View style={[styles.tab, { borderColor: on ? theme.primary : 'transparent' }]}>
              <Text style={[styles.tabText, { color: on ? theme.fg : theme.muted, fontWeight: on ? '700' : '600' }]}>{t.label}</Text>
              {n !== undefined ? (
                <View style={[styles.count, { backgroundColor: on ? theme.iconSoft : theme.field }]}>
                  <Text style={[styles.countText, { color: on ? theme.icon : theme.muted }]}>{n}</Text>
                </View>
              ) : null}
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 24, borderBottomWidth: StyleSheet.hairlineWidth },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, borderBottomWidth: 2, marginBottom: -StyleSheet.hairlineWidth },
  tabText: { fontSize: 15 },
  count: { minWidth: 22, height: 20, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 11.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
