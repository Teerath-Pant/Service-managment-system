import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';

const OPEN_MS = 320;
const CLOSE_MS = 220;

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };

/** Sheet that slides up over everything (tab bar included). Tap the backdrop or press back to close. */
export function BottomSheet({ open, onClose, title, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(open);
  const t = useSharedValue(0);

  // Mount as soon as it opens; unmount only after the close animation.
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open) {
      t.set(withTiming(1, { duration: OPEN_MS, easing: Easing.out(Easing.cubic) }));
      return;
    }
    t.set(withTiming(0, { duration: CLOSE_MS, easing: Easing.in(Easing.cubic) }));
    const id = setTimeout(() => setMounted(false), CLOSE_MS);
    return () => clearTimeout(id);
  }, [open, t]);

  const backdrop = useAnimatedStyle(() => ({ opacity: t.value }));
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.value) * 520 }] }));

  return (
    <Modal transparent visible={mounted} animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={styles.layer}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim }, backdrop]}>
          <Pressable role="button" aria-label="Close" onPress={onClose} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View role="dialog" aria-label={title} style={[styles.sheet, { backgroundColor: theme.surface, paddingBottom: insets.bottom + 16 }, sheet]}>
          <View style={[styles.grabber, { backgroundColor: theme.line }]} />
          <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  layer: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 16, paddingTop: 10, gap: 10 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.6, marginTop: 10, marginBottom: 4, paddingHorizontal: 4 },
});
