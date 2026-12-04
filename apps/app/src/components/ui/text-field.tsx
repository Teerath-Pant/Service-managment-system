import { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Fixed text before the input, e.g. "+91". */
  prefix?: string;
  error?: string;
};

/** Labelled input. The border shows focus, or the error in red. */
export function TextField({ label, prefix, error, onFocus, onBlur, ...input }: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const border = error ? theme.danger : focused ? theme.primary : theme.field;

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <View style={[styles.field, { backgroundColor: theme.field, borderColor: border }]}>
        {prefix ? (
          <>
            <Text style={[styles.prefix, { color: theme.fg }]}>{prefix}</Text>
            <View style={[styles.divider, { backgroundColor: theme.faint }]} />
          </>
        ) : null}
        <TextInput
          {...input}
          aria-label={label}
          placeholderTextColor={theme.muted}
          selectionColor={theme.primary}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, { color: theme.fg }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
      </View>
      {error ? (
        <Animated.Text entering={FadeIn.duration(180)} role="alert" style={[styles.error, { color: theme.danger }]}>
          {error}
        </Animated.Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', paddingHorizontal: 2 },
  field: { height: 54, borderRadius: 14, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 },
  prefix: { fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'] },
  divider: { width: StyleSheet.hairlineWidth * 2, height: 22 },
  input: { flex: 1, height: '100%', fontSize: 16, paddingVertical: 0 },
  error: { fontSize: 12.5, fontWeight: '500', paddingHorizontal: 2 },
});
