import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, ZoomOut } from 'react-native-reanimated';
import { toast } from 'sonner-native';
import { CreditCard, HandCoins, Lock, Plus, Smartphone, Trash2, type LucideIcon } from 'lucide-react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { TextField } from '@/components/ui/text-field';
import { useTheme } from '@/hooks/use-theme';
import { isValidUpiId } from '@/screens/checkout/methods';
import { useAppStore } from '@/store/app-store';

type Method = { id: string; icon: LucideIcon; title: string; note: string };

// ponytail: sample methods kept on this screen only; load and save them through the payments API.
const SAMPLE_CARD: Method = { id: 'card-4242', icon: CreditCard, title: 'HDFC Bank Visa •••• 4242', note: 'Expires 08/29' };

/** Saved UPI IDs and cards for faster checkout. */
export default function PaymentMethodsScreen() {
  const theme = useTheme();
  const { user } = useAppStore();
  const first = user?.name.trim().split(/\s+/)[0]?.toLowerCase() || 'you';
  const [upis, setUpis] = useState<Method[]>([{ id: 'upi-1', icon: Smartphone, title: `${first}@okaxis`, note: 'Default UPI ID' }]);
  const [cards, setCards] = useState<Method[]>([SAMPLE_CARD]);
  const [adding, setAdding] = useState(false);
  const [upiId, setUpiId] = useState('');
  const [touched, setTouched] = useState(false);

  const valid = isValidUpiId(upiId.trim());
  const addUpi = () => {
    const id = upiId.trim().toLowerCase();
    setUpis((list) => [...list, { id: `upi-${Date.now()}`, icon: Smartphone, title: id, note: 'Verified on first payment' }]);
    setAdding(false);
    setUpiId('');
    setTouched(false);
    toast.success('UPI ID saved', { description: id });
  };
  const remove = (m: Method, from: 'upi' | 'card') =>
    Alert.alert(`Remove ${m.title}?`, 'You can add it again at any time.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => (from === 'upi' ? setUpis : setCards)((list) => list.filter((x) => x.id !== m.id)) },
    ]);

  const group = (title: string, items: Method[], from: 'upi' | 'card', add: { label: string; onPress: () => void }) => (
    <View>
      <Text style={[styles.heading, { color: theme.muted }]}>{title}</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        {items.map((m, i) => (
          <Animated.View key={m.id} entering={FadeIn.duration(250)} exiting={ZoomOut.duration(180)} layout={LinearTransition}>
            {i > 0 ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
            <View style={styles.row}>
              <View style={[styles.icon, { backgroundColor: theme.field }]}>
                <m.icon size={18} color={theme.fg} strokeWidth={2.1} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.title, { color: theme.fg }]}>{m.title}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>{m.note}</Text>
              </View>
              <Pressable role="button" aria-label={`Remove ${m.title}`} hitSlop={10} onPress={() => remove(m, from)} style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}>
                <Trash2 size={18} color={theme.danger} strokeWidth={2.1} />
              </Pressable>
            </View>
          </Animated.View>
        ))}
        {items.length ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
        <Pressable role="button" aria-label={add.label} onPress={add.onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.55 : 1 }]}>
          <View style={[styles.icon, { backgroundColor: theme.primary }]}>
            <Plus size={18} color={theme.onPrimary} strokeWidth={2.6} />
          </View>
          <Text style={[styles.title, styles.flex, { color: theme.fg }]}>{add.label}</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Payment methods" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {group('UPI', upis, 'upi', { label: 'Add UPI ID', onPress: () => setAdding(true) })}
        {group('Cards', cards, 'card', {
          label: 'Add card',
          onPress: () => toast.info('Add a card at checkout', { description: 'Card details go straight to the bank’s secure page. We never store your card number.' }),
        })}

        <View style={[styles.card, styles.info, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          <HandCoins size={20} color={theme.fg} strokeWidth={2} />
          <View style={styles.flex}>
            <Text style={[styles.title, { color: theme.fg }]}>Pay after service</Text>
            <Text style={[styles.note, { color: theme.muted }]}>Always available at checkout. Pay the professional by cash or UPI once the job is done.</Text>
          </View>
        </View>

        <View style={styles.secure}>
          <Lock size={13} color={theme.muted} strokeWidth={2.4} />
          <Text style={[styles.secureText, { color: theme.muted }]}>Payments are processed by RBI-licensed payment partners.</Text>
        </View>
      </ScrollView>

      <BottomSheet open={adding} onClose={() => setAdding(false)} title="Add UPI ID">
        <TextField
          label="UPI ID"
          placeholder="name@bank"
          value={upiId}
          onChangeText={setUpiId}
          onBlur={() => setTouched(true)}
          error={touched && upiId && !valid ? 'Enter a UPI ID like name@okaxis' : undefined}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoFocus
        />
        <Button label="Save UPI ID" onPress={addUpi} disabled={!valid} />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 18 },
  heading: { fontSize: 13, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 8, marginLeft: 4 },
  card: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '600' },
  note: { fontSize: 12.5, marginTop: 2, lineHeight: 17 },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 48 },
  info: { flexDirection: 'row', gap: 12, paddingVertical: 14 },
  secure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  secureText: { fontSize: 12 },
});
