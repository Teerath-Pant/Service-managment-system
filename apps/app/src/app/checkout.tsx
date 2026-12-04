import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Lock } from 'lucide-react-native';

import { placeOrder, quoteCart, type PaymentMethod } from '@/api/orders';
import type { Bill } from '@/api/pricing';
import { BillCard } from '@/components/bill-card';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { TextField } from '@/components/ui/text-field';
import { useTheme } from '@/hooks/use-theme';
import { BrandCluster } from '@/screens/checkout/components/brand-cluster';
import { ChoiceCard } from '@/screens/checkout/components/choice-card';
import { OrderLines } from '@/screens/checkout/components/order-lines';
import { isValidUpiId, METHODS } from '@/screens/checkout/methods';
import { useAppStore } from '@/store/app-store';
import { money } from '@/utils/format';

export default function CheckoutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ method?: PaymentMethod; code?: string }>();
  const { user, addresses, cart, cartCount, address, setAddressId, addOrder, clearCart } = useAppStore();

  const code = params.code || null;
  const [method, setMethod] = useState<PaymentMethod>(params.method ?? 'upi_app');
  const [upiId, setUpiId] = useState('');
  const [upiTouched, setUpiTouched] = useState(false);
  const [bill, setBill] = useState<Bill | null>(null);
  const [quoteFailed, setQuoteFailed] = useState(false);
  const [quoteTry, setQuoteTry] = useState(0);
  const [paying, setPaying] = useState(false);

  const items = cart.map((i) => ({ id: i.id, qty: i.qty, price: i.price }));

  // The server's price is the one the user pays; ask again on a retry. The cart can't change on this screen.
  useEffect(() => {
    let live = true;
    quoteCart({ items: cart.map((i) => ({ id: i.id, qty: i.qty, price: i.price })), promoCode: code })
      .then((b) => live && setBill(b))
      .catch(() => live && setQuoteFailed(true));
    return () => {
      live = false;
    };
  }, [cart, code, quoteTry]);

  if (cart.length === 0) return null;

  const upiOk = method !== 'upi_id' || isValidUpiId(upiId.trim());
  const payLater = method === 'after_service';
  const label = !bill ? 'Getting price…' : paying ? (payLater ? 'Booking…' : 'Paying…') : payLater ? 'Place booking' : `Pay ${money(bill.total)}`;

  const pay = async () => {
    if (!bill) return;
    if (!upiOk) return setUpiTouched(true);
    setPaying(true);
    try {
      const res = await placeOrder({ items, promoCode: code, addressId: address.id, method, upiId: method === 'upi_id' ? upiId.trim() : undefined, preference: user?.preference, notes: user?.notes || undefined });
      addOrder({ id: res.orderId, items: cart, address, method, bill: res.bill, status: res.status, state: 'upcoming', placedAt: Date.now() });
      clearCart();
      router.dismissAll();
      router.push({ pathname: '/booking-confirmed', params: { orderId: res.orderId } });
    } catch {
      setPaying(false);
      Alert.alert('Payment didn’t go through', 'Something went wrong. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Checkout" />

      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Section title="Service at" delay={0}>
          {addresses.map((a) => (
            <ChoiceCard key={a.id} icon={a.icon} image={a.image} title={`${a.label} · ${a.street}`} note={a.detail} selected={a.id === address.id} onPress={() => setAddressId(a.id)} />
          ))}
        </Section>

        <Section title="Pay with" delay={60}>
          {METHODS.map((m) => (
            <ChoiceCard key={m.key} icon={m.icon} lead={m.brands ? <BrandCluster brands={m.brands} /> : undefined} title={m.title} note={m.note} selected={m.key === method} onPress={() => setMethod(m.key)}>
              {m.key === 'upi_id' ? (
                <TextField
                  label="UPI ID"
                  placeholder="name@bank"
                  value={upiId}
                  onChangeText={setUpiId}
                  onBlur={() => setUpiTouched(true)}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  error={upiTouched && !upiOk ? 'Enter a UPI ID like name@bank' : undefined}
                />
              ) : null}
            </ChoiceCard>
          ))}
          <View style={styles.secure}>
            <Lock size={13} color={theme.muted} strokeWidth={2.4} />
            <Text style={[styles.secureText, { color: theme.muted }]}>Payments are handled by our payment partner. Card details never reach this app.</Text>
          </View>
        </Section>

        <Section title={`Summary · ${cartCount} ${cartCount === 1 ? 'service' : 'services'}`} delay={120}>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <OrderLines items={cart} />
          </View>
          {bill ? (
            <Animated.View entering={FadeIn.duration(220)}>
              <BillCard bill={bill} count={cartCount} />
            </Animated.View>
          ) : (
            <View style={[styles.card, styles.pending, { backgroundColor: theme.surface, borderColor: theme.line }]}>
              {quoteFailed ? (
                <>
                  <Text style={[styles.pendingText, { color: theme.muted }]}>Couldn’t get the final price.</Text>
                  <Pressable role="button" hitSlop={8} onPress={() => {
                      setQuoteFailed(false);
                      setQuoteTry((n) => n + 1);
                    }}>
                    <Text style={[styles.retry, { color: theme.fg }]}>Try again</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <ActivityIndicator color={theme.muted} />
                  <Text style={[styles.pendingText, { color: theme.muted }]}>Getting the final price…</Text>
                </>
              )}
            </View>
          )}
        </Section>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 10, backgroundColor: theme.bg, borderTopColor: theme.line }]}>
        <Button label={label} onPress={pay} disabled={!bill} loading={paying} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Section({ title, delay, children }: { title: string; delay: number; children: ReactNode }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(360)} style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.fg }]}>{title}</Text>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 24 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2, paddingHorizontal: 2 },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  secureText: { flex: 1, fontSize: 12 },
  card: { padding: 14, borderRadius: 18, borderWidth: 1 },
  pending: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 64 },
  pendingText: { fontSize: 13.5 },
  retry: { fontSize: 13.5, fontWeight: '700' },
  bar: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
