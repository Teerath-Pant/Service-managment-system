import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { APP_NAME } from '@/constants/app';
import { ART } from '@/data/pros';
import { useTheme } from '@/hooks/use-theme';

import { AuthShell } from '@/screens/auth/components/auth-shell';
import { HeroTiles } from '@/screens/auth/components/hero-tiles';
import { cleanPhone, isValidPhone, OTP_LENGTH } from '@/screens/auth/validation';

const HERO = [ART.Cleaning, ART['Salon for women'], ART.Plumbing, ART['AC repair']];

export default function LoginScreen() {
  const theme = useTheme();
  const [phone, setPhone] = useState('');
  const valid = isValidPhone(phone);
  const submit = () => router.push({ pathname: '/verify', params: { phone } });

  return (
    <AuthShell
      title="Welcome back"
      subtitle={`Enter your mobile number and we will text you a ${OTP_LENGTH}-digit code.`}
      hero={<HeroTiles arts={HERO} />}
      footer={
        <>
          <Button label="Get code" onPress={submit} disabled={!valid} />
          <Text style={[styles.switch, { color: theme.muted }]}>
            New to {APP_NAME}?{' '}
            <Text role="link" onPress={() => router.push('/signup')} style={[styles.link, { color: theme.fg }]}>
              Create an account
            </Text>
          </Text>
        </>
      }
    >
      <TextField
        label="Mobile number"
        prefix="+91"
        placeholder="98765 43210"
        value={phone}
        onChangeText={(v) => setPhone(cleanPhone(v))}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        autoFocus
        returnKeyType="done"
        onSubmitEditing={() => valid && submit()}
        error={phone.length === 10 && !valid ? 'Enter a valid 10-digit mobile number' : undefined}
      />
      <Text style={[styles.terms, { color: theme.muted }]}>By continuing you agree to our Terms of Service and Privacy Policy.</Text>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  switch: { fontSize: 14.5, textAlign: 'center' },
  link: { fontWeight: '700' },
  terms: { fontSize: 12.5, lineHeight: 18 },
});
