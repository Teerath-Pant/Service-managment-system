import { useRef, useState, type ComponentRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { ChevronRight, FileText, Headphones, LogOut, MapPin, MessageSquareText, UserRound, Wallet } from 'lucide-react-native';

import { AddressSheet } from '@/components/user/address-sheet';
import { AppearancePicker } from '@/components/shared/appearance-picker';
import { BlurHeader } from '@/components/shared/ui/blur-header';
import { Button } from '@/components/shared/ui/button';
import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
import { Tap } from '@/components/shared/ui/tap';
import { APP_NAME } from '@/constants/app';
import { PullScrollView } from '@/components/user/pull-scroll-view';
import { useTheme } from '@/lib/shared/use-theme';
import { UPCOMING, useMyBookings } from '@/lib/shared/bookings';
import { MenuGroup } from '@/components/shared/menu-group';
import { useAppStore } from '@/lib/shared/app-store';
import { useWalletBalance } from '@/lib/user/wallet';
import { formatPhone, money } from '@/lib/shared/format';

export default function AccountScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, signOut, address, addresses, setAddressId } = useAppStore();
  const bookings = useMyBookings(!!user).data?.items ?? [];
  const wallet = useWalletBalance().data;
  const [addressSheet, setAddressSheet] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const scrollY = useSharedValue(0);
  const target = useRef<ComponentRef<typeof View>>(null);

  const name = user?.name.trim();
  const initials = name ? name.split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('') : '';
  const stats = [
    { label: 'Bookings', value: bookings.length },
    { label: 'Upcoming', value: bookings.filter((b) => UPCOMING.includes(b.status)).length },
    { label: 'Completed', value: bookings.filter((b) => b.status === 'completed').length },
  ];
  const card = styles.card;

  return (
    <>
      <BlurTargetView ref={target} style={[styles.flex, { backgroundColor: theme.bg }]}>
      <PullScrollView scrollY={scrollY} style={{ backgroundColor: theme.bg }} contentGap={14} contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]} showsVerticalScrollIndicator={false}>
        <Text role="heading" style={[styles.title, { color: theme.fg }]}>
          Account
        </Text>

        <Tap label={user ? 'Edit profile' : 'Log in'} role="link" onPress={() => router.push(user ? '/edit-profile' : '/login')} to={0.98}>
          <View style={[card, styles.profile]}>
            <View style={[styles.avatar, { backgroundColor: theme.brandSoft }]}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} alt="" style={styles.photo} />
              ) : initials ? (
                <Text style={[styles.initials, { color: theme.brandInk }]}>{initials}</Text>
              ) : (
                <UserRound size={26} color={theme.brand} strokeWidth={2.2} />
              )}
            </View>
            <View style={styles.flex}>
              <Text style={[styles.name, { color: name ? theme.fg : theme.muted }]}>{name || (user ? 'Add your name' : 'Guest')}</Text>
              <Text style={[styles.phone, { color: theme.muted }]}>{user ? formatPhone(user.phone) : 'Log in to book faster'}</Text>
              {user ? <Text style={[styles.edit, { color: theme.fg }]}>Edit profile</Text> : null}
            </View>
            <ChevronRight size={18} color={theme.faint} strokeWidth={2.4} />
          </View>
        </Tap>

        <View style={[card, styles.stats]}>
          {stats.map((s, i) => (
            <View key={s.label} style={[styles.stat, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderColor: theme.line }]}>
              <Text style={[styles.statValue, { color: theme.fg }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: theme.muted }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        <MenuGroup
          title="Your account"
          items={[
            { icon: MapPin, title: 'Saved addresses', note: address ? `Default: ${address.label} · ${address.street}` : 'Add where you want services', value: addresses.length, onPress: () => setAddressSheet(true) },
            ...(user ? [{ icon: Wallet, title: 'Wallet', note: wallet ? `Balance ${money(Number(wallet.balance))}` : 'Refunds and payments', onPress: () => router.push('/wallet') }] : []),
            ...(user ? [{ icon: MessageSquareText, title: 'Your reviews', note: 'Services you rated', onPress: () => router.push('/my-reviews') }] : []),
          ]}
        />

        <MenuGroup
          title="More"
          items={[
            { icon: Headphones, title: 'Help & support', note: 'FAQs, call or email us', onPress: () => router.push('/help') },
            { icon: FileText, title: 'Privacy & terms', onPress: () => router.push('/legal') },
          ]}
        />
        <AppearancePicker />

        <View style={styles.action}>
          {user ? <Button label="Log out" variant="outline" danger onPress={() => setLoggingOut(true)} /> : <Button label="Log in" onPress={() => router.push('/login')} />}
        </View>
        <Text style={[styles.version, { color: theme.faint }]}>
          {APP_NAME} v{Constants.expoConfig?.version ?? '1.0.0'} · Made in India
        </Text>
      </PullScrollView>
      </BlurTargetView>
      {/* After the content, so the blur picks it up as it scrolls under. */}
      <BlurHeader title="Account" scrollY={scrollY} target={target} />

      <AddressSheet
        open={addressSheet}
        selected={address?.id ?? null}
        onClose={() => setAddressSheet(false)}
        onSelect={(id) => {
          setAddressId(id);
          setAddressSheet(false);
        }}
      />
      <ConfirmDialog
        open={loggingOut}
        onClose={() => setLoggingOut(false)}
        onConfirm={() => {
          void signOut().then(() => router.replace('/login'));
        }}
        icon={LogOut}
        title="Log out?"
        message="Your cart will be cleared. You can log back in with your phone number any time."
        confirmLabel="Log out"
        cancelLabel="Stay logged in"
        danger
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 28, gap: 14 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.9, marginBottom: 2 },
  // No border any more, so no inner padding either: content lines up with the page edge.
  card: { paddingVertical: 6 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  initials: { fontSize: 20, fontWeight: '800' },
  flex: { flex: 1 },
  name: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  phone: { fontSize: 13.5, marginTop: 3, fontVariant: ['tabular-nums'] },
  edit: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  stats: { flexDirection: 'row', paddingHorizontal: 0 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 12.5, marginTop: 2 },
  action: { marginTop: 4 },
  version: { fontSize: 12, textAlign: 'center' },
});
