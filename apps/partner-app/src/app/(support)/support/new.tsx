import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { router, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';

import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { useCreateTicket } from '@/lib/shared/support';

/** Raise a ticket; opened with ?bookingId= from a booking to tie it to that job. */
export default function NewTicketScreen() {
  const theme = useTheme();
  const { bookingId, booking } = useLocalSearchParams<{ bookingId?: string; booking?: string }>();
  const create = useCreateTicket();
  const [subject, setSubject] = useState(booking ? `Booking #${booking}` : '');
  const [description, setDescription] = useState('');
  const valid = subject.trim().length > 0 && description.trim().length > 0;

  const submit = () =>
    create.mutate(
      { subject: subject.trim(), description: description.trim(), bookingId: bookingId || undefined },
      {
        onSuccess: (t) => {
          toast.success('Ticket raised', { description: 'Our team usually replies within a day.' });
          router.replace({ pathname: '/support/[id]', params: { id: t.id } });
        },
      },
    );

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Raise a ticket" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        {booking ? <Text style={[styles.note, { color: theme.muted }]}>About booking #{booking}</Text> : null}
        <TextField label="Subject" placeholder="What is it about?" value={subject} onChangeText={setSubject} maxLength={200} autoFocus />
        <TextField label="Describe the problem" placeholder="Tell us what happened" value={description} onChangeText={setDescription} multiline maxLength={5000} />
      </ScrollView>
      <BottomBar>
        <View style={styles.flex}>
          <Button label="Send" onPress={submit} disabled={!valid} loading={create.isPending} />
        </View>
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 14 },
  note: { fontSize: 13.5, fontWeight: '600' },
});
