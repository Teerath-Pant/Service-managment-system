import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { Check, Tag, X } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { money } from '@/lib/shared/format';

type Props = {
  code: string | null;
  discount: number;
  /** The server is checking the code. */
  checking: boolean;
  /** Why the code doesn't apply, e.g. a minimum order. */
  problem: string | null;
  onApply: (code: string) => void;
  onRemove: () => void;
};

/** Collapsed "Add a coupon" row that opens into a field; the server checks the code and shows the saving. */
export function PromoRow({ code, discount, checking, problem, onApply, onRemove }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');

  const apply = () => {
    onApply(input.trim().toUpperCase());
    setOpen(false);
    setInput('');
  };

  const card = [styles.card, { backgroundColor: theme.surface, borderColor: problem ? theme.danger : theme.line }];

  if (code) {
    const ok = !checking && !problem;
    return (
      <Animated.View entering={FadeIn.duration(200)} layout={LinearTransition.duration(220)} style={card}>
        <View style={[styles.icon, { backgroundColor: ok ? theme.good : theme.field }]}>
          {checking ? <ActivityIndicator size="small" color={theme.muted} /> : ok ? <Check size={16} color={theme.onPrimary} strokeWidth={2.8} /> : <Tag size={16} color={theme.fg} strokeWidth={2.2} />}
        </View>
        <View style={styles.body}>
          <Text style={[styles.label, { color: theme.fg }]}>{code}</Text>
          <Text style={[styles.note, { color: problem ? theme.danger : ok ? theme.good : theme.muted }]}>
            {checking ? 'Checking…' : (problem ?? `You save ${money(discount)}`)}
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
      <Pressable role="button" aria-label="Add a coupon" onPress={() => setOpen(true)} style={({ pressed }) => [...card, { opacity: pressed ? 0.7 : 1 }]}>
        <View style={[styles.icon, { backgroundColor: theme.field }]}>
          <Tag size={16} color={theme.fg} strokeWidth={2.2} />
        </View>
        <Text style={[styles.label, styles.body, { color: theme.fg }]}>Add a coupon</Text>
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
          onChangeText={setInput}
          placeholder="Enter coupon code"
          placeholderTextColor={theme.muted}
          selectionColor={`${theme.primary}55`}
          cursorColor={theme.primary}
          selectionHandleColor={theme.primary}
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
    </Animated.View>
  );
}

const styles = StyleSheet.create({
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
