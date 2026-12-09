import type { ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import { FormScrollView } from '@/components/ui/form-scroll-view';
import { Tap } from '@/components/ui/tap';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  subtitle: ReactNode;
  /** Shows a back button. */
  back?: boolean;
  hero?: ReactNode;
  children: ReactNode;
  /** Pinned to the bottom, above the keyboard: the main button and the switch link. */
  footer: ReactNode;
};

/** Shared frame for login, sign up and code verification. */
export function AuthShell({ title, subtitle, back, hero, children, footer }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={styles.bar}>
        {back ? (
          <Tap label="Go back" onPress={() => router.back()} to={0.9}>
            <View style={[styles.back, { backgroundColor: theme.field }]}>
              <ChevronLeft size={22} color={theme.fg} strokeWidth={2.4} />
            </View>
          </Tap>
        ) : null}
      </View>

      <FormScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {hero}
        <Animated.Text entering={FadeInDown.duration(400)} role="heading" style={[styles.title, { color: theme.fg }]}>
          {title}
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(60).duration(400)} style={[styles.subtitle, { color: theme.muted }]}>
          {subtitle}
        </Animated.Text>
        <Animated.View entering={FadeInDown.delay(120).duration(400)} style={styles.form}>
          {children}
        </Animated.View>
      </FormScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { height: 52, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'flex-start' },
  back: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  title: { fontSize: 30, lineHeight: 35, fontWeight: '800', letterSpacing: -1 },
  subtitle: { fontSize: 15.5, lineHeight: 22, marginTop: 8 },
  form: { marginTop: 28, gap: 18 },
  footer: { paddingHorizontal: 20, paddingTop: 12, gap: 16 },
});
