import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { Check, ShieldCheck, X } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

/** verified: the saved number. otp: a new valid number, saved as is (the server has no OTP check yet). */
export type PhoneCheck = 'verified' | 'short' | 'invalid' | 'otp';

const LABEL: Record<PhoneCheck, string> = { verified: 'Saved', otp: 'New', short: '10 digits', invalid: 'Not valid' };

/** Green, amber or red mark after the mobile number. */
export function PhoneStatus({ check }: { check: PhoneCheck }) {
  const theme = useTheme();
  const tone = check === 'verified' ? theme.good : check === 'otp' ? theme.warn : theme.danger;
  const Icon = check === 'verified' ? Check : check === 'otp' ? ShieldCheck : X;
  return (
    <Animated.View key={check} entering={ZoomIn.duration(220)} role="status" aria-label={LABEL[check]} style={styles.status}>
      <View style={[styles.mark, { backgroundColor: tone }]}>
        <Icon size={11} color={theme.bg} strokeWidth={check === 'otp' ? 3 : 3.6} />
      </View>
      <Text style={[styles.text, { color: tone }]}>{LABEL[check]}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 10, paddingTop: 21 },
  mark: { width: 17, height: 17, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 13.5, fontWeight: '600' },
});
