import { useEffect, useState, type ComponentRef, type RefObject } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LayoutAnimationConfig, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Search, X } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

const WORDS = ['AC service', 'home cleaning', 'facial', 'plumber', 'electrician', 'painting'];

type Props = {
  value: string;
  onChange: (v: string) => void;
  inputRef: RefObject<ComponentRef<typeof TextInput> | null>;
  /** Called with the text when the keyboard's search key is pressed. */
  onSubmit?: (v: string) => void;
  /** Field colour; the home header's coloured band uses the surface colour. */
  fill?: string;
};

export function SearchField({ value, onChange, inputRef, onSubmit, fill }: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const [word, setWord] = useState(0);
  const idle = value.length === 0;
  // The hint shows only while the field is empty and not being typed into.
  const hinting = idle && !focused;
  const bg = fill ?? theme.field;

  // While the field is empty and idle, the hint cycles through popular searches.
  useEffect(() => {
    if (!hinting) return;
    const t = setInterval(() => setWord((n) => (n + 1) % WORDS.length), 2600);
    return () => clearInterval(t);
  }, [hinting]);

  return (
    <View style={[styles.search, { backgroundColor: bg, borderColor: focused ? theme.accent : bg }]}>
      <Search size={18} color={focused ? theme.fg : theme.muted} strokeWidth={2.3} />
      <View style={styles.field}>
        {/* A native placeholder can't animate, so this sits over the empty input instead.
            It stays mounted and is hidden with opacity: unmounting it would play the word's
            exit animation, leaving the hint over the first typed letters for a moment. */}
        <View pointerEvents="none" style={[styles.hint, { opacity: hinting ? 1 : 0 }]}>
          <Text style={[styles.hintText, { color: theme.muted }]}>Search for </Text>
          <View style={styles.wordBox}>
            <LayoutAnimationConfig skipEntering>
              <Animated.Text key={word} entering={FadeInDown.duration(320)} exiting={FadeOutUp.duration(320)} numberOfLines={1} style={[styles.hintText, styles.word, { color: theme.muted }]}>
                {WORDS[word]}
              </Animated.Text>
            </LayoutAnimationConfig>
          </View>
        </View>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={theme.accent}
          aria-label="Search services and professionals"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={() => onSubmit?.(value)}
          style={[styles.input, { color: theme.fg }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
      </View>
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
            <X size={14} color={bg} strokeWidth={3} />
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  search: { height: 48, borderRadius: 14, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', paddingLeft: 13, paddingRight: 9, gap: 9 },
  field: { flex: 1, height: '100%', justifyContent: 'center' },
  input: { flex: 1, height: '100%', fontSize: 16, paddingVertical: 0 },
  hint: { ...StyleSheet.absoluteFill, flexDirection: 'row', alignItems: 'center' },
  hintText: { fontSize: 16, lineHeight: 22 },
  // The outgoing and incoming words overlap here, so the row never jumps.
  wordBox: { flex: 1, height: 22, overflow: 'hidden' },
  word: { position: 'absolute', left: 0, right: 0, top: 0 },
  clear: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
