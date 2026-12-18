import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { SendHorizontal } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { TicketSkeleton } from '@/components/common/screen-skeletons';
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

  // The opening message first, then the thread; newest first, because the list is inverted.
  const thread: Line[] = t
    ? [
        { id: 'first', mine: true, who: 'You', text: t.description, at: t.createdAt },
        ...t.messages.map((m) => ({
          id: m.id,
          mine: m.senderId === user?.id,
          who: m.senderRole === 'admin' ? 'Support' : m.senderName,
          text: m.message,
          at: m.createdAt,
        })),
      ].reverse()
    : [];

  const bubble = ({ item: { mine, who, text, at } }: { item: Line }) => (
    <View style={[styles.bubble, mine ? styles.mine : styles.theirs, { backgroundColor: mine ? theme.primary : theme.surface, borderColor: theme.line }]}>
      {mine ? null : <Text style={[styles.who, { color: theme.muted }]}>{who}</Text>}
      <Text style={[styles.text, { color: mine ? theme.onPrimary : theme.fg }]}>{text}</Text>
      <Text style={[styles.at, { color: mine ? theme.onPrimary : theme.muted }]}>
        {shortDate(new Date(at).getTime())}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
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
        <TicketSkeleton />
      ) : (
        // Inverted, chat style: opens at the newest message and only the bubbles near the screen are built.
        // Inverted flips the list, so the footer shows on top and the padding sides swap.
        <FlatList
          inverted
          data={thread}
          keyExtractor={(m) => m.id}
          renderItem={bubble}
          ItemSeparatorComponent={Gap}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={
            <View style={styles.head}>
              <Text style={[styles.subject, { color: theme.fg }]}>{t.subject}</Text>
              <Text style={[styles.meta, { color: theme.muted }]}>
                {TICKET_LABEL[t.status]}
                {t.bookingNumber ? ` · Booking #${t.bookingNumber}` : ''}
              </Text>
            </View>
          }
        />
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
  // Flipped by `inverted`: paddingTop is the bottom on screen, and flex-end keeps a short thread at the top.
  content: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  head: { marginBottom: 16 },
  gap: { height: 10 },
  subject: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  meta: { fontSize: 13, marginTop: 10 },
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

type Line = { id: string; mine: boolean; who: string; text: string; at: Date };

/** Space between bubbles. */
const Gap = () => <View style={styles.gap} />;
