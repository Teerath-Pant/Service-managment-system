import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { router } from 'expo-router';
import { ChevronDown, ChevronRight, Mail, Phone, type LucideIcon } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { SUPPORT_EMAIL, SUPPORT_PHONE } from '@/constants/app';
import { useTheme } from '@/lib/shared/use-theme';
import { useSessionUser } from '@/lib/shared/auth-client';
import { TICKET_LABEL, useMyTickets } from '@/lib/shared/support';
import { shortDate } from '@/lib/shared/format';

const FAQS = [
  { q: 'How do I reschedule a booking?', a: 'Open Bookings, tap the booking and choose Reschedule. Pick a new day and time; your professional is told straight away.' },
  { q: 'Can I cancel, and will I get a refund?', a: 'Yes. Cancel from the booking page. If you paid online, the full amount goes back to the same UPI or card in 3 to 5 working days.' },
  { q: 'How does pay after service work?', a: 'Choose Pay after service at checkout. Once the job is done, pay the professional by cash or UPI. You get the invoice by email.' },
  { q: 'Are the professionals verified?', a: 'Every professional passes an ID and background check and is trained before their first job. You see their rating before you book.' },
  { q: 'What if I’m not happy with the work?', a: 'Tell us within 48 hours from the booking page. We send someone to redo it for free, or refund you.' },
  { q: 'How do I use a promo code?', a: 'Enter it in the cart under Apply a coupon. The saving shows in the bill before you pay.' },
  { q: 'How do I change my mobile number?', a: 'Go to Account, tap your name and edit the number. We send an OTP to the new number to confirm it.' },
];

/** Contact options and answers to common questions. */
export default function HelpScreen() {
  const theme = useTheme();
  const [open, setOpen] = useState<number | null>(null);
  const { user } = useSessionUser();
  const tickets = useMyTickets(!!user).data?.items ?? [];
  const contacts: { icon: LucideIcon; title: string; note: string; url: string }[] = [
    { icon: Phone, title: 'Call us', note: '8 AM to 10 PM, every day', url: `tel:${SUPPORT_PHONE}` },
    { icon: Mail, title: 'Email us', note: 'Reply within a day', url: `mailto:${SUPPORT_EMAIL}` },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Help & support" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.contacts}>
          {contacts.map(({ icon: Icon, title, note, url }) => (
            <Tap key={title} label={`${title}, ${note}`} onPress={() => Linking.openURL(url)} style={styles.flex} to={0.96}>
              <View style={[styles.contact, { backgroundColor: theme.surface, borderColor: theme.line }]}>
                <View style={[styles.icon, { backgroundColor: theme.primary }]}>
                  <Icon size={18} color={theme.onPrimary} strokeWidth={2.2} />
                </View>
                <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>{note}</Text>
              </View>
            </Tap>
          ))}
        </View>

        {user ? (
          <>
            <View style={styles.headRow}>
              <Text style={[styles.heading, { color: theme.fg }]}>Your tickets</Text>
              <Text role="link" onPress={() => router.push('/support/new')} style={[styles.link, { color: theme.fg }]}>
                Raise a ticket
              </Text>
            </View>
            {tickets.length ? (
              <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
                {tickets.map((t, i) => (
                  <Tap key={t.id} label={`${t.subject}, ${TICKET_LABEL[t.status]}`} role="link" onPress={() => router.push({ pathname: '/support/[id]', params: { id: t.id } })} to={0.98}>
                    {i ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
                    <View style={styles.question}>
                      <View style={styles.flex}>
                        <Text numberOfLines={1} style={[styles.q, { color: theme.fg }]}>
                          {t.subject}
                        </Text>
                        <Text style={[styles.note, { color: theme.muted }]}>
                          {TICKET_LABEL[t.status]} · {shortDate(new Date(t.updatedAt).getTime())}
                        </Text>
                      </View>
                      <ChevronRight size={18} color={theme.faint} strokeWidth={2.4} />
                    </View>
                  </Tap>
                ))}
              </View>
            ) : (
              <Text style={[styles.note, { color: theme.muted }]}>No tickets yet. Raise one and our team replies here.</Text>
            )}
          </>
        ) : null}

        <Text style={[styles.heading, { color: theme.fg }]}>Common questions</Text>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          {FAQS.map((f, i) => (
            <Faq key={f.q} q={f.q} a={f.a} first={i === 0} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Faq({ q, a, first, open, onToggle }: { q: string; a: string; first: boolean; open: boolean; onToggle: () => void }) {
  const theme = useTheme();
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: withTiming(open ? '180deg' : '0deg', { duration: 220 }) }] }));
  return (
    <Animated.View layout={LinearTransition.duration(220)}>
      {first ? null : <View style={[styles.divider, { backgroundColor: theme.line }]} />}
      <Pressable role="button" aria-expanded={open} aria-label={q} onPress={onToggle} style={styles.question}>
        <Text style={[styles.q, { color: theme.fg }]}>{q}</Text>
        <Animated.View style={arrow}>
          <ChevronDown size={18} color={theme.muted} strokeWidth={2.4} />
        </Animated.View>
      </Pressable>
      {open ? (
        <Animated.Text entering={FadeIn.duration(220)} style={[styles.a, { color: theme.muted }]}>
          {a}
        </Animated.Text>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 14 },
  contacts: { flexDirection: 'row', gap: 10 },
  contact: { borderRadius: 18, borderWidth: 1, padding: 14 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontSize: 15, fontWeight: '700' },
  note: { fontSize: 12.5, marginTop: 2 },
  heading: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, marginTop: 6 },
  headRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  link: { fontSize: 14, fontWeight: '700' },
  card: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 14, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth },
  question: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15 },
  q: { flex: 1, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  a: { fontSize: 14, lineHeight: 20, paddingBottom: 15, paddingRight: 24 },
});
