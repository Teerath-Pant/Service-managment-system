import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Bell, ChevronRight, FileText, Headphones, MapPin, MessageSquareText, UserRound, Wallet } from 'lucide-react-native';

import { AddressSheet } from '@/components/user/address-sheet';
import { Button } from '@/components/shared/ui/button';
import { Tap } from '@/components/shared/ui/tap';
import { APP_NAME } from '@/constants/app';
import { LogoMark } from '@/components/shared/ui/logo';
import { common } from '@/constants/colors';
import { useUnreadCount } from '@/lib/shared/notifications';
import { PullScrollView } from '@/components/user/pull-scroll-view';
import { useTheme } from '@/lib/shared/use-theme';
import { useBookingCount, useUpcomingBookings } from '@/lib/shared/bookings';
import { MenuGroup } from '@/components/shared/menu-group';
import { useAppStore } from '@/lib/shared/app-store';
import { useWalletBalance } from '@/lib/user/wallet';
import { formatPhone, money } from '@/lib/shared/format';

export default function AccountScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, address, addresses, setAddressId } = useAppStore();
  // Counts from the server's totals, so bookings on pages never loaded still count.
  const total = useBookingCount(undefined, !!user);
  const completed = useBookingCount(['completed'], !!user);
  const upcoming = useUpcomingBookings(!!user).data?.items.length ?? 0;
  const wallet = useWalletBalance().data;
  const unread = useUnreadCount();
  const [addressSheet, setAddressSheet] = useState(false);

  const name = user?.name.trim();
  const initials = name ? name.split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('') : '';
  const stats = [
    { label: 'Bookings', value: total },
    { label: 'Upcoming', value: upcoming },
    { label: 'Completed', value: completed },
  ];
  const card = styles.card;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      {/* Soft orange wash behind the header, fading into the page (same as Search). Stays put; the list scrolls over it. */}
      <LinearGradient pointerEvents="none" colors={[theme.brandSoft, theme.bg]} style={[styles.wash, { height: insets.top + 200 }]} />
      <View style={styles.header}>
        <Text role="heading" style={[styles.title, { color: theme.fg }]}>
          Account
        </Text>
        <Tap label="Help & support" onPress={() => router.push('/help')} to={0.88}>
          <View style={styles.icon}>
            <Headphones size={22} color={theme.fg} strokeWidth={2.1} />
          </View>
        </Tap>
        <Tap label={unread ? `Notifications, ${unread} unread` : 'Notifications'} onPress={() => router.push(user ? '/notifications' : '/login')} to={0.88}>
          <View style={styles.icon}>
            <Bell size={22} color={theme.fg} strokeWidth={2.1} />
            {unread ? <View style={[styles.unread, { backgroundColor: common.heart, borderColor: theme.bg }]} /> : null}
          </View>
        </Tap>
      </View>

      <PullScrollView contentGap={14} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Tap label={user ? 'Edit profile' : 'Log in'} role="link" onPress={() => router.push(user ? '/edit-profile' : '/login')} to={0.98}>
          <View style={[card, styles.profile]}>
            {/* White circle so the avatar stands out on the orange wash. */}
            <View style={[styles.avatar, { backgroundColor: theme.surface }]}>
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
          ink
          title="Your account"
          items={[
            { icon: MapPin, title: 'Saved addresses', note: address ? `Default: ${address.label} · ${address.street}` : 'Add where you want services', value: addresses.length, onPress: () => setAddressSheet(true) },
            ...(user ? [{ icon: Wallet, title: 'Wallet', note: wallet ? `Balance ${money(Number(wallet.balance))}` : 'Refunds and payments', onPress: () => router.push('/wallet') }] : []),
            ...(user ? [{ icon: MessageSquareText, title: 'Your reviews', note: 'Services you rated', onPress: () => router.push('/my-reviews') }] : []),
          ]}
        />

        <MenuGroup
          ink
          title="More"
          items={[
            { icon: Headphones, title: 'Help & support', note: 'FAQs, call or email us', onPress: () => router.push('/help') },
            { icon: FileText, title: 'Privacy & terms', onPress: () => router.push('/legal') },
          ]}
        />

        {/* Log out lives on the Edit profile page now. */}
        {!user && (
          <View style={styles.action}>
            <Button label="Log in" onPress={() => router.push('/login')} />
          </View>
        )}
        <View style={styles.brand}>
          <LogoMark size={22} />
          <Text style={[styles.version, { color: theme.faint }]}>
            {APP_NAME} v{Constants.expoConfig?.version ?? '1.0.0'} · Made in India
          </Text>
        </View>
      </PullScrollView>

      <AddressSheet
        open={addressSheet}
        selected={address?.id ?? null}
        onClose={() => setAddressSheet(false)}
        onSelect={(id) => {
          setAddressId(id);
          setAddressSheet(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 8 },
  title: { flex: 1, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  icon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  unread: { position: 'absolute', top: 9, right: 10, width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 28, gap: 14 },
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
  brand: { alignItems: 'center', gap: 8 },
  version: { fontSize: 12, textAlign: 'center' },
});
