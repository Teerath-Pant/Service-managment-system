import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { billFor } from '@/lib/user/pricing';
import { BillCard } from '@/components/user/bill-card';
import { useTheme } from '@/lib/shared/use-theme';
import { useCoupon } from '@/lib/user/cart';
import { AddressSheet } from '@/components/user/address-sheet';
import { CartHeader } from '@/components/user/cart/cart-header';
import { CartItemCard } from '@/components/user/cart/cart-item-card';
import { CartSection } from '@/components/user/cart/cart-section';
import { CHECKOUT_BAR_H, CheckoutBar } from '@/components/user/cart/checkout-bar';
import { EmptyCart } from '@/components/user/cart/empty-cart';
import { CartSkeleton } from '@/components/user/screen-skeletons';
import { PromoRow } from '@/components/user/cart/promo-row';
import { CartSuggestions } from '@/components/user/cart/cart-suggestions';
import { useAppStore } from '@/lib/shared/app-store';

const MOVE = LinearTransition.duration(260);

/** Blinkit-style cart: white blocks on a grey page (services, suggestions, coupon, bill), then address and total at the bottom. */
export default function CartScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { cart, cartLines, cartLoading, cartCount, cartTotal, setQty, setAddons, clearCart, address, setAddressId } = useAppStore();
  const [code, setCode] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const coupon = useCoupon(code, cartTotal);
  // An estimate with the server's rules; the booking the server creates is the final price.
  const bill = billFor(cartLines, coupon.discount);

  // Only a code the server accepted goes on to checkout.
  const checkout = () => router.push({ pathname: '/checkout', params: { code: code && coupon.discount ? code : undefined } });

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <CartHeader count={cartCount} onClear={clearCart} />

      {cartLoading ? (
        <CartSkeleton />
      ) : cart.length === 0 ? (
        <EmptyCart />
      ) : (
        <>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.content, { paddingBottom: CHECKOUT_BAR_H + insets.bottom + 24 }]}
          >
            <CartSection
              title="Your services"
              note={`${cartCount} ${cartCount === 1 ? 'service' : 'services'} · pick a time at checkout`}
            >
              <View style={styles.lines}>
                {cart.map((item) => (
                  <Animated.View key={item.id} exiting={FadeOut.duration(180)} layout={MOVE}>
                    <CartItemCard
                      item={item}
                      onQty={(qty) => setQty(item.id, qty)}
                      onRemoveAddon={(addonId) => setAddons(item.id, (item.addonIds ?? []).filter((x) => x !== addonId))}
                    />
                  </Animated.View>
                ))}
              </View>
            </CartSection>

            <CartSuggestions />

            <Animated.View layout={MOVE}>
              <PromoRow code={code} discount={coupon.discount} checking={coupon.checking} problem={coupon.error} onApply={setCode} onRemove={() => setCode(null)} />
            </Animated.View>

            <CartSection title="Bill details" delay={160}>
              <BillCard bill={bill} count={cartCount} bare />
            </CartSection>
          </ScrollView>

          <CheckoutBar
            address={address}
            onAddress={() => (address ? setPicking(true) : router.push('/address-form'))}
            action={address?.unserved ? 'Change address' : 'Select a time slot'}
            onPress={address?.unserved ? () => setPicking(true) : checkout}
          />
          <AddressSheet
            open={picking}
            selected={address?.id ?? null}
            onClose={() => setPicking(false)}
            onSelect={(id) => {
              setAddressId(id);
              setPicking(false);
            }}
          />
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 14, gap: 12 },
  lines: { gap: 18 },
});
