import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { BriefcaseBusiness, CalendarCheck, House, Search, UserRound, type LucideIcon } from 'lucide-react-native';

import { useTheme } from '@/hooks/use-theme';

export const TAB_H = 56;

// Partner tabs: index (Jobs) and profile.
const ICONS: Record<string, LucideIcon> = { home: House, bookings: CalendarCheck, search: Search, account: UserRound, index: BriefcaseBusiness, profile: UserRound };

/** App tab bar, drawn in our own style for Expo Router's tabs. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: insets.bottom, backgroundColor: theme.bg, borderTopColor: theme.line }]}>
      {state.routes.map((route, index) => {
        const on = state.index === index;
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;
        const badge = options.tabBarBadge;
        const Icon = ICONS[route.name] ?? House;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable key={route.key} role="tab" aria-selected={on} aria-label={badge ? `${label} tab, ${badge} new` : `${label} tab`} onPress={onPress} style={styles.tab}>
            <View>
              <Icon size={23} color={on ? theme.fg : theme.muted} strokeWidth={on ? 2.4 : 1.9} />
              {badge ? (
                <View style={[styles.badge, { backgroundColor: theme.primary, borderColor: theme.bg }]}>
                  <Text style={[styles.badgeText, { color: theme.onPrimary }]}>{badge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, { fontWeight: on ? '700' : '500', color: on ? theme.fg : theme.muted }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, height: TAB_H, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { fontSize: 10.5 },
  badge: { position: 'absolute', top: -4, right: -9, minWidth: 17, height: 17, borderRadius: 9, paddingHorizontal: 4, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 9.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
