import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { SendHorizontal } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { useTheme } from '@/lib/shared/use-theme';
import { useSessionUser } from '@/lib/shared/auth-client';
import { TICKET_LABEL, useCloseTicket, useReplyTicket, useTicket } from '@/lib/shared/support';
import { shortDate } from '@/lib/shared/format';

/** One ticket: the first message, the thread with support, a reply box and Close. */
export default function TicketScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useSessionUser();
  const ticket = useTicket(id);
  const reply = useReplyTicket();
  const close = useCloseTicket();
  const [message, setMessage] = useState('');
  const t = ticket.data;

  if (ticket.isError) return <Redirect href="/help" />;
  const open = t && t.status !== 'closed';

  const send = () =>
    reply.mutate(
      { ticketId: id, message: message.trim() },
      {
        onSuccess: () => {
          setMessage('');
          void ticket.refetch();
        },
      },
    );

  const bubble = (mine: boolean, who: string, text: string, at: Date, key: string) => (
    <View key={key} style={[styles.bubble, mine ? styles.mine : styles.theirs, { backgroundColor: mine ? theme.primary : theme.surface, borderColor: theme.line }]}>
      {mine ? null : <Text style={[styles.who, { color: theme.muted }]}>{who}</Text>}
      <Text style={[styles.text, { color: mine ? theme.onPrimary : theme.fg }]}>{text}</Text>
      <Text style={[styles.at, { color: mine ? theme.onPrimary : theme.muted }]}>
        {shortDate(new Date(at).getTime())}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader
        title="Ticket"
        right={
          open ? (
            <Pressable role="button" aria-label="Close ticket" hitSlop={10} onPress={() => close.mutate({ id })} style={styles.close}>
              <Text style={[styles.closeText, { color: theme.fg }]}>Close</Text>
            </Pressable>
          ) : undefined
        }
      />
      {!t ? (
        <ActivityIndicator style={styles.loading} color={theme.muted} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.subject, { color: theme.fg }]}>{t.subject}</Text>
          <Text style={[styles.meta, { color: theme.muted }]}>
            {TICKET_LABEL[t.status]}
            {t.bookingNumber ? ` · Booking #${t.bookingNumber}` : ''}
          </Text>
          {bubble(true, 'You', t.description, t.createdAt, 'first')}
          {t.messages.map((m) => bubble(m.senderId === user?.id, m.senderRole === 'admin' ? 'Support' : m.senderName, m.message, m.createdAt, m.id))}
        </ScrollView>
      )}
      {open ? (
        <View style={[styles.composer, { borderColor: theme.line, backgroundColor: theme.bg }]}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Write a reply"
            placeholderTextColor={theme.faint}
            multiline
            maxLength={5000}
            style={[styles.input, { color: theme.fg, backgroundColor: theme.field }]}
          />
          <Pressable
            role="button"
            aria-label="Send reply"
            disabled={!message.trim() || reply.isPending}
            onPress={send}
            style={[styles.send, { backgroundColor: theme.primary, opacity: message.trim() ? 1 : 0.4 }]}
          >
            <SendHorizontal size={18} color={theme.onPrimary} strokeWidth={2.2} />
          </Pressable>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { marginTop: 40 },
  content: { padding: 16, paddingTop: 4, gap: 10 },
  subject: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  meta: { fontSize: 13, marginBottom: 6 },
  bubble: { maxWidth: '85%', borderRadius: 16, padding: 12, borderWidth: StyleSheet.hairlineWidth, gap: 4 },
  mine: { alignSelf: 'flex-end' },
  theirs: { alignSelf: 'flex-start' },
  who: { fontSize: 12, fontWeight: '700' },
  text: { fontSize: 14.5, lineHeight: 20 },
  at: { fontSize: 11, opacity: 0.8 },
  close: { height: 40, justifyContent: 'center', paddingHorizontal: 4 },
  closeText: { fontSize: 14, fontWeight: '700' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 12, paddingBottom: 24, borderTopWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15 },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
