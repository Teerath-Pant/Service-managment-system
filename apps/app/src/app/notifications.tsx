import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition, ZoomOut } from 'react-native-reanimated';
import { router } from 'expo-router';
import { AlarmClock, BadgePercent, BellOff, CalendarCheck, Megaphone, type LucideIcon } from 'lucide-react-native';

import { ScreenHeader } from '@/components/ui/screen-header';
import { tiles } from '@/constants/colors';
import type { Notice, NoticeKind } from '@/data/notifications';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';
import { timeAgo } from '@/utils/format';

const KIND: Record<NoticeKind, { icon: LucideIcon; tint: { bg: string; ink: string } }> = {
  booking: { icon: CalendarCheck, tint: tiles.ac },
  offer: { icon: BadgePercent, tint: tiles.salon },
  reminder: { icon: AlarmClock, tint: tiles.electrician },
  update: { icon: Megaphone, tint: tiles.plumbing },
};
const MOVE = LinearTransition.duration(220);

/** Inbox: unread on top, tap to open the booking it's about. */
export default function NotificationsScreen() {
  const theme = useTheme();
  const { notices, orders, readNotice, readAllNotices } = useAppStore();
  // Sections are fixed when the screen opens, so reading a notice restyles it in place instead of moving it.
  const [openedUnread] = useState(() => new Set(notices.filter((n) => !n.read).map((n) => n.id)));
  const isNew = (n: Notice) => !n.read || openedUnread.has(n.id);
  const fresh = notices.filter(isNew);
  const earlier = notices.filter((n) => !isNew(n));
  const unread = notices.some((n) => !n.read);

  const open = (n: Notice) => {
    readNotice(n.id);
    if (n.orderId && orders.some((o) => o.id === n.orderId)) router.push({ pathname: '/booking/[id]', params: { id: n.orderId } });
  };

  const readAll = unread ? (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(180)}>
      <Pressable role="button" aria-label="Mark all as read" hitSlop={10} onPress={readAllNotices} style={({ pressed }) => [styles.readAll, { opacity: pressed ? 0.5 : 1 }]}>
        <Text style={[styles.readAllText, { color: theme.fg }]}>Read all</Text>
      </Pressable>
    </Animated.View>
  ) : undefined;

  const section = (title: string, list: Notice[], offset: number) =>
    list.length ? (
      <Animated.View layout={MOVE} style={styles.section}>
        <Text style={[styles.heading, { color: theme.muted }]}>{title}</Text>
        {list.map((n, i) => (
          <Animated.View key={n.id} layout={MOVE} entering={FadeInDown.delay((offset + i) * 60).duration(380)}>
            <Row notice={n} onPress={() => open(n)} />
          </Animated.View>
        ))}
      </Animated.View>
    ) : null;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Notifications" right={readAll} />
      {notices.length ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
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

function Row({ notice: n, onPress }: { notice: Notice; onPress: () => void }) {
  const theme = useTheme();
  const { icon: Icon, tint } = KIND[n.kind];
  return (
    <Pressable
      role="button"
      aria-label={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: n.read ? theme.surface : theme.field, borderColor: theme.line, opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={[styles.icon, { backgroundColor: tint.bg }]}>
        <Icon size={19} color={tint.ink} strokeWidth={2.1} />
      </View>
      <View style={styles.flex}>
        <View style={styles.top}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.fg, fontWeight: n.read ? '600' : '800' }]}>
            {n.title}
          </Text>
          <Text style={[styles.time, { color: theme.muted }]}>{timeAgo(n.at)}</Text>
        </View>
        <Text numberOfLines={2} style={[styles.body, { color: theme.muted }]}>
          {n.body}
        </Text>
      </View>
      {n.read ? null : <Animated.View exiting={ZoomOut.duration(160)} style={[styles.dot, { backgroundColor: theme.primary }]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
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
