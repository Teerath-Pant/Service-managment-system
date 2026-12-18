import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import * as Linking from 'expo-linking';
import { toast } from 'sonner-native';

import { Button } from '@/components/shared/ui/button';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { authClient } from '@/lib/shared/auth-client';
import { AuthShell } from '@/components/shared/auth/auth-shell';
import { isValidEmail } from '@/components/shared/auth/validation';

/** Emails a reset link; the link opens /reset-password in this app with the token. */
export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const valid = isValidEmail(email.trim());

  const submit = async () => {
    setLoading(true);
    const { error } = await authClient.requestPasswordReset({ email: email.trim(), redirectTo: Linking.createURL('/reset-password') });
    setLoading(false);
    if (error) return toast.error(error.message ?? 'Could not send the link');
    setSent(true);
  };

  return (
    <AuthShell
      back
      title="Forgot password?"
      subtitle="We’ll email you a link to set a new one."
      footer={<Button label={sent ? 'Send again' : 'Send reset link'} onPress={submit} disabled={!valid} loading={loading} />}
    >
      <TextField
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus
      />
      {sent ? <Text style={[styles.note, { color: theme.muted }]}>If an account uses this email, the link is on its way. Open it on this phone.</Text> : null}
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 13.5, lineHeight: 19 },
});
