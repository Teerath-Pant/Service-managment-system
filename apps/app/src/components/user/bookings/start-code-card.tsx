import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { brand, common } from '@/constants/colors';
import { timeLabel } from '@/lib/shared/format';
import { useStartCode } from '@/lib/shared/bookings';

/**
 * The code to tell the professional once they are at the door, who then enters it to start the job.
 * Shown only while the server has one for this booking; the switch for the feature is on the server.
 */
export function StartCodeCard({ bookingId, arrived }: { bookingId: string; arrived: boolean }) {
  const q = useStartCode(bookingId, arrived).data;
  if (!q?.enabled || !q.code) return null;

  return (
    <Animated.View entering={FadeInDown.duration(400)} style={styles.card}>
      <LinearGradient colors={[brand.blue, brand.blueDeep]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      <Text style={styles.title}>Your professional has arrived</Text>
      <Text style={styles.note}>Tell them this code to start the job. Share it only once they are at your door.</Text>
      <View style={styles.digits} accessible accessibilityLabel={`Start code ${q.code.split('').join(' ')}`}>
        {q.code.split('').map((d, i) => (
          <View key={i} style={styles.box}>
            <Text style={styles.digit}>{d}</Text>
          </View>
        ))}
      </View>
      {q.expiresAt ? <Text style={styles.expiry}>Valid until {timeLabel(new Date(q.expiresAt))}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, overflow: 'hidden', padding: 16, gap: 10 },
  title: { color: common.white, fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  note: { color: common.onHeadMuted, fontSize: 13, lineHeight: 18 },
  digits: { flexDirection: 'row', gap: 8, marginTop: 4 },
  box: { flex: 1, height: 56, borderRadius: 12, backgroundColor: common.white, alignItems: 'center', justifyContent: 'center' },
  digit: { color: brand.blueDeep, fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  expiry: { color: common.onHeadMuted, fontSize: 12 },
});
