import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

type Props = { value: string; onChange: (code: string) => void; length: number };

/**
 * One box per digit. A single invisible input sits on top, so typing, pasting and
 * SMS autofill (iOS one-time-code, Android sms-otp) all work as one field.
 */
export function OtpInput({ value, onChange, length }: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(true);
  const active = Math.min(value.length, length - 1);

  return (
    <View style={styles.row}>
      {Array.from({ length }, (_, i) => {
        const digit = value[i];
        const current = focused && i === active;
        return (
          <View key={i} style={[styles.box, { backgroundColor: theme.field, borderColor: current ? theme.primary : theme.field }]}>
            {digit ? (
              <Animated.Text key={digit} entering={ZoomIn.duration(140)} style={[styles.digit, { color: theme.fg }]}>
                {digit}
              </Animated.Text>
            ) : null}
          </View>
        );
      })}
      <TextInput
        value={value}
        onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        caretHidden
        aria-label={`${length}-digit verification code`}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  box: { flex: 1, maxWidth: 72, height: 64, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 26, fontWeight: '700', fontVariant: ['tabular-nums'] },
  // Nearly invisible but still focusable and tappable; fully transparent inputs can lose SMS autofill on iOS.
  input: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.011, color: 'transparent' },
});
