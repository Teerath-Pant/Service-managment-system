import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown } from 'lucide-react-native';

import { Tap } from '@/components/ui/tap';
import { APP_NAME } from '@/constants/app';
import { promos } from '@/constants/colors';

const PLUS = promos.plus;

/** Membership banner: what Plus gives and a join button. */
export function PlusCard({ onJoin }: { onJoin: () => void }) {
  return (
    <LinearGradient colors={PLUS.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={styles.head}>
        <Crown size={18} color={PLUS.ink} strokeWidth={2.2} />
        <Text style={[styles.brand, { color: PLUS.ink }]}>{APP_NAME} Plus</Text>
      </View>
      <Text style={[styles.title, { color: PLUS.ink }]}>15% off every booking</Text>
      <Text style={[styles.note, { color: PLUS.ink }]}>No visit fee, priority slots and a free redo if you are not happy.</Text>
      <Tap label={`Join ${APP_NAME} Plus`} onPress={onJoin} style={styles.action}>
        <View style={[styles.pill, { backgroundColor: PLUS.pill }]}>
          <Text style={[styles.pillText, { color: PLUS.pillInk }]}>Join for ₹199 / 6 months</Text>
        </View>
      </Tap>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, padding: 16, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  brand: { fontSize: 13, fontWeight: '800', letterSpacing: 0.3 },
  title: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5, marginTop: 10 },
  note: { fontSize: 13, lineHeight: 18, marginTop: 4, opacity: 0.85 },
  action: { alignSelf: 'flex-start', marginTop: 14 },
  pill: { height: 36, paddingHorizontal: 16, borderRadius: 18, justifyContent: 'center' },
  pillText: { fontSize: 13.5, fontWeight: '800' },
});
