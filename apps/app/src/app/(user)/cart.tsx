import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';

import { billFor } from '@/lib/user/pricing';
import { BillCard } from '@/components/user/bill-card';
import { useTheme } from '@/lib/shared/use-theme';
import { useCoupon } from '@/lib/user/cart';
import { CartHeader } from '@/components/user/cart/cart-header';
import { CartItemCard } from '@/components/user/cart/cart-item-card';
import { CHECKOUT_BAR_H, CheckoutBar } from '@/components/user/cart/checkout-bar';
import { EmptyCart } from '@/components/user/cart/empty-cart';
import { CartSkeleton } from '@/components/user/screen-skeletons';
import { PromoRow } from '@/components/user/cart/promo-row';
import { CartSuggestions } from '@/components/user/cart/cart-suggestions';
import { useAppStore } from '@/lib/shared/app-store';

const MOVE = LinearTransition.duration(260);

export default function CartScreen() {
  const theme = useTheme();
  const { cart, cartLines, cartLoading, cartCount, cartTotal, setQty, setAddons, clearCart } = useAppStore();
  const [code, setCode] = useState<string | null>(null);
  const coupon = useCoupon(code, cartTotal);
  // An estimate with the server's rules; the booking the server creates is the final price.
  const bill = billFor(cartLines, coupon.discount);

  // Only a code the server accepted goes on to checkout.
  const checkout = () => router.push({ pathname: '/checkout', params: { code: code && coupon.discount ? code : undefined } });

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      <CartHeader count={cartCount} onClear={clearCart} />

      {cartLoading ? (
        <CartSkeleton />
      ) : cart.length === 0 ? (
        <EmptyCart />
      ) : (
        <>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: CHECKOUT_BAR_H + 48 }]}>
            {cart.map((item, i) => (
              <Animated.View key={item.id} entering={FadeInDown.delay(i * 50).duration(360)} exiting={FadeOut.duration(180)} layout={MOVE}>
                <CartItemCard
                  item={item}
                  onQty={(qty) => setQty(item.id, qty)}
                  onRemoveAddon={(addonId) => setAddons(item.id, (item.addonIds ?? []).filter((x) => x !== addonId))}
                />
              </Animated.View>
            ))}

            <Animated.View entering={FadeInDown.delay(120).duration(360)} layout={MOVE}>
              <PromoRow code={code} discount={coupon.discount} checking={coupon.checking} problem={coupon.error} onApply={setCode} onRemove={() => setCode(null)} />
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(180).duration(360)} layout={MOVE}>
              <BillCard bill={bill} count={cartCount} />
            </Animated.View>

            <CartSuggestions />
          </ScrollView>

          <CheckoutBar total={bill.total} onCheckout={checkout} />
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Room under the dark header before the first card.
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
});
