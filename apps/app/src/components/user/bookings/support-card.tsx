import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { router } from 'expo-router';
import { ChevronRight, Headphones, MessageCircle } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { shortDate } from '@/lib/shared/format';
import { TICKET_LABEL, type Ticket, type TicketStatus } from '@/lib/shared/support';

const isActive = (s: TicketStatus) => s === 'open' || s === 'in_progress';

/**
 * Help for one booking: its support chats (an open one shows a live dot) and, while none is open,
 * a way to start one. Orange for chats, green for help, a coloured pill per ticket status.
 */
export function SupportCard({ bookingId, bookingNumber, tickets }: { bookingId: string; bookingNumber: string; tickets: Ticket[] }) {
  const theme = useTheme();
  const open = tickets.some((t) => isActive(t.status));
  const pill: Record<TicketStatus, { bg: string; fg: string }> = {
    open: { bg: theme.warnSoft, fg: theme.warn },
    in_progress: { bg: theme.goodSoft, fg: theme.good },
    resolved: { bg: theme.doneSoft, fg: theme.done },
    closed: { bg: theme.surface, fg: theme.muted },
  };

  return (
    <Animated.View entering={FadeInDown.delay(120).duration(380)} style={[styles.card, { backgroundColor: theme.field }]}>
      <Text style={[styles.kicker, { color: theme.muted }]}>HELP WITH THIS BOOKING</Text>

      {tickets.map((t, i) => {
        const active = isActive(t.status);
        return (
          <Animated.View key={t.id} entering={FadeInDown.delay(180 + i * 60).duration(340)}>
            {i ? <View style={[styles.rule, { backgroundColor: theme.line }]} /> : null}
            <Tap label={`Support chat, ${TICKET_LABEL[t.status]}`} role="link" onPress={() => router.push({ pathname: '/support/[id]', params: { id: t.id } })} to={0.98}>
              <View style={styles.row}>
                <View style={[styles.tile, { backgroundColor: active ? theme.brandSoft : theme.surface }]}>
                  <MessageCircle size={20} color={active ? theme.brand : theme.muted} strokeWidth={2.2} />
                  {active ? <LiveDot color={theme.good} ring={theme.field} /> : null}
                </View>
                <View style={styles.flex}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.title, { color: theme.fg }]}>Support chat</Text>
                    <View style={[styles.pill, { backgroundColor: pill[t.status].bg }]}>
                      <Text style={[styles.pillText, { color: pill[t.status].fg }]}>{TICKET_LABEL[t.status]}</Text>
                    </View>
                  </View>
                  <Text style={[styles.note, { color: theme.muted }]}>
                    {active ? 'Tap to continue the chat' : 'Updated'} · {shortDate(new Date(t.updatedAt).getTime())}
                  </Text>
                </View>
                <ChevronRight size={18} color={theme.faint} strokeWidth={2.4} />
              </View>
            </Tap>
          </Animated.View>
        );
      })}

      {open ? null : (
        <Animated.View entering={FadeInDown.delay(180 + tickets.length * 60).duration(340)}>
          {tickets.length ? <View style={[styles.rule, { backgroundColor: theme.line }]} /> : null}
          <Tap label="Need help with this booking?" role="link" onPress={() => router.push({ pathname: '/support/new', params: { bookingId, booking: bookingNumber } })} to={0.98}>
            <View style={styles.row}>
              <View style={[styles.tile, { backgroundColor: theme.goodSoft }]}>
                <Headphones size={20} color={theme.good} strokeWidth={2.2} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.title, { color: theme.fg }]}>Need help with this booking?</Text>
                <Text style={[styles.note, { color: theme.muted }]}>Chat with our team · replies within a day</Text>
              </View>
              <ChevronRight size={18} color={theme.faint} strokeWidth={2.4} />
            </View>
          </Tap>
        </Animated.View>
      )}
    </Animated.View>
  );
}

/** Green "live" dot on an open chat, with a soft pulse. */
function LiveDot({ color, ring }: { color: string; ring: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1));
  }, [t]);
  const halo = useAnimatedStyle(() => ({ opacity: 0.5 * (1 - t.get()), transform: [{ scale: 1 + 1.2 * t.get() }] }));
  return (
    <View style={styles.live}>
      <Animated.View style={[styles.liveDot, { backgroundColor: color }, halo]} />
      <View style={[styles.liveDot, { backgroundColor: color, borderColor: ring, borderWidth: 2 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 4, marginTop: 4 },
  kicker: { fontSize: 11.5, fontWeight: '700', letterSpacing: 0.8, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rule: { height: StyleSheet.hairlineWidth, marginLeft: 54 },
  tile: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 14.5, fontWeight: '700', flexShrink: 1 },
  note: { fontSize: 12.5, marginTop: 3 },
  pill: { height: 20, paddingHorizontal: 8, borderRadius: 10, justifyContent: 'center' },
  pillText: { fontSize: 11, fontWeight: '800' },
  live: { position: 'absolute', top: -3, right: -3, width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  liveDot: { position: 'absolute', width: 14, height: 14, borderRadius: 7 },
});
