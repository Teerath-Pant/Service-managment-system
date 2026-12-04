import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';
import { toast } from 'sonner-native';

import { priceCart } from '@/api/pricing';
import { BillCard } from '@/components/bill-card';
import { useTheme } from '@/hooks/use-theme';
import { CartHeader } from '@/screens/cart/components/cart-header';
import { CartItemCard } from '@/screens/cart/components/cart-item-card';
import { CHECKOUT_BAR_H, CheckoutBar } from '@/screens/cart/components/checkout-bar';
import { CouponSheet } from '@/screens/cart/components/coupon-sheet';
import { EmptyCart } from '@/screens/cart/components/empty-cart';
import { FreeVisitCard } from '@/screens/cart/components/free-visit-card';
import { PromoRow } from '@/screens/cart/components/promo-row';
import { useAppStore } from '@/store/app-store';
import { money } from '@/utils/format';

const MOVE = LinearTransition.duration(260);

export default function CartScreen() {
  const theme = useTheme();
  const { cart, cartCount, cartTotal, setQty, clearCart } = useAppStore();
  const [code, setCode] = useState<string | null>(null);
  const [offers, setOffers] = useState(false);
  const bill = priceCart(cartTotal, code);

  const applyOffer = (c: string) => {
    setCode(c);
    setOffers(false);
    toast.success(`${c} applied`, { description: `You save ${money(priceCart(cartTotal, c).discount)} on this booking.` });
  };

  // The cart total is an estimate; checkout asks the server for the final price.
  const checkout = () => router.push({ pathname: '/checkout', params: { code: code ?? undefined } });

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      <CartHeader count={cartCount} onClear={clearCart} />

      {cart.length === 0 ? (
        <EmptyCart />
      ) : (
        <>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: CHECKOUT_BAR_H + 48 }]}>
            <Animated.View entering={FadeInDown.duration(360)}>
              <FreeVisitCard subtotal={bill.subtotal} />
            </Animated.View>

            {cart.map((item, i) => (
              <Animated.View key={item.id} entering={FadeInDown.delay(60 + i * 50).duration(360)} exiting={FadeOut.duration(180)} layout={MOVE}>
                <CartItemCard item={item} onQty={(qty) => setQty(item.id, qty)} />
              </Animated.View>
            ))}

            <Animated.View entering={FadeInDown.delay(120).duration(360)} layout={MOVE}>
              <PromoRow code={code} discount={bill.discount} shortBy={bill.promoShortBy} onApply={setCode} onRemove={() => setCode(null)} onViewOffers={() => setOffers(true)} />
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(180).duration(360)} layout={MOVE}>
              <BillCard bill={bill} count={cartCount} />
            </Animated.View>
          </ScrollView>

          <CheckoutBar total={bill.total} onCheckout={checkout} />
          <CouponSheet open={offers} onClose={() => setOffers(false)} subtotal={bill.subtotal} applied={code} onApply={applyOffer} />
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 4, gap: 10 },
});
