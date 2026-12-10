import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Segmented } from '@/components/shared/ui/segmented';
import { APP_NAME, SUPPORT_EMAIL } from '@/constants/app';
import { useTheme } from '@/lib/shared/use-theme';

type Tab = 'privacy' | 'terms';
const TABS = [
  { key: 'privacy' as const, label: 'Privacy' },
  { key: 'terms' as const, label: 'Terms' },
];

// ponytail: sample wording to show the layout; replace with your lawyer-approved policy and terms before launch.
const DOCS: Record<Tab, { title: string; body: string }[]> = {
  privacy: [
    { title: 'What we collect', body: 'Your name, mobile number, email, addresses, booking history and the notes you add for professionals.' },
    { title: 'Why we use it', body: 'To book and run your services, send updates and invoices, and keep the app safe. We don’t sell your data.' },
    { title: 'Who sees it', body: 'The professional assigned to your booking sees your name, address and notes. Payment partners handle payments; we never store card numbers.' },
    { title: 'Your choices', body: 'Edit your details in Edit profile, turn WhatsApp updates on or off, or delete your account at any time.' },
  ],
  terms: [
    { title: 'Bookings', body: `${APP_NAME} connects you with independent, verified professionals. Prices are shown before you book.` },
    { title: 'Cancellations', body: 'You can cancel or reschedule from the booking page. Late cancellations may carry a small fee, shown before you confirm.' },
    { title: 'Payments', body: 'Pay online at checkout or after the service. Refunds go back to the original payment method.' },
    { title: 'Service quality', body: 'If the work isn’t right, report it within 48 hours and we will redo it or refund you.' },
  ],
};

/** Privacy policy and terms of service. */
export default function LegalScreen() {
  const theme = useTheme();
  const [tab, setTab] = useState<Tab>('privacy');

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Privacy & terms" />
      <View style={styles.switch}>
        <Segmented options={TABS} value={tab} onChange={setTab} label="Document" />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View key={tab} entering={FadeIn.duration(250)} style={styles.sections}>
          {DOCS[tab].map((s, i) => (
            <View key={s.title} style={styles.section}>
              <Text style={[styles.title, { color: theme.fg }]}>
                {i + 1}. {s.title}
              </Text>
              <Text style={[styles.body, { color: theme.muted }]}>{s.body}</Text>
            </View>
          ))}
        </Animated.View>
        <Text style={[styles.foot, { color: theme.faint }]}>Questions? Write to {SUPPORT_EMAIL}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  switch: { paddingHorizontal: 16, paddingBottom: 6 },
  content: { padding: 16, gap: 20 },
  sections: { gap: 18 },
  section: { gap: 4 },
  title: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  body: { fontSize: 14.5, lineHeight: 21 },
  foot: { fontSize: 12.5, textAlign: 'center' },
});
