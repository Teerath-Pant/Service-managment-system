import { useCallback, useState } from 'react';
import Animated, { Easing, FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { router, useFocusEffect } from 'expo-router';
import { Award, BadgeCheck, Bell, ChevronRight, ClipboardCheck, Clock, Headphones, Landmark, LogOut, MessageCircle, Pencil, ShieldAlert, ShieldCheck, SquarePen, Star, Wallet, Wrench } from 'lucide-react-native';

import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { Tap } from '@/components/shared/ui/tap';
import { Button } from '@/components/shared/ui/button';
import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
import { useTheme } from '@/lib/shared/use-theme';
import { useUnreadCount } from '@/lib/shared/notifications';
import { KYC_LABEL, type KycStatus, useBankAccounts, useKycStatus, useMyPartner, useMyServices, usePartnerWallet } from '@/lib/partner';
import { money } from '@/lib/shared/format';
import { MenuGroup } from '@/components/shared/menu-group';
import { useAppStore } from '@/lib/shared/app-store';

const CIRCLE = 42;
// A plain ease, no spring: it opens and settles without bouncing.
const CIRCLES = LinearTransition.duration(280).easing(Easing.inOut(Easing.cubic));

/** What the partner still has to do about KYC; nothing once it is verified. `act`: tapping opens the KYC page. */
const KYC_NOTE: Partial<Record<KycStatus, { text: string; act: boolean }>> = {
  not_submitted: { text: 'Upload your ID document to start getting jobs.', act: true },
  rejected: { text: 'Your document was rejected. Upload it again.', act: true },
  pending: { text: 'Your document is under review.', act: false },
};

/** The account's own approval, decided by our team. */
const ACCOUNT_NOTE: Record<string, { lead: string; text: string }> = {
  pending: { lead: 'Account under review', text: 'Our team will approve it soon.' },
  rejected: { lead: 'Account rejected', text: 'Contact support to know more.' },
  suspended: { lead: 'Account suspended', text: 'Contact support to know more.' },
};

/** Partner account: stats, setup checklist (KYC, bank, services) and the rest of the settings. */
export default function PartnerProfileScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { signOut } = useAppStore();
  const me = useMyPartner();
  const kycQuery = useKycStatus();
  const bankQuery = useBankAccounts();
  const serviceQuery = useMyServices();
  const walletQuery = usePartnerWallet();
  const p = me.data;
  const kyc = kycQuery.data?.status;
  const banks = bankQuery.data ?? [];
  const services = serviceQuery.data?.items ?? [];
  const unread = useUnreadCount();
  const wallet = walletQuery.data;

  // Approval and KYC are decided on the admin side: read both again each time this tab is shown,
  // and let a pull down refresh everything on the page.
  const refetchMe = me.refetch;
  const refetchKyc = kycQuery.refetch;
  useFocusEffect(
    useCallback(() => {
      void refetchMe();
      void refetchKyc();
    }, [refetchMe, refetchKyc]),
  );
  const refresh = () => Promise.all([me.refetch(), kycQuery.refetch(), bankQuery.refetch(), serviceQuery.refetch(), walletQuery.refetch()]);
  const [loggingOut, setLoggingOut] = useState(false);

  // Tap a circle and it opens to the left over the name, with its number in words.
  const [open, setOpen] = useState<string | null>(null);
  const rated = !!p?.totalReviews;
  const stats = [
    { key: 'rating', icon: Award, color: theme.warn, bg: theme.warnSoft, title: rated ? `${Number(p?.averageRating).toFixed(1)} rating` : 'No rating yet', note: rated ? 'Average of your customer reviews' : 'Shows after your first review' },
    { key: 'reviews', icon: MessageCircle, color: theme.icon, bg: theme.iconSoft, title: `${p?.totalReviews ?? 0} ${p?.totalReviews === 1 ? 'review' : 'reviews'}`, note: 'What customers said about you' },
    { key: 'jobs', icon: ClipboardCheck, color: theme.good, bg: theme.goodSoft, title: `${p?.completedJobs ?? 0} jobs done`, note: 'Jobs you have completed so far' },
  ];
  const initials = (p?.fullName ?? '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
  const approved = p?.approvalStatus === 'approved';
  const kycNote = kyc ? KYC_NOTE[kyc] : undefined;

  return (
    <>
      <ScrollView style={{ backgroundColor: theme.bg }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} refreshControl={<ThemedRefreshControl onRefresh={refresh} />}>
        <View style={[styles.head, { paddingTop: insets.top + 12 }]}>
          <View style={styles.bar}>
            <Text role="heading" style={[styles.title, { color: theme.fg }]}>
              Profile
            </Text>
            <Tap label="Edit personal details" role="button" onPress={() => router.push('/partner/edit')} to={0.92}>
              <View style={styles.edit}>
                <SquarePen size={21} color={theme.fg} strokeWidth={1.9} />
              </View>
            </Tap>
          </View>

          <Animated.View entering={FadeInDown.duration(400)} style={styles.who}>
            <View style={styles.avatarRing}>
              <View style={[styles.avatar, { backgroundColor: theme.iconSoft }]}>
                <Text style={[styles.initials, { color: theme.primary }]}>{initials || ' '}</Text>
              </View>
            </View>
            {/* The name steps aside while one of the circles is open. */}
            {open === null ? (
              <Animated.View entering={FadeIn.delay(160).duration(200)} exiting={FadeOut.duration(100)} style={styles.flex}>
                {p ? (
                  <>
                    <View style={styles.nameRow}>
                      <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
                        {p.fullName}
                      </Text>
                      {/* Verified = approved by the team and KYC confirmed; either one alone is not enough. */}
                      {approved && kyc === 'verified' ? <BadgeCheck size={18} color={theme.verified} strokeWidth={2.4} aria-label="Verified partner" /> : null}
                    </View>
                    <Text style={[styles.note, { color: theme.muted }]}>{`${p.experienceYears} yrs experience`}</Text>
                  </>
                ) : (
                  <Skeleton style={styles.nameSkeleton}>
                    <Bone w={110} h={20} />
                    <Bone w={80} h={13} />
                  </Skeleton>
                )}
              </Animated.View>
            ) : null}
            <Animated.View layout={CIRCLES} style={[styles.circles, open !== null && styles.flex]}>
              {stats.map((st) => {
                const on = open === st.key;
                return (
                  <Animated.View key={st.key} layout={CIRCLES} style={[styles.circle, { backgroundColor: st.bg }, on && styles.flex]}>
                    <Pressable role="button" aria-label={st.title} aria-expanded={on} onPress={() => setOpen(on ? null : st.key)} style={styles.circleHit}>
                      <st.icon size={19} color={st.color} strokeWidth={1.8} />
                      {on ? (
                        <Animated.View entering={FadeIn.delay(140).duration(180)} style={styles.flex}>
                          <Text numberOfLines={1} style={[styles.openTitle, { color: theme.fg }]}>
                            {st.title}
                          </Text>
                          <Text numberOfLines={1} style={[styles.openNote, { color: theme.muted }]}>
                            {st.note}
                          </Text>
                        </Animated.View>
                      ) : null}
                    </Pressable>
                  </Animated.View>
                );
              })}
            </Animated.View>
          </Animated.View>
        </View>

        {/* Two separate checks, two separate notes: the team approving the account, and the KYC documents. */}
        {p && !approved ? (
          <Animated.View entering={FadeInDown.delay(330).duration(400)} style={[styles.status, { backgroundColor: theme.warnSoft }]}>
            <Clock size={15} color={theme.warn} strokeWidth={2.2} />
            <Text style={[styles.statusNote, { color: theme.muted }]}>
              <Text style={{ color: theme.warn }}>{ACCOUNT_NOTE[p.approvalStatus]?.lead ?? p.approvalStatus}. </Text>
              {ACCOUNT_NOTE[p.approvalStatus]?.text ?? 'Contact support to know more.'}
            </Text>
          </Animated.View>
        ) : null}
        {p && kycNote ? (
          <Animated.View entering={FadeInDown.delay(380).duration(400)}>
            <Tap label={kycNote.text} disabled={!kycNote.act} onPress={() => router.push('/partner/kyc')} to={0.98}>
              <View style={[styles.status, { backgroundColor: theme.warnSoft }]}>
                <ShieldAlert size={15} color={theme.warn} strokeWidth={2.2} />
                <Text style={[styles.statusNote, { color: theme.muted }]}>
                  <Text style={{ color: theme.warn }}>KYC. </Text>
                  {kycNote.text}
                </Text>
                {kycNote.act ? <ChevronRight size={16} color={theme.warn} strokeWidth={2.2} /> : null}
              </View>
            </Tap>
          </Animated.View>
        ) : null}

        <View style={styles.body}>
        <MenuGroup
          ink
          title="Set up"
          items={[
            { icon: Pencil, title: 'Personal details', note: p?.phone, onPress: () => router.push('/partner/edit') },
            // Once verified there is nothing left to do here, so the row goes.
            ...(kyc === 'verified' ? [] : [{ icon: ShieldCheck, title: 'KYC documents', note: kyc ? KYC_LABEL[kyc] : undefined, onPress: () => router.push('/partner/kyc') }]),
            { icon: Wrench, title: 'Services you offer', value: services.length, onPress: () => router.push('/partner/services') },
            { icon: Clock, title: 'Working hours', onPress: () => router.push('/partner/availability') },
            { icon: Landmark, title: 'Bank accounts', value: banks.length, onPress: () => router.push('/partner/bank') },
          ]}
        />
        <MenuGroup
          ink
          title="Money"
          items={[
            { icon: Wallet, title: 'Wallet', note: wallet ? `${money(Number(wallet.availableBalance))} available to withdraw` : 'Earnings and withdrawals', onPress: () => router.push('/partner/wallet') },
          ]}
        />
        <MenuGroup
          ink
          title="More"
          items={[
            { icon: Star, title: 'Customer reviews', value: p?.totalReviews ?? 0, onPress: () => router.push('/partner/reviews') },
            { icon: Bell, title: 'Notifications', value: unread || undefined, onPress: () => router.push('/notifications') },
            { icon: Headphones, title: 'Help & support', note: 'Raise a ticket or call us', onPress: () => router.push('/help') },
          ]}
        />
        <Button label="Log out" variant="outline" danger onPress={() => setLoggingOut(true)} />
        </View>
      </ScrollView>
      {/* Frosted strip over the status bar: content scrolling up blurs under the clock and battery. */}
      <BlurView pointerEvents="none" intensity={50} tint={theme.isDark ? 'dark' : 'light'} experimentalBlurMethod="dimezisBlurView" style={[styles.statusBlur, { height: insets.top }]} />

      <ConfirmDialog
        open={loggingOut}
        onClose={() => setLoggingOut(false)}
        onConfirm={() => void signOut().then(() => router.replace('/login'))}
        icon={LogOut}
        title="Log out?"
        message="You stop getting new jobs on this phone until you log back in."
        confirmLabel="Log out"
        cancelLabel="Stay"
        danger
      />
    </>
  );
}

const styles = StyleSheet.create({
  statusBlur: { position: 'absolute', top: 0, left: 0, right: 0 },
  flex: { flex: 1 },
  content: { paddingBottom: 32 },
  head: { paddingHorizontal: 16 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  edit: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  who: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20 },
  avatarRing: { padding: 0 },
  avatar: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  name: { flexShrink: 1, fontSize: 19, fontWeight: '800', letterSpacing: -0.5 },
  note: { fontSize: 13, marginTop: 3, fontWeight: '500' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginTop: 14, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 12 },
  statusNote: { flex: 1, fontSize: 12, lineHeight: 17, fontWeight: '400' },
  nameSkeleton: { gap: 8 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  circles: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, overflow: 'hidden' },
  circleHit: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: (CIRCLE - 19) / 2 },
  openTitle: { fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },
  openNote: { fontSize: 11.5, marginTop: 1 },
  body: { paddingHorizontal: 16, paddingTop: 18, gap: 18 },
});
