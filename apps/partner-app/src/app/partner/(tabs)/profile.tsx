import { useState } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { BadgeCheck, Bell, Clock, Headphones, Landmark, LogOut, MapPinned, Pencil, ShieldCheck, Star, Wallet, Wrench } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { Button } from '@/components/shared/ui/button';
import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
import { useTheme } from '@/lib/shared/use-theme';
import { useUnreadCount } from '@/lib/shared/notifications';
import { KYC_LABEL, useBankAccounts, useKycStatus, useMyPartner, useMyServices, usePartnerLocation, usePartnerWallet } from '@/lib/partner';
import { money } from '@/lib/shared/format';
import { MenuGroup } from '@/components/shared/menu-group';
import { useAppStore } from '@/lib/shared/app-store';

const APPROVAL: Record<string, string> = { pending: 'Under review', approved: 'Approved', rejected: 'Rejected', suspended: 'Suspended' };

/** Partner account: stats, setup checklist (KYC, bank, area, services) and the rest of the settings. */
export default function PartnerProfileScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { signOut } = useAppStore();
  const p = useMyPartner().data;
  const kyc = useKycStatus().data?.status;
  const banks = useBankAccounts().data ?? [];
  const location = usePartnerLocation().data;
  const services = useMyServices().data?.items ?? [];
  const unread = useUnreadCount();
  const wallet = usePartnerWallet().data;
  const [loggingOut, setLoggingOut] = useState(false);

  const stats = [
    { label: 'Rating', value: p && p.totalReviews ? Number(p.averageRating).toFixed(1) : '–' },
    { label: 'Reviews', value: p?.totalReviews ?? 0 },
    { label: 'Jobs done', value: p?.completedJobs ?? 0 },
  ];
  const initials = (p?.fullName ?? '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
  const approved = p?.approvalStatus === 'approved';

  return (
    <>
      <ScrollView style={{ backgroundColor: theme.bg }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.head, { paddingTop: insets.top + 12 }]}>
          <View style={styles.bar}>
            <Text role="heading" style={[styles.title, { color: theme.fg }]}>
              Profile
            </Text>
            <Tap label="Edit personal details" role="button" onPress={() => router.push('/partner/edit')} to={0.92}>
              <View style={[styles.edit, { backgroundColor: theme.field }]}>
                <Pencil size={17} color={theme.fg} strokeWidth={2.2} />
              </View>
            </Tap>
          </View>

          <Animated.View entering={FadeInDown.duration(400)} style={styles.who}>
            <View style={styles.avatarRing}>
              <View style={[styles.avatar, { backgroundColor: theme.iconSoft }]}>
                <Text style={[styles.initials, { color: theme.primary }]}>{initials || ' '}</Text>
              </View>
            </View>
            <View style={styles.flex}>
              <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
                {p?.fullName ?? ' '}
              </Text>
              <Text style={[styles.note, { color: theme.muted }]}>{p ? `${p.experienceYears} yrs experience` : ' '}</Text>
            </View>
          </Animated.View>
        </View>

        <View style={styles.stats}>
          {stats.map((s, i) => (
            <Animated.View key={s.label} entering={FadeInDown.delay(120 + i * 70).duration(400)} style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.line }]}>
              <Text style={[styles.statValue, { color: theme.fg }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: theme.muted }]}>{s.label}</Text>
            </Animated.View>
          ))}
        </View>

        {p ? (
          <Animated.View entering={FadeInDown.delay(330).duration(400)} style={[styles.status, { backgroundColor: approved ? theme.goodSoft : theme.warnSoft }]}>
            <View style={[styles.statusIcon, { backgroundColor: approved ? theme.good : theme.warn }]}>
              {approved ? <BadgeCheck size={20} color={theme.surface} strokeWidth={2.4} /> : <Clock size={20} color={theme.surface} strokeWidth={2.4} />}
            </View>
            <View style={styles.flex}>
              <Text style={[styles.statusTitle, { color: approved ? theme.good : theme.warn }]}>{APPROVAL[p.approvalStatus] ?? p.approvalStatus}</Text>
              <Text style={[styles.statusNote, { color: theme.muted }]}>
                {approved ? 'Verified partner. You can receive new jobs.' : p.approvalStatus === 'pending' ? 'Finish KYC, services and area so we can approve you.' : 'Contact support to know more.'}
              </Text>
            </View>
          </Animated.View>
        ) : null}

        <View style={styles.body}>
        <MenuGroup
          ink
          title="Set up"
          items={[
            { icon: Pencil, title: 'Personal details', note: p?.phone, onPress: () => router.push('/partner/edit') },
            { icon: ShieldCheck, title: 'KYC documents', note: kyc ? KYC_LABEL[kyc] : undefined, onPress: () => router.push('/partner/kyc') },
            { icon: Wrench, title: 'Services you offer', value: services.length, onPress: () => router.push('/partner/services') },
            { icon: MapPinned, title: 'Service area', note: location ? `Within ${location.serviceRadiusKm} km of your base` : 'Not set: you won’t get jobs', onPress: () => router.push('/partner/location') },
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
  who: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 20 },
  avatarRing: { padding: 0 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  name: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  note: { fontSize: 13, marginTop: 3, fontWeight: '500' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, marginTop: 14, padding: 12, borderRadius: 16 },
  statusIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  statusTitle: { fontSize: 14.5, fontWeight: '800' },
  statusNote: { fontSize: 12.5, marginTop: 1 },
  stats: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 20 },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#0F1A52',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  statValue: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  body: { paddingHorizontal: 16, paddingTop: 18, gap: 18 },
});
