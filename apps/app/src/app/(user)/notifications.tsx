import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition, ZoomOut } from 'react-native-reanimated';
import { BadgePercent, BellOff, CalendarCheck, Megaphone, Wallet, type LucideIcon } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { tiles } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useMarkAllRead, useMarkRead, useNotifications, type Notification } from '@/lib/shared/notifications';
import { timeAgo } from '@/lib/shared/format';

const KIND: Record<Notification['type'], { icon: LucideIcon; tint: { bg: string; ink: string } }> = {
  booking: { icon: CalendarCheck, tint: tiles.ac },
  payment: { icon: Wallet, tint: tiles.electrician },
  promotion: { icon: BadgePercent, tint: tiles.salon },
  system: { icon: Megaphone, tint: tiles.plumbing },
};
const MOVE = LinearTransition.duration(220);

/** Inbox from the server: unread on top; tap marks one read. */
export default function NotificationsScreen() {
  const theme = useTheme();
  const list = useNotifications();
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const notices = list.data?.items ?? [];
  // Sections are fixed once loaded, so reading a notice restyles it in place instead of moving it.
  const [openedUnread, setOpenedUnread] = useState<Set<string> | null>(null);
  if (list.data && !openedUnread) setOpenedUnread(new Set(notices.filter((n) => !n.isRead).map((n) => n.id)));
  const isNew = (n: Notification) => !n.isRead || !!openedUnread?.has(n.id);
  const fresh = notices.filter(isNew);
  const earlier = notices.filter((n) => !isNew(n));
  const unread = notices.some((n) => !n.isRead);

  const readAll = unread ? (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(180)}>
      <Pressable role="button" aria-label="Mark all as read" hitSlop={10} onPress={() => markAll.mutate({})} style={({ pressed }) => [styles.readAll, { opacity: pressed ? 0.5 : 1 }]}>
        <Text style={[styles.readAllText, { color: theme.fg }]}>Read all</Text>
      </Pressable>
    </Animated.View>
  ) : undefined;

  const section = (title: string, items: Notification[], offset: number) =>
    items.length ? (
      <Animated.View layout={MOVE} style={styles.section}>
        <Text style={[styles.heading, { color: theme.muted }]}>{title}</Text>
        {items.map((n, i) => (
          <Animated.View key={n.id} layout={MOVE} entering={FadeInDown.delay((offset + i) * 60).duration(380)}>
            <Row notice={n} onPress={() => !n.isRead && markRead.mutate({ id: n.id })} />
          </Animated.View>
        ))}
      </Animated.View>
    ) : null;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Notifications" right={readAll} />
      {list.isPending ? (
        <ActivityIndicator style={styles.loading} color={theme.muted} />
      ) : notices.length ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<ThemedRefreshControl refreshing={list.isRefetching} onRefresh={() => void list.refetch()} />}
        >
          {section('New', fresh, 0)}
          {section('Earlier', earlier, fresh.length)}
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

function Row({ notice: n, onPress }: { notice: Notification; onPress: () => void }) {
  const theme = useTheme();
  const { icon: Icon, tint } = KIND[n.type];
  return (
    <Pressable
      role="button"
      aria-label={`${n.isRead ? '' : 'Unread. '}${n.title}. ${n.message}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: n.isRead ? theme.surface : theme.field, borderColor: theme.line, opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={[styles.icon, { backgroundColor: tint.bg }]}>
        <Icon size={19} color={tint.ink} strokeWidth={2.1} />
      </View>
      <View style={styles.flex}>
        <View style={styles.top}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.fg, fontWeight: n.isRead ? '600' : '800' }]}>
            {n.title}
          </Text>
          <Text style={[styles.time, { color: theme.muted }]}>{timeAgo(new Date(n.createdAt).getTime())}</Text>
        </View>
        <Text style={[styles.body, { color: theme.muted }]}>{n.message}</Text>
      </View>
      {n.isRead ? null : <Animated.View exiting={ZoomOut.duration(160)} style={[styles.dot, { backgroundColor: theme.primary }]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  loading: { marginTop: 40 },
  content: { padding: 16, paddingTop: 4, gap: 18 },
  section: { gap: 10 },
  heading: { fontSize: 13, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase', marginLeft: 4 },
  readAll: { height: 40, justifyContent: 'center', paddingHorizontal: 4 },
  readAllText: { fontSize: 14, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1 },
  icon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 15 },
  time: { fontSize: 11.5 },
  body: { fontSize: 13.5, lineHeight: 19, marginTop: 3 },
  dot: { width: 9, height: 9, borderRadius: 5, marginTop: 6 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 60 },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 16, letterSpacing: -0.3 },
  emptyNote: { fontSize: 14, marginTop: 6, textAlign: 'center' },
});
