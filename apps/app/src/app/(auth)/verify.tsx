import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { MessageSquareText } from 'lucide-react-native';

import { Button } from '@/components/ui/button';
import { tiles } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';

import { AuthShell } from '@/screens/auth/components/auth-shell';
import { HeroTiles } from '@/screens/auth/components/hero-tiles';
import { OtpInput } from '@/screens/auth/components/otp-input';
import { OTP_LENGTH, RESEND_SECONDS } from '@/screens/auth/validation';
import { useAppStore } from '@/store/app-store';
import { formatPhone } from '@/utils/format';

const HERO = [{ icon: MessageSquareText, ...tiles.ac }];

export default function VerifyScreen() {
  const theme = useTheme();
  // `change=1`: confirming a new number from Edit profile, not signing in.
  const { phone = '', name, change } = useLocalSearchParams<{ phone: string; name?: string; change?: string }>();
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds === 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const resend = () => {
    // TODO: ask the backend to send a new code.
    setCode('');
    setSeconds(RESEND_SECONDS);
  };

  const { updateUser } = useAppStore();

  // Only used to confirm a new number from Edit profile; login is email + password.
  // ponytail: any complete code passes; the backend has no SMS OTP yet.
  const verify = () => {
    if (change) updateUser({ phone });
    router.back();
  };

  return (
    <AuthShell
      back
      title={change ? 'Verify your new number' : name ? `Hi ${name.split(' ')[0]}, check your messages` : 'Check your messages'}
      subtitle={
        <>
          We sent a {OTP_LENGTH}-digit code to {formatPhone(phone)}.{' '}
          <Text role="link" onPress={() => router.back()} style={[styles.link, { color: theme.fg }]}>
            Edit
          </Text>
        </>
      }
      hero={<HeroTiles arts={HERO} />}
      footer={<Button label="Verify" onPress={verify} disabled={code.length < OTP_LENGTH} />}
    >
      <OtpInput value={code} onChange={setCode} length={OTP_LENGTH} />
      {seconds > 0 ? (
        <Text style={[styles.resend, { color: theme.muted }]}>Resend code in 0:{String(seconds).padStart(2, '0')}</Text>
      ) : (
        <Text role="button" onPress={resend} style={[styles.resend, styles.link, { color: theme.fg }]}>
          Resend code
        </Text>
      )}
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  link: { fontWeight: '700' },
  resend: { fontSize: 14.5, fontVariant: ['tabular-nums'] },
});
