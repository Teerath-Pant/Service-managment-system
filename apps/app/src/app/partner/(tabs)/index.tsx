import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { toast } from 'sonner-native';
import { BriefcaseBusiness, CalendarClock, MapPin, ShieldAlert } from 'lucide-react-native';

import { Button } from '@/components/shared/ui/button';
import { Segmented } from '@/components/shared/ui/segmented';
import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { STATUS_LABEL } from '@/lib/shared/bookings';
import { useAssignments, useMyPartner, usePastAssignments, useRespond, useToggleOnline, type Assignment } from '@/lib/partner';
import { morePages } from '@/lib/shared/rpc';
import { JobListSkeleton } from '@/components/partner/job-card-skeleton';
import { Toggle } from '@/components/shared/toggle';
import { StatusPill } from '@/components/shared/status-pill';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

type Tab = 'active' | 'past';
const TABS = [
  { key: 'active' as const, label: 'Active' },
  { key: 'past' as const, label: 'Past' },
];

/** Partner home: online switch, job offers to accept or decline, and the jobs in hand. */
export default function JobsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const me = useMyPartner();
  const online = useToggleOnline();
  const [tab, setTab] = useState<Tab>('active');
  // Active: offers on top, then the soonest visit (sorted in useAssignments). Past: latest first, page by page.
  const active = useAssignments();
  const past = usePastAssignments(tab === 'past');
  const jobs = tab === 'active' ? active : past;
  const p = me.data;
  const approved = p?.approvalStatus === 'approved';

  const shown = jobs.data?.items ?? [];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={styles.top}>
        <View style={styles.flex}>
          <Text role="heading" style={[styles.title, { color: theme.fg }]}>
            Jobs
          </Text>
          <Text style={[styles.hello, { color: theme.muted }]}>Hi {p?.fullName.split(' ')[0] ?? 'there'}</Text>
        </View>
        {p ? (
          <Pressable
            role="switch"
            aria-checked={p.onlineStatus}
            aria-label="Online for new jobs"
            disabled={online.isPending}
            onPress={() => online.mutate({ online: !p.onlineStatus })}
            style={styles.online}
          >
            <Text style={[styles.onlineText, { color: p.onlineStatus ? theme.good : theme.muted }]}>{p.onlineStatus ? 'Online' : 'Offline'}</Text>
            <Toggle on={p.onlineStatus} />
          </Pressable>
        ) : null}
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
        <Segmented options={TABS} value={tab} onChange={setTab} label="Job list" />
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
          <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
            <BriefcaseBusiness size={30} color={theme.fg} strokeWidth={1.8} />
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
        <View style={[styles.cardTop, { backgroundColor: theme.iconSoft }]}>
          <View style={styles.flex}>
            <Text numberOfLines={1} style={[styles.service, { color: theme.fg }]}>
              {b.serviceName ?? 'Service'}
              {b.totalItems > 1 ? ` + ${b.totalItems - 1} more` : ''}
            </Text>
            <Text style={[styles.meta, { color: theme.muted }]}>
              {b.customerName} · #{b.bookingNumber}
            </Text>
          </View>
          <Text style={[styles.amount, { color: theme.fg }]}>{money(Number(b.totalAmount))}</Text>
        </View>
        <View style={styles.line}>
          <CalendarClock size={15} color={theme.muted} strokeWidth={2.2} />
          <Text style={[styles.lineText, { color: theme.fg }]}>
            {dayLabel(when)}, {timeLabel(when)}
          </Text>
        </View>
        <View style={styles.line}>
          <MapPin size={15} color={theme.muted} strokeWidth={2.2} />
          <Text numberOfLines={2} style={[styles.lineText, { color: theme.fg }]}>
            {b.addressLine}
            {b.distanceKm !== null ? <Text style={{ color: theme.muted }}> · {b.distanceKm} km</Text> : null}
          </Text>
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
        ) : (
          <View style={styles.status}>
            {a.status === 'rejected' ? <Text style={[styles.meta, { color: theme.danger }]}>You declined</Text> : <StatusPill status={b.status} />}
          </View>
        )}
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.9 },
  hello: { fontSize: 14, marginTop: 2 },
  online: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  onlineText: { fontSize: 14, fontWeight: '700' },
  banner: { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginTop: 14, padding: 12, borderRadius: 14 },
  bannerText: { flex: 1, fontSize: 13.5, lineHeight: 19 },
  switch: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  more: { marginVertical: 16 },
  list: { padding: 16 },
  gap: { height: 12 },
  card: { borderRadius: 18, padding: 14, gap: 8, overflow: 'hidden' },
  // Flipkart-style tinted header band, edge to edge across the top of the card.
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, margin: -14, marginBottom: 4, paddingHorizontal: 14, paddingVertical: 12 },
  service: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  meta: { fontSize: 12.5, marginTop: 2, fontWeight: '600' },
  amount: { fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  lineText: { flex: 1, fontSize: 13.5, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  status: { marginTop: 4 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 40 },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 16, letterSpacing: -0.3 },
  emptyNote: { fontSize: 14, marginTop: 6, textAlign: 'center' },
});

/** Space between job cards. */
const Gap = () => <View style={styles.gap} />;
