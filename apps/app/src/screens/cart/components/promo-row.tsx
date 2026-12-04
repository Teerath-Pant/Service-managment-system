import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { Check, Tag, X } from 'lucide-react-native';

import { useTheme } from '@/hooks/use-theme';
import { money } from '@/utils/format';

import { PROMO_CODES } from '@/api/pricing';

const OFFER_COUNT = Object.keys(PROMO_CODES).length;

type Props = {
  code: string | null;
  discount: number;
  /** Rupees still needed before the applied code counts. */
  shortBy: number;
  onApply: (code: string) => void;
  onRemove: () => void;
  onViewOffers: () => void;
};

/** Collapsed "Add a promo code" row that opens into a field; shows the saving once applied. */
export function PromoRow({ code, discount, shortBy, onApply, onRemove, onViewOffers }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const apply = () => {
    const entered = input.trim().toUpperCase();
    if (!PROMO_CODES[entered]) return setError('That code isn’t valid');
    onApply(entered);
    setOpen(false);
    setInput('');
    setError('');
  };

  const card = [styles.card, { backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.line }];

  if (code) {
    return (
      <Animated.View entering={FadeIn.duration(200)} layout={LinearTransition.duration(220)} style={card}>
        <View style={[styles.icon, { backgroundColor: shortBy ? theme.field : theme.good }]}>
          {shortBy ? <Tag size={16} color={theme.fg} strokeWidth={2.2} /> : <Check size={16} color={theme.onPrimary} strokeWidth={2.8} />}
        </View>
        <View style={styles.body}>
          <Text style={[styles.label, { color: theme.fg }]}>{code} applied</Text>
          <Text style={[styles.note, { color: shortBy ? theme.muted : theme.good }]}>
            {shortBy ? `Add ${money(shortBy)} more to use it` : `You save ${money(discount)}`}
          </Text>
        </View>
        <Pressable role="button" aria-label={`Remove code ${code}`} hitSlop={10} onPress={onRemove}>
          <X size={18} color={theme.muted} strokeWidth={2.4} />
        </Pressable>
      </Animated.View>
    );
  }

  if (!open) {
    return (
      <Pressable role="button" aria-label="Add a promo code" onPress={() => setOpen(true)} style={({ pressed }) => [...card, { opacity: pressed ? 0.7 : 1 }]}>
        <View style={[styles.icon, { backgroundColor: theme.field }]}>
          <Tag size={16} color={theme.fg} strokeWidth={2.2} />
        </View>
        <Text style={[styles.label, styles.body, { color: theme.fg }]}>Add a promo code</Text>
        <Pressable role="button" aria-label={`View all ${OFFER_COUNT} offers`} hitSlop={8} onPress={onViewOffers} style={({ pressed }) => [styles.offers, { backgroundColor: theme.field, opacity: pressed ? 0.6 : 1 }]}>
          <Text style={[styles.offersText, { color: theme.fg }]}>{OFFER_COUNT} offers</Text>
        </Pressable>
      </Pressable>
    );
  }

  return (
    <Animated.View entering={FadeIn.duration(200)} layout={LinearTransition.duration(220)}>
      <View style={card}>
        <View style={[styles.icon, { backgroundColor: theme.field }]}>
          <Tag size={16} color={theme.fg} strokeWidth={2.2} />
        </View>
        <TextInput
          value={input}
          onChangeText={(v) => {
            setInput(v);
            setError('');
          }}
          placeholder="Enter code, e.g. HOME150"
          placeholderTextColor={theme.muted}
          selectionColor={theme.primary}
          autoCapitalize="characters"
          autoCorrect={false}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={apply}
          aria-label="Promo code"
          style={[styles.input, { color: theme.fg }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
        <Pressable
          role="button"
          aria-label="Apply code"
          disabled={!input.trim()}
          onPress={apply}
          style={[styles.apply, { backgroundColor: theme.primary, opacity: input.trim() ? 1 : 0.35 }]}
        >
          <Text style={[styles.applyLabel, { color: theme.onPrimary }]}>Apply</Text>
        </Pressable>
      </View>
      {error ? (
        <Animated.Text entering={FadeIn.duration(160)} role="alert" style={[styles.error, { color: theme.danger }]}>
          {error}
        </Animated.Text>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  offers: { height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center' },
  offersText: { fontSize: 12.5, fontWeight: '800' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 18, borderWidth: 1 },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  label: { fontSize: 14.5, fontWeight: '700' },
  note: { fontSize: 12.5, fontWeight: '600', marginTop: 2 },
  input: { flex: 1, height: 40, fontSize: 15, fontWeight: '600', letterSpacing: 0.5, paddingVertical: 0 },
  apply: { height: 36, paddingHorizontal: 16, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  applyLabel: { fontSize: 13.5, fontWeight: '700' },
  error: { fontSize: 12.5, fontWeight: '500', marginTop: 6, paddingHorizontal: 4 },
});
