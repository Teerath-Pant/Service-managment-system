import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import Animated, { Easing, interpolateColor, FadeInDown, FadeInLeft, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useFocusEffect } from 'expo-router';
import { toast } from 'sonner-native';
import { BellRing, BriefcaseBusiness, CalendarClock, MapPin, Power, ShieldAlert, Wrench } from 'lucide-react-native';

import { Logo } from '@/components/shared/ui/logo';
import { Button } from '@/components/shared/ui/button';
import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { STATUS_LABEL } from '@/lib/shared/bookings';
import { useAssignments, useMyPartner, usePastAssignments, useRespond, useToggleOnline, type Assignment } from '@/lib/partner';
import { morePages } from '@/lib/shared/rpc';
import { JobListSkeleton } from '@/components/partner/job-card-skeleton';
import { StatusPill } from '@/components/shared/status-pill';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

type Tab = 'active' | 'past';
const TABS = [
  { key: 'active' as const, label: 'Active' },
  { key: 'past' as const, label: 'Past' },
];

/** Underlined tabs with a small count beside each name. */
function JobTabs({ tab, onChange, counts }: { tab: Tab; onChange: (t: Tab) => void; counts: Record<Tab, string | undefined> }) {
  const theme = useTheme();
  return (
    <View style={[styles.tabs, { borderColor: theme.line }]}>
      {TABS.map((t) => {
        const on = t.key === tab;
        return (
          <Tap key={t.key} label={t.label} role="button" onPress={() => onChange(t.key)} to={0.97}>
            <View style={[styles.tab, { borderColor: on ? theme.primary : 'transparent' }]}>
              <Text style={[styles.tabText, { color: on ? theme.fg : theme.muted, fontWeight: on ? '700' : '600' }]}>{t.label}</Text>
              {counts[t.key] !== undefined ? (
                <View style={[styles.count, { backgroundColor: on ? theme.iconSoft : theme.field }]}>
                  <Text style={[styles.countText, { color: on ? theme.icon : theme.muted }]}>{counts[t.key]}</Text>
                </View>
              ) : null}
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

/** Partner home: online switch, job offers to accept or decline, and the jobs in hand. */
export default function JobsScreen() {
  const theme = useTheme();
  // White clock and icons over the blue band while this screen is on screen.
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle('light');
      return () => StatusBar.setStyle('auto');
    }, []),
  );

  const insets = useSafeAreaInsets();
  const me = useMyPartner();
  const online = useToggleOnline();
  // Approval happens on the admin side: read it again whenever this tab is shown, not only after a restart.
  const refetchMe = me.refetch;
  useFocusEffect(
    useCallback(() => {
      void refetchMe();
    }, [refetchMe]),
  );
  const [tab, setTab] = useState<Tab>('active');
  // Active: offers on top, then the soonest visit (sorted in useAssignments). Past: latest first, page by page.
  const active = useAssignments();
  // Loaded at once (one small page), so the Past tab can show its count before it is opened.
  const past = usePastAssignments(true);
  const jobs = tab === 'active' ? active : past;
  const p = me.data;
  const approved = p?.approvalStatus === 'approved';

  const shown = jobs.data?.items ?? [];
  const mine = active.data?.items ?? [];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View style={[styles.head, { backgroundColor: theme.head, paddingTop: insets.top + 12 }]}>
        <Logo height={22} white />
        <View style={styles.top}>
          <View style={styles.flex}>
            <View style={styles.greet}>
              <Text style={[styles.hello, { color: common.onHeadMuted }]}>Hi,</Text>
              {p ? (
                <Animated.Text key={p.fullName} entering={FadeInLeft.delay(150).duration(450)} style={[styles.helloName, { color: common.white }]}>
                  {p.fullName.split(' ')[0]}
                </Animated.Text>
              ) : null}
            </View>
            <Text role="heading" style={[styles.title, { color: common.white }]}>
              Your jobs
            </Text>
          </View>
          {p ? (
            <OnlinePill on={p.onlineStatus} busy={online.isPending} onPress={() => online.mutate({ online: !p.onlineStatus })} />
          ) : null}
        </View>
      </View>

      {p && !approved ? (
        <Tap label="Finish your profile" role="link" onPress={() => router.push('/partner/profile')} to={0.98}>
          <View style={[styles.banner, { backgroundColor: theme.field }]}>
            <ShieldAlert size={20} color={theme.warn} strokeWidth={2.2} />
            <Text style={[styles.bannerText, { color: theme.fg }]}>
              {p.approvalStatus === 'pending'
                ? 'Your account is under review. Add your KYC documents, services and service area so we can approve it.'
                : `Your account is ${p.approvalStatus}. Contact support to know more.`}
            </Text>
          </View>
        </Tap>
      ) : null}

      <View style={styles.switch}>
        <JobTabs
          tab={tab}
          onChange={setTab}
          counts={{ active: active.data ? String(mine.length) : undefined, past: past.data ? `${past.data.items.length}${past.hasNextPage ? '+' : ''}` : undefined }}
        />
      </View>

      {jobs.isPending ? (
        <JobListSkeleton />
      ) : shown.length ? (
        // Virtualized: only the job cards near the screen are built.
        <FlatList
          data={shown}
          keyExtractor={(a) => a.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={Gap}
          initialNumToRender={5}
          windowSize={7}
          refreshControl={<ThemedRefreshControl onRefresh={jobs.refetch} />}
          {...(tab === 'past' ? morePages(past) : {})}
          ListFooterComponent={tab === 'past' && past.isFetchingNextPage ? <ActivityIndicator style={styles.more} color={theme.muted} /> : undefined}
          renderItem={({ item, index }) => (
            // Delay capped so cards scrolled in later don't wait.
            <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 60).duration(350)}>
              <JobCard job={item} />
            </Animated.View>
          )}
        />
      ) : (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <BriefcaseBusiness size={40} color={theme.faint} strokeWidth={1.6} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.fg }]}>{tab === 'active' ? 'No jobs in hand' : 'No past jobs yet'}</Text>
          <Text style={[styles.emptyNote, { color: theme.muted }]}>
            {tab === 'past' ? 'Finished and declined jobs show up here.' : p?.onlineStatus ? 'Jobs our team sends you show up here.' : 'Go online to get new jobs.'}
          </Text>
        </View>
      )}
    </View>
  );
}

const GREEN = '#22C55E';

const SW_W = 104;
const SW_H = 40;
const KNOB = SW_H - 8;

/**
 * Online switch: a pill that turns green when online, with a white knob that carries a power icon and slides across.
 * The word sits on the side the knob has left.
 */
function OnlinePill({ on, busy, onPress }: { on: boolean; busy: boolean; onPress: () => void }) {
  const p = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    p.set(withTiming(on ? 1 : 0, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [on, p]);
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(p.get(), [0, 1], ['rgba(255,255,255,0.28)', GREEN]) }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: p.get() * (SW_W - KNOB - 8) }] }));
  return (
    <Pressable role="switch" aria-checked={on} aria-label="Online for new jobs" disabled={busy} onPress={onPress} style={{ opacity: busy ? 0.6 : 1 }}>
      <Animated.View style={[styles.sw, track]}>
        <Text style={[styles.swText, on ? styles.swLeft : styles.swRight]}>{on ? 'Online' : 'Offline'}</Text>
        <Animated.View style={[styles.knob, knob]}>
          <Power size={18} color={on ? GREEN : '#6B7280'} strokeWidth={2.8} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

function JobCard({ job: a }: { job: Assignment }) {
  const theme = useTheme();
  const respond = useRespond();
  const b = a.booking;
  const when = new Date(b.scheduledAt);
  const offer = a.status === 'assigned';
  const answer = (accept: boolean) =>
    respond.mutate(
      { assignmentId: a.id, accept },
      { onSuccess: () => toast.success(accept ? 'Job accepted' : 'Job declined', accept ? { description: 'Find it under Active.' } : undefined) },
    );

  return (
    <Tap
      label={`${b.serviceName ?? 'Job'} for ${b.customerName}, ${STATUS_LABEL[b.status]}`}
      role="link"
      disabled={a.status !== 'accepted'}
      onPress={() => router.push({ pathname: '/partner/job/[id]', params: { id: a.bookingId } })}
      to={0.98}
    >
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        {offer ? (
          <View style={[styles.ribbon, { backgroundColor: theme.brandSoft }]}>
            <BellRing size={13} color={theme.brandInk} strokeWidth={2.4} />
            <Text style={[styles.ribbonText, { color: theme.brandInk }]}>New request</Text>
          </View>
        ) : null}

        <View style={styles.row}>
          <View style={[styles.tile, { backgroundColor: theme.iconSoft }]}>
            <Wrench size={22} color={theme.fg} strokeWidth={2} />
          </View>
          <View style={styles.flex}>
            <Text numberOfLines={1} style={[styles.service, { color: theme.fg }]}>
              {b.serviceName ?? 'Service'}
              {b.totalItems > 1 ? ` + ${b.totalItems - 1} more` : ''}
            </Text>
            <Text numberOfLines={1} style={[styles.meta, { color: theme.muted }]}>
              {b.customerName} · #{b.bookingNumber}
            </Text>
          </View>
          <View style={styles.end}>
            <Text style={[styles.amount, { color: theme.fg }]}>{money(Number(b.totalAmount))}</Text>
            {offer ? null : a.status === 'rejected' ? (
              <Text style={[styles.declined, { color: theme.danger }]}>Declined</Text>
            ) : (
              <StatusPill status={b.status} small />
            )}
          </View>
        </View>

        <View style={[styles.details, { backgroundColor: theme.field }]}>
          <View style={styles.line}>
            <CalendarClock size={16} color={theme.fg} strokeWidth={2.2} />
            <Text style={[styles.lineText, { color: theme.fg, fontWeight: '600' }]}>
              {dayLabel(when)}, {timeLabel(when)}
            </Text>
          </View>
          <View style={styles.line}>
            <MapPin size={16} color={theme.fg} strokeWidth={2.2} />
            <Text numberOfLines={2} style={[styles.lineText, { color: theme.fg }]}>
              {b.addressLine}
              {b.distanceKm !== null ? <Text style={{ color: theme.muted }}> · {b.distanceKm} km</Text> : null}
            </Text>
          </View>
        </View>

        {offer ? (
          <View style={styles.actions}>
            <View style={styles.flex}>
              <Button label="Decline" variant="outline" danger disabled={respond.isPending} onPress={() => answer(false)} />
            </View>
            <View style={styles.flex}>
              <Button label="Accept" loading={respond.isPending} onPress={() => answer(true)} />
            </View>
          </View>
        ) : null}
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  head: { paddingHorizontal: 16, paddingBottom: 18, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  top: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  greet: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  hello: { fontSize: 15, fontWeight: '600' },
  helloName: { fontSize: 15, fontWeight: '800' },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -1, marginTop: 2 },
  sw: { width: SW_W, height: SW_H, borderRadius: SW_H / 2, padding: 4, justifyContent: 'center' },
  swText: { position: 'absolute', color: common.white, fontSize: 12.5, fontWeight: '700' },
  swLeft: { left: 16 },
  swRight: { right: 16 },
  knob: { width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: common.white, alignItems: 'center', justifyContent: 'center', shadowColor: common.shadow, shadowOpacity: 0.2, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
  banner: { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginTop: 14, padding: 12, borderRadius: 14 },
  bannerText: { flex: 1, fontSize: 13.5, lineHeight: 19 },
  switch: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 4 },
  tabs: { flexDirection: 'row', gap: 24, borderBottomWidth: StyleSheet.hairlineWidth },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, borderBottomWidth: 2, marginBottom: -StyleSheet.hairlineWidth },
  tabText: { fontSize: 15 },
  count: { minWidth: 22, height: 20, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 11.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  more: { marginVertical: 16 },
  list: { paddingHorizontal: 10, paddingTop: 12, paddingBottom: 24 },
  gap: { height: 14 },
  card: {
    borderRadius: 22,
    padding: 12,
    gap: 12,
    shadowColor: '#0F1A52',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  ribbon: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', height: 26, paddingHorizontal: 10, borderRadius: 13 },
  ribbonText: { fontSize: 12, fontWeight: '800', letterSpacing: 0.1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  service: { fontSize: 16.5, fontWeight: '700', letterSpacing: -0.3 },
  meta: { fontSize: 12.5, marginTop: 2, fontWeight: '600' },
  amount: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, fontVariant: ['tabular-nums'] },
  details: { borderRadius: 14, padding: 12, gap: 10 },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  lineText: { flex: 1, fontSize: 13.5, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 10 },
  end: { alignItems: 'flex-end', gap: 5 },
  declined: { fontSize: 11, fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 40 },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 16, letterSpacing: -0.3 },
  emptyNote: { fontSize: 14, marginTop: 6, textAlign: 'center' },
});

/** Space between job cards. */
const Gap = () => <View style={styles.gap} />;
