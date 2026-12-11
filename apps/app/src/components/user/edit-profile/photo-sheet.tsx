import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, Images, Trash2, type LucideIcon } from 'lucide-react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { useTheme } from '@/lib/shared/use-theme';

type Props = { open: boolean; hasPhoto: boolean; onClose: () => void; onTake: () => void; onLibrary: () => void; onRemove: () => void };

/** Take, choose or remove the profile photo. */
export function PhotoSheet({ open, hasPhoto, onClose, onTake, onLibrary, onRemove }: Props) {
  const theme = useTheme();
  const rows: { icon: LucideIcon; label: string; onPress: () => void; danger?: boolean; disabled?: boolean }[] = [
    { icon: Camera, label: 'Take photo', onPress: onTake },
    { icon: Images, label: 'Choose from library', onPress: onLibrary },
    { icon: Trash2, label: 'Remove photo', onPress: onRemove, danger: true, disabled: !hasPhoto },
  ];

  return (
    <BottomSheet open={open} onClose={onClose} title="Profile photo">
      <Text style={[styles.hint, { color: theme.muted }]}>A clear photo helps professionals recognise you at the door.</Text>
      <View style={[styles.group, { backgroundColor: theme.field }]}>
        {rows.map(({ icon: Icon, label, onPress, danger, disabled }, i) => {
          const color = danger ? theme.danger : theme.fg;
          return (
            <View key={label}>
              {i > 0 ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
              <Pressable
                role="button"
                aria-label={label}
                aria-disabled={disabled}
                disabled={disabled}
                onPress={onPress}
                style={({ pressed }) => [styles.row, { opacity: disabled ? 0.35 : 1, backgroundColor: pressed ? theme.line : 'transparent' }]}
              >
                <View style={[styles.icon, { backgroundColor: theme.surface }]}>
                  <Icon size={19} color={color} strokeWidth={2.1} />
                </View>
                <Text style={[styles.label, { color }]}>{label}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14, marginTop: -4, paddingHorizontal: 2 },
  group: { marginTop: 14, borderRadius: 18, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 66 },
  row: { height: 62, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16, fontWeight: '600' },
});
