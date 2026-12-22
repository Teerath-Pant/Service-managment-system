import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, LinearTransition, ZoomIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ChevronDown, ChevronRight, Headphones, Mail, Phone, type LucideIcon } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { SUPPORT_EMAIL, SUPPORT_PHONE } from '@/constants/app';
import { useTheme } from '@/lib/shared/use-theme';
import { useSessionUser } from '@/lib/shared/auth-client';
import { TICKET_LABEL, useMyTickets } from '@/lib/shared/support';
import { shortDate } from '@/lib/shared/format';

const FAQS = [
  { q: 'How do I reschedule a booking?', a: 'Open Bookings, tap the booking and choose Reschedule. Pick a new day and time; your professional is told straight away.' },
  { q: 'Can I cancel, and will I get a refund?', a: 'Yes. Cancel from the booking page. If you paid online, the full amount goes back to the same UPI or card in 3 to 5 working days.' },
  { q: 'Are the professionals verified?', a: 'Every professional passes an ID and background check and is trained before their first job. You see their rating before you book.' },
  { q: 'What if I’m not happy with the work?', a: 'Tell us within 48 hours from the booking page. We send someone to redo it for free, or refund you.' },
  { q: 'How do I use a promo code?', a: 'Enter it in the cart under Apply a coupon. The saving shows in the bill before you pay.' },
  { q: 'How do I change my mobile number?', a: 'Go to Account, tap your name and edit the number. We send an OTP to the new number to confirm it.' },
];

/** Contact options and answers to common questions. */
export default function HelpScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<number | null>(null);
  const { user, role } = useSessionUser();
  // Customers reach their tickets from each booking; partners have no booking page, so they see them here.
  const showTickets = !!user && role === 'partner';
  const ticketList = useMyTickets(showTickets);
  const tickets = ticketList.data?.items ?? [];
  const contacts: { icon: LucideIcon; title: string; note: string; url: string }[] = [
    { icon: Phone, title: 'Call us', note: '8 AM to 10 PM, every day', url: `tel:${SUPPORT_PHONE}` },
    { icon: Mail, title: 'Email us', note: 'Reply within a day', url: `mailto:${SUPPORT_EMAIL}` },
  ];
  const card = [styles.card, { backgroundColor: theme.field }];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      {/* Warm orange wash behind the headset, fading into the page. */}
      <LinearGradient colors={[theme.brandSoft, theme.bg]} style={[styles.wash, { height: insets.top + 320 }]} pointerEvents="none" />
      <ScreenHeader title="Help & support" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <HeroIcon />
          <Animated.Text entering={FadeInDown.delay(200).duration(400)} role="heading" style={[styles.hello, { color: theme.fg }]}>
            How can we help?
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(260).duration(400)} style={[styles.sub, { color: theme.muted }]}>
            Talk to our team, or find a quick answer below.
          </Animated.Text>
        </View>

        <View style={styles.contacts}>
          {contacts.map(({ icon: Icon, title, note, url }, i) => (
            <Animated.View key={title} entering={FadeInDown.delay(320 + i * 60).duration(400)} style={styles.flex}>
              <Tap label={`${title}, ${note}`} onPress={() => Linking.openURL(url)} to={0.96}>
                <View style={[styles.contact, { backgroundColor: theme.field }]}>
                  <View style={[styles.icon, { backgroundColor: theme.primary }]}>
                    <Icon size={18} color={theme.onPrimary} strokeWidth={2.2} />
                  </View>
                  <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
                  <Text style={[styles.note, { color: theme.muted }]}>{note}</Text>
                </View>
              </Tap>
            </Animated.View>
          ))}
        </View>

        {showTickets ? (
          <Animated.View entering={FadeInDown.delay(480).duration(400)} style={card}>
            <View style={styles.cardHead}>
              <Text style={[styles.kicker, { color: theme.muted }]}>YOUR TICKETS</Text>
              <Text role="link" onPress={() => router.push('/support/new')} style={[styles.link, { color: theme.brandInk }]}>
                Raise a ticket
              </Text>
            </View>
            {ticketList.isLoading ? (
              <Skeleton style={styles.ticketSkeleton}>
                <Bone w="60%" h={14} inset />
                <Bone w="35%" h={11} inset />
              </Skeleton>
            ) : tickets.length ? (
              tickets.map((t, i) => (
                <Tap key={t.id} label={`${t.subject}, ${TICKET_LABEL[t.status]}`} role="link" onPress={() => router.push({ pathname: '/support/[id]', params: { id: t.id } })} to={0.98}>
                  {i ? <View style={[styles.divider, { backgroundColor: theme.bg }]} /> : null}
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
              ))
            ) : (
              <Text style={[styles.note, styles.empty, { color: theme.muted }]}>No tickets yet. Raise one and our team replies here.</Text>
            )}
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInDown.delay(520).duration(400)} style={card}>
          <Text style={[styles.kicker, styles.cardHead, { color: theme.muted }]}>COMMON QUESTIONS</Text>
          {FAQS.map((f, i) => (
            <Faq key={f.q} q={f.q} a={f.a} first={i === 0} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </Animated.View>

        <Animated.Text entering={FadeIn.delay(600)} style={[styles.footnote, { color: theme.faint }]}>
          Still stuck? Call us any time between 8 AM and 10 PM.
        </Animated.Text>
      </ScrollView>
    </View>
  );
}

/** Orange headset that springs in, with two rings rippling outward. */
function HeroIcon() {
  const theme = useTheme();
  return (
    <View style={styles.heroIcon}>
      <Ripple delay={300} color={theme.brand} />
      <Ripple delay={1100} color={theme.brand} />
      <Animated.View entering={ZoomIn.springify().damping(12).stiffness(170)} style={[styles.circle, { backgroundColor: theme.brand }]}>
        <Headphones size={32} color={common.white} strokeWidth={2.2} />
      </Animated.View>
    </View>
  );
}

function Ripple({ delay, color }: { delay: number; color: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.cubic) }), -1)));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({ opacity: 0.35 * (1 - t.get()), transform: [{ scale: 1 + t.get() * 0.8 }] }));
  return <Animated.View style={[styles.circle, styles.ripple, { borderColor: color }, style]} />;
}

function Faq({ q, a, first, open, onToggle }: { q: string; a: string; first: boolean; open: boolean; onToggle: () => void }) {
  const theme = useTheme();
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: withTiming(open ? '180deg' : '0deg', { duration: 220 }) }] }));
  return (
    <Animated.View layout={LinearTransition.duration(220)}>
      {first ? null : <View style={[styles.divider, { backgroundColor: theme.bg }]} />}
      <Pressable role="button" aria-expanded={open} aria-label={q} onPress={onToggle} style={({ pressed }) => [styles.question, { opacity: pressed ? 0.6 : 1 }]}>
        <Text style={[styles.q, { color: theme.fg }]}>{q}</Text>
        <Animated.View style={[styles.chevron, { backgroundColor: open ? theme.bg : 'transparent' }, arrow]}>
          <ChevronDown size={17} color={open ? theme.fg : theme.muted} strokeWidth={2.4} />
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

const ICON = 72;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  wash: { position: 'absolute', top: 0, left: 0, right: 0 },
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 12 },
  hero: { alignItems: 'center', paddingBottom: 12 },
  heroIcon: { width: ICON * 2, height: ICON * 2, alignItems: 'center', justifyContent: 'center', marginTop: -8 },
  circle: { width: ICON, height: ICON, borderRadius: ICON / 2, alignItems: 'center', justifyContent: 'center' },
  ripple: { position: 'absolute', borderWidth: 2 },
  hello: { fontSize: 27, fontWeight: '800', letterSpacing: -0.9, marginTop: -10 },
  sub: { fontSize: 14.5, lineHeight: 21, marginTop: 6, textAlign: 'center', maxWidth: 290 },
  contacts: { flexDirection: 'row', gap: 10 },
  contact: { borderRadius: 18, padding: 16 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2 },
  note: { fontSize: 12.5, lineHeight: 17, marginTop: 3 },
  card: { borderRadius: 18, paddingHorizontal: 16, paddingTop: 16, overflow: 'hidden' },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  kicker: { fontSize: 11.5, fontWeight: '700', letterSpacing: 0.8 },
  link: { fontSize: 13.5, fontWeight: '700' },
  empty: { paddingVertical: 14 },
  ticketSkeleton: { gap: 8, paddingVertical: 14 },
  divider: { height: 1 },
  question: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 },
  q: { flex: 1, fontSize: 14.5, fontWeight: '600', lineHeight: 20, letterSpacing: -0.1 },
  chevron: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  a: { fontSize: 13.5, lineHeight: 21, paddingBottom: 16, paddingRight: 28, marginTop: -4 },
  footnote: { fontSize: 12.5, textAlign: 'center', marginTop: 8 },
});
