import { useState } from 'react';
import { Image, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { toast } from 'sonner-native';
import { ChevronRight, CreditCard, FileText, Gift, Headphones, Heart, LogOut, MapPin, Star } from 'lucide-react-native';

import { AddressSheet } from '@/components/address-sheet';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Tap } from '@/components/ui/tap';
import { APP_NAME } from '@/constants/app';
import { useTheme } from '@/hooks/use-theme';
import { UPCOMING, useMyBookings } from '@/lib/bookings';
import { MenuGroup } from '@/screens/account/components/menu-group';
import { PlusCard } from '@/screens/account/components/plus-card';
import { useAppStore } from '@/store/app-store';
import { formatPhone } from '@/utils/format';

/** For screens that aren't built yet. */
const soon = (what: string) => toast.info('Coming soon', { description: what });

export default function AccountScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, signOut, saved, address, addresses, setAddressId } = useAppStore();
  const bookings = useMyBookings(!!user).data?.items ?? [];
  const [addressSheet, setAddressSheet] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const name = user?.name.trim();
  const initials = name ? name.split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('') : '?';
  const stats = [
    { label: 'Bookings', value: bookings.length },
    { label: 'Upcoming', value: bookings.filter((b) => UPCOMING.includes(b.status)).length },
    { label: 'Completed', value: bookings.filter((b) => b.status === 'completed').length },
  ];
  const card = [styles.card, { backgroundColor: theme.surface, borderColor: theme.line }];

  // ponytail: the code is derived from the name; issue real referral codes from the backend.
  const refer = () => {
    const code = `${(name?.split(' ')[0] ?? 'HOME').toUpperCase().slice(0, 6)}100`;
    Share.share({ message: `I book cleaners, salon and repairs at home on ${APP_NAME}. Use my code ${code} for ₹100 off your first booking.` });
  };


  return (
    <>
      <ScrollView style={{ backgroundColor: theme.bg }} contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]} showsVerticalScrollIndicator={false}>
        <Text role="heading" style={[styles.title, { color: theme.fg }]}>
          Account
        </Text>

        <Tap label={user ? 'Edit profile' : 'Log in'} role="link" onPress={() => router.push(user ? '/edit-profile' : '/login')} to={0.98}>
          <View style={[card, styles.profile]}>
            <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
              {user?.avatar ? <Image source={{ uri: user.avatar }} alt="" style={styles.photo} /> : <Text style={[styles.initials, { color: theme.onPrimary }]}>{initials}</Text>}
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

        <PlusCard onJoin={() => router.push('/plus')} />

        <MenuGroup
          title="Your account"
          items={[
            { icon: MapPin, title: 'Saved addresses', note: address ? `Default: ${address.label} · ${address.street}` : 'Add where you want services', value: addresses.length, onPress: () => setAddressSheet(true) },
            { icon: Heart, title: 'Saved professionals', value: saved.length, onPress: () => router.push('/saved') },
            { icon: CreditCard, title: 'Payment methods', note: 'UPI IDs and cards', onPress: () => router.push('/payment-methods') },
          ]}
        />

        <MenuGroup
          title="More"
          items={[
            { icon: Gift, title: 'Refer a friend', note: 'They get ₹100 off their first booking', onPress: refer },
            { icon: Headphones, title: 'Help & support', note: 'FAQs, call or email us', onPress: () => router.push('/help') },
            { icon: Star, title: `Rate ${APP_NAME}`, onPress: () => soon('Rating opens once the app is in the store.') },
            { icon: FileText, title: 'Privacy & terms', onPress: () => router.push('/legal') },
          ]}
        />

        <View style={styles.action}>
          {user ? <Button label="Log out" variant="outline" danger onPress={() => setLoggingOut(true)} /> : <Button label="Log in" onPress={() => router.push('/login')} />}
        </View>
        <Text style={[styles.version, { color: theme.faint }]}>
          {APP_NAME} v{Constants.expoConfig?.version ?? '1.0.0'} · Made in India
        </Text>
      </ScrollView>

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
  card: { padding: 14, borderRadius: 18, borderWidth: 1 },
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
