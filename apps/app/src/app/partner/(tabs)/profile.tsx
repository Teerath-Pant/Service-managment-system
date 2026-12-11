import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Bell, Clock, Headphones, Landmark, LogOut, MapPinned, Pencil, ShieldCheck, Star, Wallet, Wrench } from 'lucide-react-native';

import { Button } from '@/components/shared/ui/button';
import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
import { useTheme } from '@/lib/shared/use-theme';
import { useUnreadCount } from '@/lib/shared/notifications';
import { KYC_LABEL, useBankAccounts, useKycStatus, useMyPartner, useMyServices, usePartnerLocation, usePartnerWallet } from '@/lib/partner';
import { money } from '@/lib/shared/format';
import { MenuGroup } from '@/components/shared/menu-group';
import { AppearancePicker } from '@/components/shared/appearance-picker';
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
  const card = [styles.card, { backgroundColor: theme.surface, borderColor: theme.line }];

  return (
    <>
      <ScrollView style={{ backgroundColor: theme.bg }} contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]} showsVerticalScrollIndicator={false}>
        <Text role="heading" style={[styles.title, { color: theme.fg }]}>
          Profile
        </Text>

        <View style={card}>
          <Text style={[styles.name, { color: theme.fg }]}>{p?.fullName ?? ' '}</Text>
          <Text style={[styles.note, { color: theme.muted }]}>
            {p ? `${APPROVAL[p.approvalStatus] ?? p.approvalStatus} · ${p.experienceYears} yrs experience` : ' '}
          </Text>
          <View style={[styles.stats, { borderColor: theme.line }]}>
            {stats.map((s) => (
              <View key={s.label} style={styles.stat}>
                <Text style={[styles.statValue, { color: theme.fg }]}>{s.value}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <MenuGroup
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
          title="Money"
          items={[
            { icon: Wallet, title: 'Wallet', note: wallet ? `${money(Number(wallet.availableBalance))} available to withdraw` : 'Earnings and withdrawals', onPress: () => router.push('/partner/wallet') },
          ]}
        />
        <MenuGroup
          title="More"
          items={[
            { icon: Star, title: 'Customer reviews', value: p?.totalReviews ?? 0, onPress: () => router.push('/partner/reviews') },
            { icon: Bell, title: 'Notifications', value: unread || undefined, onPress: () => router.push('/notifications') },
            { icon: Headphones, title: 'Help & support', note: 'Raise a ticket or call us', onPress: () => router.push('/help') },
          ]}
        />
        <AppearancePicker />
        <Button label="Log out" variant="outline" danger onPress={() => setLoggingOut(true)} />
      </ScrollView>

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
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 18 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.9 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16 },
  name: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  note: { fontSize: 13, marginTop: 3 },
  stats: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 14, paddingTop: 14 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
