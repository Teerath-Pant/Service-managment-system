import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { useTheme } from '@/lib/shared/use-theme';

const MOVE = LinearTransition.duration(260);

/** White block on the grey cart page, Blinkit-style: a title and an optional note, then its content. */
export function CartSection({ title, note, delay = 0, children }: { title: string; note?: string; delay?: number; children: ReactNode }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(360)} layout={MOVE} style={[styles.card, { backgroundColor: theme.surface }]}>
      <View>
        <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
        {note ? <Text style={[styles.note, { color: theme.muted }]}>{note}</Text> : null}
      </View>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, padding: 14, gap: 14 },
  title: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  note: { fontSize: 12.5, fontWeight: '500', marginTop: 2 },
});
