import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { BriefcaseBusiness, CalendarCheck, House, Search, UserRound, type LucideIcon } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { common } from '@/constants/colors';

export const TAB_H = 60;
const INSET = 5;

// Partner tabs: index (Jobs) and profile.
const ICONS: Record<string, LucideIcon> = { home: House, bookings: CalendarCheck, search: Search, account: UserRound, index: BriefcaseBusiness, profile: UserRound };
// The active tab's icon is drawn solid. Search stays an outline: a filled lens reads as a blob.
const SOLID = new Set(['home', 'bookings', 'account', 'index', 'profile']);

/** iOS-style floating capsule tab bar with a sliding highlight behind the active tab. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const tabW = width / state.routes.length;

  const pill = useAnimatedStyle(() => ({
    width: tabW - INSET * 2,
    transform: [{ translateX: withSpring(state.index * tabW + INSET, { damping: 20, stiffness: 220 }) }],
  }));

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12), backgroundColor: theme.bg }]}>
      <View role="tablist" onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[styles.bar, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        {width > 0 ? <Animated.View style={[styles.pill, { backgroundColor: theme.iconSoft }, pill]} /> : null}
        {state.routes.map((route, index) => {
          const on = state.index === index;
          const { options } = descriptors[route.key];
          const label = options.title ?? route.name;
          const badge = options.tabBarBadge;
          const Icon = ICONS[route.name] ?? House;
          const color = on ? theme.icon : theme.muted;

          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!on && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable key={route.key} role="tab" aria-selected={on} aria-label={badge ? `${label} tab, ${badge} new` : `${label} tab`} onPress={onPress} style={styles.tab}>
              <View>
                {on && SOLID.has(route.name) ? (
                  // Solid shape with lines in the bar's colour: the outline melts into the bar and the
                  // inner details (door, tick) show as cut-outs.
                  <Icon size={23} color={theme.surface} fill={color} strokeWidth={1.8} />
                ) : (
                  <Icon size={22} color={color} strokeWidth={on ? 2.3 : 1.9} />
                )}
                {badge ? (
                  <View style={[styles.badge, { backgroundColor: theme.brand, borderColor: theme.surface }]}>
                    <Text style={[styles.badgeText, { color: common.white }]}>{badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.label, { fontWeight: on ? '700' : '500', color }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 6 },
  bar: {
    flexDirection: 'row',
    height: TAB_H,
    borderRadius: TAB_H / 2,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  pill: { position: 'absolute', top: INSET, bottom: INSET, left: 0, borderRadius: TAB_H / 2 - INSET },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 10, letterSpacing: 0.1 },
  badge: { position: 'absolute', top: -4, right: -9, minWidth: 17, height: 17, borderRadius: 9, paddingHorizontal: 4, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 9.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
