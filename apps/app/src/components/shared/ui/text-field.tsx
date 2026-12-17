import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Eye, EyeOff } from 'lucide-react-native';

import { useFieldFocused } from '@/components/shared/ui/form-scroll-view';
import { useTheme } from '@/lib/shared/use-theme';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Fixed text before the input, e.g. "+91". */
  prefix?: string;
  error?: string;
};

/** Labelled input. The border shows focus, or the error in red. A secret field gets an eye to show or hide it. */
export function TextField({ label, prefix, error, onFocus, onBlur, secureTextEntry, ...input }: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const fieldFocused = useFieldFocused();
  const border = error ? theme.danger : focused ? theme.primary : theme.field;

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <View style={[styles.field, input.multiline && styles.fieldMulti, { backgroundColor: theme.field, borderColor: border }]}>
        {prefix ? (
          <>
            <Text style={[styles.prefix, { color: theme.fg }]}>{prefix}</Text>
            <View style={[styles.divider, { backgroundColor: theme.faint }]} />
          </>
        ) : null}
        <TextInput
          {...input}
          secureTextEntry={secureTextEntry && !shown}
          aria-label={label}
          placeholderTextColor={theme.muted}
          // Highlight at ~33% so the selected text stays readable; cursor and handles stay solid.
          selectionColor={`${theme.primary}55`}
          cursorColor={theme.primary}
          selectionHandleColor={theme.primary}
          onFocus={(e) => {
            setFocused(true);
            fieldFocused?.();
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, input.multiline && styles.inputMulti, { color: theme.fg }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
        {secureTextEntry ? (
          <Pressable
            role="button"
            aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            hitSlop={12}
            onPress={() => setShown((v) => !v)}
            style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
          >
            {shown ? <EyeOff size={20} color={theme.muted} strokeWidth={2} /> : <Eye size={20} color={theme.muted} strokeWidth={2} />}
          </Pressable>
        ) : null}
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
  // Multiline grows with its text (up to about 5 lines) instead of cutting the second line.
  fieldMulti: { height: undefined, minHeight: 54, alignItems: 'stretch', paddingVertical: 14 },
  inputMulti: { height: undefined, maxHeight: 120, textAlignVertical: 'top' },
  error: { fontSize: 12.5, fontWeight: '500', paddingHorizontal: 2 },
});
