import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import Animated, { FadeIn, FadeInDown, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { BellOff, ClipboardCheck, IndianRupee, Info, Tag, type LucideIcon } from 'lucide-react-native';

import { PageBar } from '@/components/common/cart/page-bar';
import { RowListSkeleton } from '@/components/shared/screen-skeletons';
import { common, toastColors } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useMarkAllRead, useMarkRead, useNotifications, useUnreadCount, type Notification } from '@/lib/shared/notifications';
import { morePages } from '@/lib/shared/rpc';
import { dayLabel, timeLabel } from '@/lib/shared/format';

// Bare coloured icon per kind (no tile behind it); the colour is a theme key, so dark mode follows.
const KIND: Record<Notification['type'], { icon: LucideIcon; tone: 'fg' | 'good' | 'brand' | 'warn' }> = {
  booking: { icon: ClipboardCheck, tone: 'fg' },
  payment: { icon: IndianRupee, tone: 'good' },
  promotion: { icon: Tag, tone: 'brand' },
  system: { icon: Info, tone: 'warn' },
};

/** A row of the list: a day heading or a notice. `top`/`end` mark a notice that opens or closes its day's white card. */
type Line =
  | { kind: 'day'; key: string; label: string; first: boolean }
  | { kind: 'notice'; key: string; notice: Notification; lifted: boolean; top: boolean; end: boolean };

/** A list cell. The held notice's cell is raised above the cells below it, so its tooltip draws over them. */
function Cell({ item, style, ...cell }: ViewProps & { item: Line }) {
  return <View {...cell} style={[style, item.kind === 'notice' && item.lifted && styles.lifted]} />;
}

/** Inbox from the server: unread on top; tap marks one read. */
export default function NotificationsScreen() {
  const theme = useTheme();
  const list = useNotifications();
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const notices = list.data?.items ?? [];
  // From the server count, so unread notices on pages not loaded yet still count.
  const unread = useUnreadCount() > 0;
  // Notification being held: its full text shows in a tooltip until the finger lifts.
  const [peek, setPeek] = useState<string | null>(null);
  // Newest first, with a heading row before each day: Today, Yesterday, then "Tue, 2 Dec".
  // One flat list (headings and notices) so FlatList builds only what is near the screen.
  const rows: Line[] = [];
  for (const n of [...notices].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))) {
    const label = dayLabel(new Date(n.createdAt));
    if (!rows.some((r) => r.kind === 'day' && r.label === label)) rows.push({ kind: 'day', key: `day:${label}`, label, first: rows.length === 0 });
    const top = rows[rows.length - 1]?.kind === 'day';
    rows.push({ kind: 'notice', key: n.id, notice: n, lifted: n.id === peek, top, end: true });
    const prev = rows[rows.length - 2];
    if (prev.kind === 'notice') prev.end = false;
  }

  const readAll = unread ? (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(180)}>
      <Pressable role="button" aria-label="Mark all as read" hitSlop={10} onPress={() => markAll.mutate({})} style={({ pressed }) => [styles.readAll, { opacity: pressed ? 0.5 : 1 }]}>
        <Text style={[styles.readAllText, { color: theme.good }]}>Read all</Text>
      </Pressable>
    </Animated.View>
  ) : undefined;

  const renderItem = ({ item, index }: { item: Line; index: number }) => {
    if (item.kind === 'day') {
      return <Text style={[styles.heading, !item.first && styles.headingGap, { color: theme.fg }]}>{item.label}</Text>;
    }
    const n = item.notice;
    return (
      // Each day is one white card on the grey page, cart-style: the first notice rounds its top, the last its bottom.
      <Animated.View
        entering={FadeInDown.delay(Math.min(index, 10) * 50).duration(380)}
        style={[styles.card, { backgroundColor: theme.surface }, item.top && styles.cardTop, item.end && styles.cardEnd]}
      >
        {item.top ? null : <View style={[styles.rule, { backgroundColor: theme.line }]} />}
        <Row notice={n} peek={n.id === peek} onPeek={(on) => setPeek(on ? n.id : null)} onPress={() => !n.isRead && markRead.mutate({ id: n.id })} />
      </Animated.View>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <PageBar title="Notifications" right={readAll} />
      {list.isPending ? (
        <RowListSkeleton lead={22} style={styles.content} rowStyle={styles.row} />
      ) : notices.length ? (
        <FlatList
          data={rows}
          keyExtractor={(r) => r.key}
          renderItem={renderItem}
          extraData={peek}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          initialNumToRender={12}
          windowSize={7}
          CellRendererComponent={Cell}
          refreshControl={<ThemedRefreshControl onRefresh={list.refetch} />}
          {...morePages(list)}
          ListFooterComponent={list.isFetchingNextPage ? <ActivityIndicator style={styles.more} color={theme.muted} /> : undefined}
        />
      ) : (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
            <BellOff size={30} color={theme.fg} strokeWidth={1.8} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.fg }]}>You’re all caught up</Text>
          <Text style={[styles.emptyNote, { color: theme.muted }]}>Nothing in the last 24 hours. Booking updates and offers show up here for a day.</Text>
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
  more: { marginVertical: 16 },
  content: { paddingHorizontal: 14, paddingTop: 14, paddingBottom: 24 },
  heading: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2, marginLeft: 4, marginBottom: 10 },
  // Space between one day's notices and the next day's heading.
  headingGap: { marginTop: 18 },
  readAll: { height: 40, justifyContent: 'center', paddingHorizontal: 6 },
  card: { paddingHorizontal: 10 },
  cardTop: { borderTopLeftRadius: 18, borderTopRightRadius: 18, paddingTop: 4 },
  cardEnd: { borderBottomLeftRadius: 18, borderBottomRightRadius: 18, paddingBottom: 4 },
  // Hairline between notices, starting under the text, past the icon.
  rule: { height: StyleSheet.hairlineWidth, marginLeft: 42 },
  readAllText: { fontSize: 14, fontWeight: '800' },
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
