import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { toast } from 'sonner-native';

import { authClient, useSessionUser } from '@/lib/shared/auth-client';

import { Button } from '@/components/shared/ui/button';
import { TextField } from '@/components/shared/ui/text-field';
import { ART } from '@/data/art';
import { useTheme } from '@/lib/shared/use-theme';

import { AuthShell } from '@/components/shared/auth/auth-shell';
import { HeroTiles } from '@/components/shared/auth/hero-tiles';
import { cleanPhone, isValidEmail, isValidPhone, MIN_PASSWORD } from '@/components/shared/auth/validation';

// Placeholder CC0 photos (see assets/images/photos/SOURCES.md).
const HERO = [
  { ...ART.Cleaning, image: require('@/assets/images/photos/welcome-family.webp') },
  { ...ART.Carpenter, image: require('@/assets/images/photos/welcome-room.webp') },
  { ...ART.Painting, image: require('@/assets/images/photos/welcome-home.webp') },
];

export default function SignupScreen() {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const { refetch } = useSessionUser();

  const trimmedEmail = email.trim();
  const emailOk = isValidEmail(trimmedEmail);
  const canSubmit = name.trim().length >= 2 && isValidPhone(phone) && emailOk && password.length >= MIN_PASSWORD && agreed;

  // New accounts are customers; the server also makes their customer profile.
  const submit = async () => {
    setLoading(true);
    const { error } = await authClient.signUp.email({ name: name.trim(), email: trimmedEmail, password, phone });
    setLoading(false);
    if (error) return toast.error(error.message ?? 'Could not create your account');
    await refetch();
    if (router.canDismiss()) router.dismissAll();
    router.replace('/getting-ready');
  };

  return (
    <AuthShell
      back
      title="Create your account"
      subtitle="Book trusted professionals in a few taps."
      hero={<HeroTiles arts={HERO} />}
      footer={
        <>
          <Button label="Create account" onPress={submit} disabled={!canSubmit} loading={loading} />
          <Text style={[styles.switch, { color: theme.muted }]}>
            Already have an account?{' '}
            <Text role="link" onPress={() => router.dismissTo('/login')} style={[styles.link, { color: theme.fg }]}>
              Log in
            </Text>
          </Text>
        </>
      }
    >
      <TextField
        label="Full name"
        placeholder="Your full name"
        value={name}
        onChangeText={setName}
        textContentType="name"
        autoComplete="name"
        autoCapitalize="words"
        autoFocus
        returnKeyType="next"
      />
      <TextField
        label="Mobile number"
        prefix="+91"
        placeholder="98765 43210"
        value={phone}
        onChangeText={(v) => setPhone(cleanPhone(v))}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        error={phone.length === 10 && !isValidPhone(phone) ? 'Enter a valid 10-digit mobile number' : undefined}
      />
      <TextField
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        onBlur={() => setEmailTouched(true)}
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        error={emailTouched && !emailOk ? 'Enter a valid email address' : undefined}
      />
      <TextField
        label="Password"
        placeholder={`At least ${MIN_PASSWORD} characters`}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        textContentType="newPassword"
        autoComplete="new-password"
      />

      <Pressable role="checkbox" aria-checked={agreed} onPress={() => setAgreed((v) => !v)} hitSlop={6} style={styles.agree}>
        <View style={[styles.box, { borderColor: agreed ? theme.primary : theme.faint, backgroundColor: agreed ? theme.primary : 'transparent' }]}>
          {agreed ? (
            <Animated.View entering={ZoomIn.duration(140)}>
              <Check size={14} color={theme.onPrimary} strokeWidth={3.2} />
            </Animated.View>
          ) : null}
        </View>
        <Text style={[styles.agreeText, { color: theme.muted }]}>
          I agree to the <Text style={[styles.link, { color: theme.fg }]}>Terms of Service</Text> and{' '}
          <Text style={[styles.link, { color: theme.fg }]}>Privacy Policy</Text>.
        </Text>
      </Pressable>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  switch: { fontSize: 14.5, textAlign: 'center' },
  link: { fontWeight: '700' },
  agree: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 2 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  agreeText: { flex: 1, fontSize: 13.5, lineHeight: 20 },
});
