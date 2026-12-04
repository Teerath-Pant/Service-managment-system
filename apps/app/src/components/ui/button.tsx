import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { Tap } from './tap';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** `outline` is the quieter second action; `danger` turns its label red. */
  variant?: 'primary' | 'outline';
  danger?: boolean;
};

/** Main action button. While `loading` it shows a spinner and ignores taps. */
export function Button({ label, onPress, disabled, loading, variant = 'primary', danger }: Props) {
  const theme = useTheme();
  const off = disabled || loading;
  const outline = variant === 'outline';
  const ink = outline ? (danger ? theme.danger : theme.fg) : theme.onPrimary;

  return (
    <Tap label={label} onPress={onPress} disabled={off} to={0.97}>
      <View
        style={[
          styles.button,
          outline ? { borderWidth: 1, borderColor: theme.line } : { backgroundColor: theme.primary },
          { opacity: disabled && !loading ? 0.35 : 1 },
        ]}
      >
        {loading ? <ActivityIndicator color={ink} /> : null}
        <Text style={[styles.label, { color: ink }]}>{label}</Text>
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  button: { height: 56, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16 },
  label: { fontSize: 16.5, fontWeight: '700', letterSpacing: -0.2, fontVariant: ['tabular-nums'] },
});
