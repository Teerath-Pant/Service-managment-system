import type { ReactNode } from 'react';
import { goBack } from '@/components/shared/ui/screen-header';
import { StyleSheet, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';

import { FormScrollView } from '@/components/shared/ui/form-scroll-view';
import { Logo } from '@/components/shared/ui/logo';
import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';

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
      {/* The wordmark sits on the left, or on the right when a back button takes the left. */}
      <View style={styles.bar}>
        {back ? (
          <Tap label="Go back" onPress={goBack} to={0.9}>
            <View style={[styles.back, { backgroundColor: theme.field }]}>
              <ChevronLeft size={22} color={theme.fg} strokeWidth={2.4} />
            </View>
          </Tap>
        ) : null}
        <Logo height={24} />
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
  bar: { height: 52, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  title: { fontSize: 30, lineHeight: 35, fontWeight: '800', letterSpacing: -1 },
  subtitle: { fontSize: 15.5, lineHeight: 22, marginTop: 8 },
  form: { marginTop: 28, gap: 18 },
  footer: { paddingHorizontal: 20, paddingTop: 12, gap: 16 },
});
