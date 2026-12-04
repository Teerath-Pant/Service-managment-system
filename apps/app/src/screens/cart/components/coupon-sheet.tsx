import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withTiming, ZoomIn } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';

import { PROMO_CODES } from '@/api/pricing';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { useTheme } from '@/hooks/use-theme';
import { money } from '@/utils/format';

const NOTCH = 18;
const STUB = 78;

type Props = { open: boolean; onClose: () => void; subtotal: number; applied: string | null; onApply: (code: string) => void };

/** Offers as tear-off tickets. Locked ones show how far the cart is from unlocking them. */
export function CouponSheet({ open, onClose, subtotal, applied, onApply }: Props) {
  const offers = Object.entries(PROMO_CODES).sort(([, a], [, b]) => Number(subtotal < a.min) - Number(subtotal < b.min) || b.off - a.off);
  return (
    <BottomSheet open={open} onClose={onClose} title="Offers for you">
      {offers.map(([code, o], i) => (
        <Animated.View key={code} entering={FadeInDown.delay(80 + i * 70).duration(360)}>
          <Ticket code={code} off={o.off} min={o.min} note={o.note} subtotal={subtotal} applied={applied === code} onApply={() => onApply(code)} delay={300 + i * 70} />
        </Animated.View>
      ))}
    </BottomSheet>
  );
}

type TicketProps = { code: string; off: number; min: number; note: string; subtotal: number; applied: boolean; onApply: () => void; delay: number };

function Ticket({ code, off, min, note, subtotal, applied, onApply, delay }: TicketProps) {
  const theme = useTheme();
  const short = Math.max(0, min - subtotal);
  const ready = short === 0;
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withDelay(delay, withTiming(Math.min(1, subtotal / min), { duration: 650, easing: Easing.out(Easing.cubic) })));
  }, [subtotal, min, delay, progress]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.get() }] }));

  return (
    <View style={[styles.ticket, { borderColor: theme.line, opacity: ready ? 1 : 0.92 }]}>
      <View style={[styles.stub, { backgroundColor: ready ? theme.primary : theme.field }]}>
        <Text style={[styles.amount, { color: ready ? theme.onPrimary : theme.fg }]}>{money(off)}</Text>
        <Text style={[styles.offWord, { color: ready ? theme.onPrimary : theme.muted }]}>OFF</Text>
      </View>
      {/* Half circles in the sheet colour make the tear-off notches. */}
      <View style={[styles.notch, styles.notchTop, { backgroundColor: theme.surface, borderColor: theme.line }]} />
      <View style={[styles.notch, styles.notchBottom, { backgroundColor: theme.surface, borderColor: theme.line }]} />

      <View style={styles.body}>
        <View style={styles.head}>
          <View style={[styles.code, { borderColor: theme.faint }]}>
            <Text style={[styles.codeText, { color: theme.fg }]}>{code}</Text>
          </View>
          {applied ? (
            <Animated.View entering={ZoomIn.duration(200)} style={[styles.applied, { backgroundColor: theme.good }]}>
              <Check size={13} color={theme.bg} strokeWidth={3.2} />
              <Text style={[styles.appliedText, { color: theme.bg }]}>Applied</Text>
            </Animated.View>
          ) : (
            <Pressable
              role="button"
              aria-label={ready ? `Apply ${code}` : `${code} needs ${money(short)} more`}
              disabled={!ready}
              hitSlop={8}
              onPress={onApply}
              style={({ pressed }) => ({ opacity: !ready ? 0.4 : pressed ? 0.6 : 1 })}
            >
              <Text style={[styles.apply, { color: theme.fg }]}>APPLY</Text>
            </Pressable>
          )}
        </View>
        <Text style={[styles.note, { color: theme.fg }]}>{note}</Text>
        <Text style={[styles.min, { color: theme.muted }]}>{ready ? `On orders above ${money(min)}` : `Add ${money(short)} more to unlock`}</Text>
        {ready ? null : (
          <View style={[styles.track, { backgroundColor: theme.field }]}>
            <Animated.View style={[styles.fill, { backgroundColor: theme.primary }, fill]} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: { flexDirection: 'row', borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  stub: { width: STUB, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  amount: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4, fontVariant: ['tabular-nums'] },
  offWord: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginTop: 1 },
  notch: { position: 'absolute', left: STUB - NOTCH / 2, width: NOTCH, height: NOTCH, borderRadius: NOTCH / 2, borderWidth: 1 },
  notchTop: { top: -NOTCH / 2 },
  notchBottom: { bottom: -NOTCH / 2 },
  body: { flex: 1, paddingVertical: 12, paddingLeft: 16, paddingRight: 14 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  code: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 8, paddingHorizontal: 8, height: 26, justifyContent: 'center' },
  codeText: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  apply: { fontSize: 13.5, fontWeight: '800', letterSpacing: 0.6 },
  applied: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 24, paddingHorizontal: 9, borderRadius: 12 },
  appliedText: { fontSize: 12, fontWeight: '800' },
  note: { fontSize: 14, fontWeight: '700', marginTop: 8 },
  min: { fontSize: 12.5, marginTop: 2 },
  track: { height: 4, borderRadius: 2, marginTop: 8, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, transformOrigin: 'left' },
});
