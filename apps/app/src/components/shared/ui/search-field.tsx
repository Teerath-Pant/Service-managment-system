import { useState, type ComponentRef, type RefObject } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Search, X } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

type Props = {
  value: string;
  onChange: (v: string) => void;
  inputRef: RefObject<ComponentRef<typeof TextInput> | null>;
  /** Called with the text when the keyboard's search key is pressed. */
  onSubmit?: (v: string) => void;
};

export function SearchField({ value, onChange, inputRef, onSubmit }: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.search, { backgroundColor: theme.field, borderColor: focused ? theme.accent : theme.field }]}>
      <Search size={18} color={focused ? theme.fg : theme.muted} strokeWidth={2.3} />
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search for ‘AC service’, ‘facial’…"
        placeholderTextColor={theme.muted}
        selectionColor={theme.accent}
        aria-label="Search services and professionals"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={() => onSubmit?.(value)}
        style={[styles.input, { color: theme.fg }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
      />
      {value.length > 0 && (
        <Animated.View entering={ZoomIn.duration(160)} exiting={ZoomOut.duration(120)}>
          <Pressable
            role="button"
            aria-label="Clear search"
            hitSlop={8}
            onPress={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            style={[styles.clear, { backgroundColor: theme.faint }]}
          >
            <X size={14} color={theme.field} strokeWidth={3} />
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  search: { height: 48, borderRadius: 14, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', paddingLeft: 13, paddingRight: 9, gap: 9 },
  input: { flex: 1, height: '100%', fontSize: 16, paddingVertical: 0 },
  clear: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
