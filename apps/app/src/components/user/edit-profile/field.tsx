import { useEffect, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { Easing, FadeInDown, interpolate, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import type { LucideIcon } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

import { ROW } from './constants';

const WEB_INPUT = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

type Props = {
  icon: LucideIcon;
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  /** Shown before the text once the label has lifted, e.g. "+91 ". */
  prefix?: string;
  trailing?: ReactNode;
  footer?: ReactNode;
  error?: string | null;
  /** Differs from the saved value: shows a dot after the label. */
  changed?: boolean;
  /** Multi-line; the row grows with the text. */
  grow?: boolean;
  divider?: boolean;
  onBlurred?: () => void;
} & Omit<TextInputProps, 'value' | 'onChangeText' | 'style' | 'onFocus' | 'onBlur'>;

/** Card row with a leading icon and a label that floats up when the field is focused or filled. */
export function Field({ icon: Icon, label, value, onChangeText, prefix, trailing, footer, error, changed, grow, divider = true, onBlurred, ...input }: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const lifted = focused || value.length > 0;
  const lift = useSharedValue(lifted ? 1 : 0);
  const glow = useSharedValue(0);

  useEffect(() => {
    lift.set(withTiming(lifted ? 1 : 0, { duration: 180, easing: Easing.out(Easing.cubic) }));
    glow.set(withTiming(focused ? 1 : 0, { duration: 200 }));
  }, [lifted, focused, lift, glow]);

  const labelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(lift.get(), [0, 1], [0, -13]) }, { scale: interpolate(lift.get(), [0, 1], [1, 0.78]) }],
  }));
  const bar = useAnimatedStyle(() => ({ opacity: glow.get(), transform: [{ scaleY: interpolate(glow.get(), [0, 1], [0.3, 1]) }] }));

  const tone = error ? theme.danger : focused ? theme.primary : theme.muted;
  const shared = {
    ...input,
    value,
    onChangeText,
    onFocus: () => setFocused(true),
    onBlur: () => {
      setFocused(false);
      onBlurred?.();
    },
    'aria-label': label,
    'aria-invalid': !!error,
    selectionColor: `${theme.primary}55`,
    cursorColor: theme.primary,
    selectionHandleColor: theme.primary,
  };

  return (
    <View>
      <View style={styles.field}>
        <Animated.View pointerEvents="none" style={[styles.focusBar, { backgroundColor: theme.primary }, bar]} />
        <View style={styles.icon}>
          <Icon size={20} color={tone} strokeWidth={2} />
        </View>
        <View style={styles.body}>
          {grow ? (
            // An invisible copy of the text sets the height; the input stretches over it, so the row grows as you type.
            <View>
              <Text aria-hidden style={[styles.multiText, styles.sizer]}>
                {value + ' '}
              </Text>
              <TextInput {...shared} multiline textAlignVertical="top" style={[styles.fillAll, styles.multiText, styles.multiInput, { color: theme.fg }, WEB_INPUT]} />
            </View>
          ) : (
            <View style={styles.row}>
              {prefix && lifted ? <Text style={[styles.prefix, { color: theme.muted }]}>{prefix}</Text> : null}
              <TextInput {...shared} style={[styles.input, { color: theme.fg }, WEB_INPUT]} />
              {trailing}
            </View>
          )}
          {/* Drawn after the input so it sits on top; it never takes touches. */}
          <Animated.View pointerEvents="none" style={[styles.label, labelStyle]}>
            <Text style={[styles.labelText, { color: tone }]}>{label}</Text>
            {changed ? <EditedDot /> : null}
          </Animated.View>
          {error ? (
            <Animated.Text entering={FadeInDown.duration(180)} role="alert" style={[styles.error, { color: theme.danger }]}>
              {error}
            </Animated.Text>
          ) : null}
          {footer}
        </View>
      </View>
      {/* Page-colour line: reads as a gap between rows on the card's soft fill. */}
      {divider ? <View style={[styles.divider, { backgroundColor: theme.bg }]} /> : null}
    </View>
  );
}

/** Small dot that marks an edited row. */
export function EditedDot() {
  const theme = useTheme();
  return <Animated.View entering={ZoomIn.duration(220)} aria-label="Edited" style={[styles.editedDot, { backgroundColor: theme.primary }]} />;
}

export const fieldStyles = StyleSheet.create({
  divider: { height: 1, marginLeft: 52 },
});

const styles = StyleSheet.create({
  field: { flexDirection: 'row', paddingLeft: 16, paddingRight: 14 },
  focusBar: { position: 'absolute', left: 0, top: 14, bottom: 14, width: 3, borderTopRightRadius: 2, borderBottomRightRadius: 2 },
  icon: { width: 22, height: ROW, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, marginLeft: 14 },
  row: { flexDirection: 'row', alignItems: 'center' },
  prefix: { paddingTop: 21, fontSize: 16 },
  input: { flex: 1, minWidth: 0, height: ROW, paddingTop: 21, paddingBottom: 0, paddingHorizontal: 0, fontSize: 16 },
  multiText: { fontSize: 16, lineHeight: 22 },
  sizer: { marginTop: 29, minHeight: 44, opacity: 0 },
  multiInput: { paddingTop: 29, paddingBottom: 0, paddingHorizontal: 0 },
  fillAll: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  label: { position: 'absolute', left: 0, top: 0, height: ROW, flexDirection: 'row', alignItems: 'center', transformOrigin: 'left center' },
  labelText: { fontSize: 16 },
  editedDot: { width: 7, height: 7, borderRadius: 4, marginLeft: 7 },
  error: { fontSize: 13, marginTop: -3, marginBottom: 11 },
  divider: fieldStyles.divider,
});
