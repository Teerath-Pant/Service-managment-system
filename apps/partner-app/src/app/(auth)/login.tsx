import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { toast } from 'sonner-native';

import { Button } from '@/components/shared/ui/button';
import { FormScrollView } from '@/components/shared/ui/form-scroll-view';
import { Logo } from '@/components/shared/ui/logo';
import { TextField } from '@/components/shared/ui/text-field';
import { APP_NAME } from '@/constants/app';
import { useTheme } from '@/lib/shared/use-theme';
import { authClient, useSessionUser } from '@/lib/shared/auth-client';

import { isValidEmail, MIN_PASSWORD } from '@/components/shared/auth/validation';

export default function LoginScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { refetch } = useSessionUser();
  const valid = isValidEmail(email.trim()) && password.length >= MIN_PASSWORD;

  const submit = async () => {
    setLoading(true);
    const { data, error } = await authClient.signIn.email({ email: email.trim(), password });
    setLoading(false);
    if (error) return toast.error(error.message ?? 'Could not log in');

    // This app is for partners only: customers use the OdyNow app, admins the web panel.
    if (data.user.role !== 'partner') {
      await authClient.signOut();
      return toast.error('This app is for OdyNow partners', { description: data.user.role === 'admin' ? 'Admins use the web panel.' : 'Customers book services in the OdyNow app.' });
    }
    // Wait for the app's session to hold the new account, else the partner area
    // still sees the old one (or none) and bounces back here until a reload.
    await refetch();
    // After a log out the login screen is the whole stack: nothing to dismiss.
    if (router.canDismiss()) router.dismissAll();
    router.replace('/partner');
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      <FormScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.brandRow}>
          <Logo height={26} />
        </View>

        <Text role="heading" style={[styles.title, { color: theme.fg }]}>
          Log in to your partner account
        </Text>
        <Text style={[styles.subtitle, { color: theme.muted }]}>Welcome back. Enter your details to continue.</Text>

        <View style={styles.form}>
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
            returnKeyType="next"
          />
          <TextField
            label="Password"
            placeholder="Your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="password"
            autoComplete="current-password"
            returnKeyType="done"
            onSubmitEditing={() => valid && submit()}
          />
          <Text role="link" onPress={() => router.push('/forgot-password')} style={[styles.forgot, { color: theme.icon }]}>
            Forgot password?
          </Text>
          <Button label="Log in" onPress={submit} disabled={!valid} loading={loading} />
        </View>

        <View style={styles.foot}>
          <Text style={[styles.switch, { color: theme.muted }]}>
            New to {APP_NAME} Partner?{' '}
            <Text role="link" onPress={() => router.push('/partner-signup')} style={[styles.link, { color: theme.fg }]}>
              Create an account
            </Text>
          </Text>
          <Text style={[styles.terms, { color: theme.faint }]}>By continuing you agree to our Terms of Service and Privacy Policy.</Text>
        </View>
      </FormScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 40 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.8 },
  subtitle: { fontSize: 15, lineHeight: 22, marginTop: 8 },
  form: { marginTop: 32, gap: 18 },
  forgot: { fontSize: 13.5, fontWeight: '600', alignSelf: 'flex-end', marginTop: -6 },
  // Pushed to the bottom on a tall screen, right under the form on a short one.
  foot: { flexGrow: 1, justifyContent: 'flex-end', gap: 14, paddingTop: 32 },
  switch: { fontSize: 14, textAlign: 'center' },
  link: { fontWeight: '700' },
  terms: { fontSize: 12, lineHeight: 17, textAlign: 'center' },
});
