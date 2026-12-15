import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { toast } from 'sonner-native';

import { Button } from '@/components/shared/ui/button';
import { TextField } from '@/components/shared/ui/text-field';
import { APP_NAME } from '@/constants/app';
import { ART } from '@/data/art';
import { useTheme } from '@/lib/shared/use-theme';
import { authClient, useSessionUser } from '@/lib/shared/auth-client';

import { AuthShell } from '@/components/shared/auth/auth-shell';
import { HeroTiles } from '@/components/shared/auth/hero-tiles';
import { isValidEmail, MIN_PASSWORD } from '@/components/shared/auth/validation';

const HERO = [ART.Cleaning, ART['Salon for women'], ART.Plumbing, ART['AC repair']];

export default function LoginScreen() {
  const theme = useTheme();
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

    const role = data.user.role;
    if (role === 'admin') {
      await authClient.signOut();
      return toast.error('Admins use the web panel', { description: 'This app is for customers and partners.' });
    }
    // Wait for the app's session to hold the new account, else the partner area
    // still sees the old one (or none) and bounces to /home until a reload.
    await refetch();
    // A guest sent here from booking goes back to where they were.
    if (role !== 'partner' && router.canGoBack()) return router.back();
    // After a log out the login screen is the whole stack: nothing to dismiss.
    if (router.canDismiss()) router.dismissAll();
    router.replace(role === 'partner' ? '/partner' : '/home');
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in with your email and password."
      hero={<HeroTiles arts={HERO} />}
      footer={
        <>
          <Button label="Log in" onPress={submit} disabled={!valid} loading={loading} />
          <Text style={[styles.switch, { color: theme.muted }]}>
            New to {APP_NAME}?{' '}
            <Text role="link" onPress={() => router.push('/signup')} style={[styles.link, { color: theme.fg }]}>
              Create an account
            </Text>
          </Text>
          <Text role="link" onPress={() => router.push('/partner-signup')} style={[styles.switch, styles.link, { color: theme.fg }]}>
            Join as a professional
          </Text>
        </>
      }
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
      <Text role="link" onPress={() => router.push('/forgot-password')} style={[styles.forgot, { color: theme.fg }]}>
        Forgot password?
      </Text>
      <Text style={[styles.terms, { color: theme.muted }]}>By continuing you agree to our Terms of Service and Privacy Policy.</Text>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  switch: { fontSize: 14.5, textAlign: 'center' },
  link: { fontWeight: '700' },
  forgot: { fontSize: 14, fontWeight: '700', alignSelf: 'flex-end' },
  terms: { fontSize: 12.5, lineHeight: 18 },
});
