import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/lib/shared/use-theme';

/** Heading and a paragraph clamped to three lines until "Read more". */
export function ReadMore({ title, text }: { title: string; text: string }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
      <Text numberOfLines={open ? undefined : 3} style={[styles.body, { color: theme.muted }]}>
        {text}
      </Text>
      <Pressable role="button" aria-expanded={open} hitSlop={8} onPress={() => setOpen((v) => !v)} style={styles.toggle}>
        <Text style={[styles.toggleLabel, { color: theme.fg }]}>{open ? 'Read less' : 'Read more'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  body: { fontSize: 14.5, lineHeight: 22 },
  toggle: { alignSelf: 'flex-start', marginTop: 8 },
  toggleLabel: { fontSize: 13.5, fontWeight: '700' },
});
