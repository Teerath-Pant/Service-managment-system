import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { toast } from 'sonner-native';

import { Button } from '@/components/shared/ui/button';
import { useTheme } from '@/lib/shared/use-theme';
import { useResendStartOtp, type StartOtpStatus } from '@/lib/partner';

/** Same length the server expects (packages/shared/src/start-otp.ts). */
export const START_CODE_LENGTH = 6;

/** Seconds from now until `date`, counting down once a second; 0 when there is none or it has passed. */
function useCountdown(date: Date | null) {
  const [now, setNow] = useState(() => Date.now());
  const target = date ? new Date(date).getTime() : 0;
  useEffect(() => {
    if (target <= Date.now()) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [target]);
  return Math.max(0, Math.ceil((target - now) / 1000));
}

type Props = { bookingId: string; status: StartOtpStatus; code: string; onChange: (code: string) => void };

/**
 * Asks the partner for the code the customer was sent when the partner arrived. Shown only while the server
 * wants one. If none went out yet (the arrival was marked before the feature was on) the first button sends it.
 */
export function StartCode({ bookingId, status, code, onChange }: Props) {
  const theme = useTheme();
  const resend = useResendStartOtp();
  const wait = useCountdown(status.resendAvailableAt);
  const locked = status.sent && status.attemptsLeft === 0;
  const send = () => resend.mutate({ bookingId }, { onSuccess: () => toast.success('Code sent to the customer') });

  if (!status.sent) {
    return (
      <View style={styles.wrap}>
        <Text style={[styles.note, { color: theme.muted }]}>The customer gets a {START_CODE_LENGTH}-digit code. Ask them for it to start the job.</Text>
        <Button label="Send code to customer" onPress={send} loading={resend.isPending} small />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={[styles.note, { color: theme.muted }]}>Ask the customer for the {START_CODE_LENGTH}-digit code they received, and enter it here.</Text>

      {/* One hidden field takes the digits; the boxes only show them. */}
      <View style={styles.boxes}>
        {Array.from({ length: START_CODE_LENGTH }, (_, i) => {
          const on = i === Math.min(code.length, START_CODE_LENGTH - 1);
          return (
            <View key={i} style={[styles.box, { backgroundColor: theme.field, borderColor: on && !locked ? theme.primary : 'transparent' }]}>
              <Text style={[styles.digit, { color: theme.fg }]}>{code[i] ?? ''}</Text>
            </View>
          );
        })}
        <TextInput
          value={code}
          onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, START_CODE_LENGTH))}
          keyboardType="number-pad"
          maxLength={START_CODE_LENGTH}
          editable={!locked}
          caretHidden
          aria-label="Start code"
          style={styles.input}
        />
      </View>

      {locked ? (
        <Text style={[styles.warn, { color: theme.danger }]}>Too many wrong codes. Ask for a new one.</Text>
      ) : status.attemptsLeft < 5 ? (
        <Text style={[styles.warn, { color: theme.warn }]}>{status.attemptsLeft} {status.attemptsLeft === 1 ? 'try' : 'tries'} left on this code.</Text>
      ) : null}

      {status.resendsLeft > 0 ? (
        <Text
          role="button"
          onPress={wait > 0 || resend.isPending ? undefined : send}
          style={[styles.resend, { color: wait > 0 || resend.isPending ? theme.faint : theme.icon }]}
        >
          {wait > 0 ? `Send a new code in ${wait}s` : 'Send a new code'}
        </Text>
      ) : (
        <Text style={[styles.note, { color: theme.muted }]}>No more codes can be sent for this job. Contact support.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  note: { fontSize: 13.5, lineHeight: 19 },
  boxes: { flexDirection: 'row', gap: 8 },
  box: { flex: 1, height: 54, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  // Over the boxes and see-through: a tap anywhere on them opens the keyboard.
  input: { ...StyleSheet.absoluteFill, opacity: 0.02, fontSize: 1 },
  warn: { fontSize: 13, fontWeight: '600' },
  resend: { fontSize: 13.5, fontWeight: '700', alignSelf: 'flex-start' },
});
