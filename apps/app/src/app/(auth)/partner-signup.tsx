import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { toast } from 'sonner-native';

import { Button } from '@/components/shared/ui/button';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { authClient, useSessionUser } from '@/lib/shared/auth-client';
import { client } from '@/lib/shared/rpc';
import { AuthShell } from '@/components/shared/auth/auth-shell';
import { cleanPhone, isValidEmail, isValidPhone, MIN_PASSWORD } from '@/components/shared/auth/validation';

/** New partner account (partners.profile.register), then log in. The admin approves it before jobs come in. */
export default function PartnerSignupScreen() {
  const theme = useTheme();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [years, setYears] = useState('');
  // The area the partner works in: it decides which franchise they join.
  const [pincode, setPincode] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const { refetch } = useSessionUser();
  const valid = fullName.trim().length >= 2 && isValidPhone(phone) && isValidEmail(email.trim()) && password.length >= MIN_PASSWORD && /^\d{6}$/.test(pincode);

  const submit = async () => {
    setLoading(true);
    try {
      await client.partners.profile.register({
        fullName: fullName.trim(),
        phone,
        alternatePhone: null,
        bio: bio.trim() || null,
        experienceYears: Number(years) || 0,
        postalCode: pincode,
        email: email.trim(),
        password,
      });
      const { error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) throw new Error(error.message);
      // The partner area checks the session's role, so load the new session first.
      await refetch();
      if (router.canDismiss()) router.dismissAll();
      router.replace('/partner');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not create your account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      back
      title="Join as a professional"
      subtitle="Get jobs near you. We verify every partner before the first job."
      footer={
        <>
          <Button label="Create partner account" onPress={submit} disabled={!valid} loading={loading} />
          <Text style={[styles.switch, { color: theme.muted }]}>
            Already a partner?{' '}
            <Text role="link" onPress={() => router.dismissTo('/login')} style={[styles.link, { color: theme.fg }]}>
              Log in
            </Text>
          </Text>
        </>
      }
    >
      <TextField label="Full name" placeholder="As on your ID" value={fullName} onChangeText={setFullName} autoCapitalize="words" autoComplete="name" autoFocus />
      <TextField label="Mobile number" prefix="+91" placeholder="98765 43210" value={phone} onChangeText={(v) => setPhone(cleanPhone(v))} keyboardType="phone-pad" autoComplete="tel" />
      <TextField label="Email" placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
      <TextField label="Password" placeholder={`At least ${MIN_PASSWORD} characters`} value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
      <TextField label="Years of experience" placeholder="0" value={years} onChangeText={(v) => setYears(v.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" />
      <TextField label="Work area pincode" placeholder="Where you will take jobs" value={pincode} onChangeText={(v) => setPincode(v.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoComplete="postal-code" />
      <TextField label="About you (optional)" placeholder="What you do best" value={bio} onChangeText={setBio} multiline maxLength={300} />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  switch: { fontSize: 14.5, textAlign: 'center' },
  link: { fontWeight: '700' },
});
