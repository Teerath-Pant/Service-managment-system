import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LucideIcon } from 'lucide-react-native';

import { common } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';

import { Tap } from './tap';

const CLOSE_MS = 200;
const CARD_SPRING = { damping: 24, stiffness: 280, mass: 0.9 };

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  icon: LucideIcon;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  /** Red confirm button and icon, for actions that remove something. */
  danger?: boolean;
};

/** Floating confirm card that rises from the bottom over a dimmed screen. Tap outside or press back to dismiss. */
export function ConfirmDialog({ open, onClose, onConfirm, icon: Icon, title, message, confirmLabel, cancelLabel, danger }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(open);
  const t = useSharedValue(0);
  const pop = useSharedValue(0);

  // Mount as soon as it opens; unmount only after the close animation.
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open) {
      t.set(withSpring(1, CARD_SPRING));
      pop.set(withDelay(120, withSpring(1, { damping: 9, stiffness: 220 })));
      return;
    }
    t.set(withTiming(0, { duration: CLOSE_MS, easing: Easing.in(Easing.cubic) }));
    pop.set(withTiming(0, { duration: CLOSE_MS }));
    const id = setTimeout(() => setMounted(false), CLOSE_MS);
    return () => clearTimeout(id);
  }, [open, t, pop]);

  const backdrop = useAnimatedStyle(() => ({ opacity: Math.min(1, t.get()) }));
  const card = useAnimatedStyle(() => ({
    opacity: Math.min(1, t.get() * 1.5),
    transform: [{ translateY: (1 - t.get()) * 60 }, { scale: 0.96 + 0.04 * t.get() }],
  }));
  const badge = useAnimatedStyle(() => ({ transform: [{ scale: 0.4 + 0.6 * pop.get() }, { rotate: `${(1 - pop.get()) * -18}deg` }] }));
  const halo = useAnimatedStyle(() => ({ opacity: pop.get() * 0.55, transform: [{ scale: 0.6 + 0.4 * pop.get() }] }));

  const tone = danger ? theme.danger : theme.fg;
  const soft = danger ? theme.dangerSoft : theme.field;
  const confirm = () => {
    onClose();
    onConfirm();
  };

  return (
    <Modal transparent visible={mounted} animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={[styles.layer, { paddingBottom: insets.bottom + 14 }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim }, backdrop]}>
          <Pressable role="button" aria-label={cancelLabel} onPress={onClose} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View role="alertdialog" aria-label={title} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }, card]}>
          <View style={styles.badgeWrap}>
            <Animated.View style={[styles.halo, { backgroundColor: soft }, halo]} />
            <Animated.View style={[styles.badge, { backgroundColor: soft, borderColor: theme.surface }, badge]}>
              <Icon size={26} color={tone} strokeWidth={2.2} />
            </Animated.View>
          </View>
          <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
          <Text style={[styles.message, { color: theme.muted }]}>{message}</Text>

          <View style={styles.actions}>
            <Tap label={cancelLabel} onPress={onClose} to={0.96} style={styles.flex}>
              <View style={[styles.button, { backgroundColor: theme.field }]}>
                <Text numberOfLines={1} style={[styles.label, { color: theme.fg }]}>
                  {cancelLabel}
                </Text>
              </View>
            </Tap>
            <Tap label={confirmLabel} onPress={confirm} to={0.96} style={styles.flex}>
              <View style={[styles.button, { backgroundColor: danger ? theme.danger : theme.primary }]}>
                <Text numberOfLines={1} style={[styles.label, { color: danger ? common.white : theme.onPrimary }]}>
                  {confirmLabel}
                </Text>
              </View>
            </Tap>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  layer: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 14 },
  card: {
    borderRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 20,
    alignItems: 'center',
    shadowColor: common.shadow,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  badgeWrap: { width: 88, height: 88, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 88, height: 88, borderRadius: 44 },
  badge: { width: 62, height: 62, borderRadius: 31, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 21, fontWeight: '800', letterSpacing: -0.6, marginTop: 14, textAlign: 'center' },
  message: { fontSize: 14.5, lineHeight: 21, marginTop: 6, textAlign: 'center', paddingHorizontal: 8 },
  actions: { flexDirection: 'row', alignSelf: 'stretch', gap: 10, marginTop: 24 },
  flex: { flex: 1 },
  button: { height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  label: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2 },
});
