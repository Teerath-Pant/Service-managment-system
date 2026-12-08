import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import { useSessionUser } from '@/lib/auth-client';
import { useAppStore } from '@/store/app-store';

// ponytail: placeholder until the partner screens (assignments, KYC, services) are built.
export default function PartnerHome() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useSessionUser();
  const { signOut } = useAppStore();

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }]}>
      <Text style={[styles.title, { color: theme.fg }]}>Hi {user?.name.split(' ')[0] ?? 'partner'}</Text>
      <Text style={[styles.note, { color: theme.muted }]}>Partner dashboard is coming next.</Text>
      <View style={styles.spacer} />
      <Button label="Log out" variant="outline" danger onPress={() => void signOut().then(() => router.replace('/login'))} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20 },
  title: { fontSize: 27, fontWeight: '800', letterSpacing: -0.9 },
  note: { fontSize: 15, marginTop: 8 },
  spacer: { flex: 1 },
});
