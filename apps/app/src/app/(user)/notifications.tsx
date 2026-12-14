import { Fragment, useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { BellOff, ClipboardCheck, IndianRupee, Info, Tag, type LucideIcon } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { common, toastColors } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useMarkAllRead, useMarkRead, useNotifications, type Notification } from '@/lib/shared/notifications';
import { dayLabel, timeLabel } from '@/lib/shared/format';

// Bare coloured icon per kind (no tile behind it); the colour is a theme key, so dark mode follows.
const KIND: Record<Notification['type'], { icon: LucideIcon; tone: 'fg' | 'good' | 'brand' | 'warn' }> = {
  booking: { icon: ClipboardCheck, tone: 'fg' },
  payment: { icon: IndianRupee, tone: 'good' },
  promotion: { icon: Tag, tone: 'brand' },
  system: { icon: Info, tone: 'warn' },
};
const MOVE = LinearTransition.duration(220);

/** Inbox from the server: unread on top; tap marks one read. */
export default function NotificationsScreen() {
  const theme = useTheme();
  const list = useNotifications();
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const notices = list.data?.items ?? [];
  const unread = notices.some((n) => !n.isRead);
  // White clock and icons over the dark header while this page is on screen.
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle('light');
      return () => StatusBar.setStyle('auto');
    }, []),
  );
  // Notification being held: its full text shows in a tooltip until the finger lifts.
  const [peek, setPeek] = useState<string | null>(null);
  // One section per day, newest first: Today, Yesterday, then "Tue, 2 Dec".
  const days: { label: string; items: Notification[] }[] = [];
  for (const n of [...notices].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))) {
    const label = dayLabel(new Date(n.createdAt));
    const last = days.at(-1);
    if (last && last.label === label) last.items.push(n);
    else days.push({ label, items: [n] });
  }

  const readAll = unread ? (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(180)}>
      <Pressable role="button" aria-label="Mark all as read" hitSlop={10} onPress={() => markAll.mutate({})} style={({ pressed }) => [styles.readAll, { opacity: pressed ? 0.5 : 1 }]}>
        <Text style={[styles.readAllText, { color: common.white }]}>Read all</Text>
      </Pressable>
    </Animated.View>
  ) : undefined;

  // The held row and its section are lifted above their siblings so the tooltip draws over the rows below.
  const lift = (on: boolean) => (on ? styles.lifted : null);
  const section = (title: string, items: Notification[], offset: number) =>
    items.length ? (
      <Animated.View layout={MOVE} style={[styles.section, lift(items.some((n) => n.id === peek))]}>
        <Text style={[styles.heading, { color: theme.muted }]}>{title}</Text>
        {items.map((n, i) => (
          <Animated.View key={n.id} layout={MOVE} entering={FadeInDown.delay((offset + i) * 60).duration(380)} style={lift(n.id === peek)}>
            <Row notice={n} peek={n.id === peek} onPeek={(on) => setPeek(on ? n.id : null)} onPress={() => !n.isRead && markRead.mutate({ id: n.id })} />
          </Animated.View>
        ))}
      </Animated.View>
    ) : null;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Notifications" right={readAll} fill={theme.live} />
      {list.isPending ? (
        <ActivityIndicator style={styles.loading} color={theme.muted} />
      ) : notices.length ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<ThemedRefreshControl onRefresh={list.refetch} />}
        >
          {days.map((d, i) => (
            <Fragment key={d.label}>{section(d.label, d.items, days.slice(0, i).reduce((n, x) => n + x.items.length, 0))}</Fragment>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
            <BellOff size={30} color={theme.fg} strokeWidth={1.8} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.fg }]}>You’re all caught up</Text>
          <Text style={[styles.emptyNote, { color: theme.muted }]}>Booking updates and offers show up here.</Text>
        </View>
      )}
    </View>
  );
}

function Row({ notice: n, peek, onPeek, onPress }: { notice: Notification; peek: boolean; onPeek: (on: boolean) => void; onPress: () => void }) {
  const theme = useTheme();
  const { icon: Icon, tone } = KIND[n.type];
  // Same dark card as the toasts, so it stands off the page in both modes.
  const tip = theme.isDark ? toastColors.onDark : toastColors.onLight;
  return (
    // The tooltip sits beside the Pressable, not inside it, so the row's press dimming never fades it.
    <View>
    <Pressable
      role="button"
      aria-label={`${n.isRead ? '' : 'Unread. '}${n.title}. ${n.message}`}
      aria-hint="Hold to read the full message"
      onPress={onPress}
      onLongPress={() => onPeek(true)}
      onPressOut={() => peek && onPeek(false)}
      delayLongPress={300}
      // No box: unread shows through the bold title and the dot. No dimming while the tooltip is up.
      style={({ pressed }) => [styles.row, { opacity: pressed && !peek ? 0.6 : 1 }]}
    >
      <View style={styles.icon}>
        <Icon size={22} color={theme[tone]} strokeWidth={2} />
      </View>
      <View style={styles.flex}>
        <View style={styles.top}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.fg, fontWeight: n.isRead ? '600' : '800' }]}>
            {n.title}
          </Text>
          {/* The day is in the section heading, so the row shows only the time. */}
          <Text style={[styles.time, { color: theme.muted }]}>{timeLabel(new Date(n.createdAt))}</Text>
        </View>
        <Text numberOfLines={2} style={[styles.body, { color: theme.muted }]}>
          {n.message}
        </Text>
      </View>
      {n.isRead ? null : <Animated.View exiting={ZoomOut.duration(160)} style={[styles.dot, { backgroundColor: theme.primary }]} />}
    </Pressable>
    {peek ? (
      <Animated.View entering={ZoomIn.duration(160)} pointerEvents="none" style={[styles.tip, { backgroundColor: tip.bg }]}>
        <Text style={[styles.tipTitle, { color: tip.title }]}>{n.title}</Text>
        {/* Full-strength text: the toast's dimmed body colour was too faint to read here. */}
        <Text style={[styles.tipBody, { color: tip.title }]}>{n.message}</Text>
      </Animated.View>
    ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  loading: { marginTop: 40 },
  content: { padding: 16, paddingTop: 4, gap: 18 },
  section: { gap: 4 },
  heading: { fontSize: 13, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase', marginLeft: 4 },
  readAll: { height: 40, justifyContent: 'center', paddingHorizontal: 4 },
  readAllText: { fontSize: 14, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12, paddingHorizontal: 4 },
  icon: { width: 26, height: 22, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 15 },
  time: { fontSize: 11.5 },
  body: { fontSize: 13.5, lineHeight: 19, marginTop: 3 },
  lifted: { zIndex: 10, elevation: 10 },
  // Under the row's text, past the icon.
  tip: {
    position: 'absolute',
    top: '92%',
    left: 42,
    right: 0,
    padding: 12,
    borderRadius: 14,
    gap: 4,
    shadowColor: common.shadow,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  tipTitle: { fontSize: 14, fontWeight: '700' },
  tipBody: { fontSize: 13.5, lineHeight: 19 },
  dot: { width: 9, height: 9, borderRadius: 5, marginTop: 6 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 60 },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 16, letterSpacing: -0.3 },
  emptyNote: { fontSize: 14, marginTop: 6, textAlign: 'center' },
});
