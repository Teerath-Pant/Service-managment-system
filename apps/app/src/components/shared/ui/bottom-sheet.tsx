import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { common } from '@/constants/colors';
import { AppToaster } from '@/components/shared/app-toaster';
import { useRegisterModal } from '@/lib/shared/modal-open';
import { useTheme } from '@/lib/shared/use-theme';

const OPEN = { duration: 320, easing: Easing.out(Easing.cubic) };
/** How long the sheet takes to leave; wait this long before pushing a screen from it. */
export const CLOSE_MS = 220;

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Colours the whole sheet; its title and grabber turn white, so pick a dark one. */
  color?: string;
  /** Drawn behind the content, over the whole sheet. */
  decor?: ReactNode;
};

/** Sheet that slides up over everything (tab bar included). Tap the backdrop or press back to close. */
export function BottomSheet({ open, onClose, title, children, color, decor }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(open);
  const t = useSharedValue(0);

  useRegisterModal(mounted);

  // Mount as soon as it opens; unmount only after the close animation.
  if (open && !mounted) setMounted(true);

  // Slide in only once the Modal is on screen (onShow); starting earlier, part of the slide
  // runs before the first frame and the sheet appears to jump.
  const slideIn = () => t.set(withTiming(1, OPEN));
  useEffect(() => {
    if (open) {
      // Reopened while still closing: the Modal is already shown, so onShow won't fire again.
      if (t.get() > 0) t.set(withTiming(1, OPEN));
      return;
    }
    t.set(withTiming(0, { duration: CLOSE_MS, easing: Easing.in(Easing.cubic) }));
    const id = setTimeout(() => setMounted(false), CLOSE_MS);
    return () => clearTimeout(id);
  }, [open, t]);

  const backdrop = useAnimatedStyle(() => ({ opacity: t.get() }));
  // Start a full screen below, so tall sheets never peek in before sliding.
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.get()) * height }] }));

  return (
    <Modal transparent visible={mounted} animationType="none" statusBarTranslucent navigationBarTranslucent onShow={slideIn} onRequestClose={onClose}>
      {/* Lifts the sheet above the keyboard; the sheet then shrinks and its content scrolls. */}
      <KeyboardAvoidingView behavior="padding" style={[styles.layer, { paddingTop: insets.top + 8 }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim }, backdrop]}>
          <Pressable role="button" aria-label="Close" onPress={onClose} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View role="dialog" aria-label={title} style={[styles.sheet, { backgroundColor: color ?? theme.surface, paddingBottom: insets.bottom + 16 }, sheet]}>
          {decor ? (
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              {decor}
            </View>
          ) : null}
          <View style={[styles.grabber, { backgroundColor: color ? common.onHeadFill : theme.line }]} />
          <Text style={[styles.title, { color: color ? common.white : theme.fg }]}>{title}</Text>
          {children}
        </Animated.View>
        <AppToaster inModal />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  layer: { flex: 1, justifyContent: 'flex-end' },
  sheet: { flexShrink: 1, overflow: 'hidden', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 16, paddingTop: 10, gap: 10 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.6, marginTop: 10, marginBottom: 4, paddingHorizontal: 4 },
});
