import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Check, PencilLine, Plus } from 'lucide-react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

type Props = { open: boolean; selected: string | null; onSelect: (id: string) => void; onClose: () => void };

/** "Service at" bottom sheet for picking a saved address, with links to add or edit one. */
export function AddressSheet({ open, selected, onSelect, onClose }: Props) {
  const theme = useTheme();
  const { addresses, addressesLoading, user } = useAppStore();
  const openForm = (id?: string) => {
    onClose();
    if (!user) return router.push('/login');
    router.push(id ? { pathname: '/address-form', params: { id } } : '/address-form');
  };
  return (
    <BottomSheet open={open} onClose={onClose} title="Service at">
      {addressesLoading ? <ActivityIndicator color={theme.muted} /> : null}
      {!addressesLoading && addresses.length === 0 ? (
        <Text style={[styles.empty, { color: theme.muted }]}>No saved addresses yet. Add one so professionals know where to come.</Text>
      ) : null}
      {addresses.map(({ id, label, street, detail, icon: Icon }) => {
        const on = id === selected;
        return (
          <Pressable
            key={id}
            role="radio"
            aria-checked={on}
            aria-label={`${label}, ${street}`}
            onPress={() => onSelect(id)}
            style={({ pressed }) => [
              styles.row,
              { borderColor: on ? theme.accent : theme.line, backgroundColor: on ? theme.accentSoft : pressed ? theme.field : theme.surface },
            ]}
          >
            <View style={[styles.icon, { backgroundColor: on ? theme.accent : theme.field }]}>
              <Icon size={18} color={on ? theme.onAccent : theme.fg} strokeWidth={2.2} />
            </View>
            <View style={styles.text}>
              <Text style={[styles.label, { color: theme.fg }]}>
                {label} · {street}
              </Text>
              <Text numberOfLines={1} style={[styles.detail, { color: theme.muted }]}>
                {detail}
              </Text>
            </View>
            {on ? (
              <Animated.View entering={ZoomIn.duration(180)} style={[styles.check, { backgroundColor: theme.accent }]}>
                <Check size={14} color={theme.onAccent} strokeWidth={3.2} />
              </Animated.View>
            ) : null}
            <Pressable role="button" aria-label={`Edit ${label}`} hitSlop={10} onPress={() => openForm(id)} style={({ pressed }) => [styles.edit, { opacity: pressed ? 0.5 : 1 }]}>
              <PencilLine size={17} color={theme.muted} strokeWidth={2.2} />
            </Pressable>
          </Pressable>
        );
      })}
      <Pressable role="button" aria-label="Add a new address" onPress={() => openForm()} style={({ pressed }) => [styles.add, { opacity: pressed ? 0.55 : 1 }]}>
        <Plus size={18} color={theme.accentInk} strokeWidth={2.6} />
        <Text style={[styles.addLabel, { color: theme.accentInk }]}>Add a new address</Text>
      </Pressable>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 68, borderRadius: 18, borderWidth: 1.5, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  label: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2 },
  detail: { fontSize: 13.5, marginTop: 2 },
  check: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  edit: { padding: 4 },
  add: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addLabel: { fontSize: 15, fontWeight: '700' },
  empty: { fontSize: 14, lineHeight: 20, textAlign: 'center', paddingHorizontal: 12 },
});
