import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { toast } from 'sonner-native';
import { Check, PencilLine, Plus, Trash2 } from 'lucide-react-native';

import { BottomSheet, CLOSE_MS } from '@/components/shared/ui/bottom-sheet';
import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
import { useTheme } from '@/lib/shared/use-theme';
import { useDeleteAddress } from '@/lib/user/addresses';
import { useAppStore } from '@/lib/shared/app-store';

type Props = { open: boolean; selected: string | null; onSelect: (id: string) => void; onClose: () => void };

/** "Service at" bottom sheet for picking a saved address, with links to add or edit one. */
export function AddressSheet({ open, selected, onSelect, onClose }: Props) {
  const theme = useTheme();
  const { addresses, addressesLoading, user } = useAppStore();
  const remove = useDeleteAddress();
  const openForm = (id?: string) => {
    // A second tap while the sheet is leaving would push the form twice.
    if (!open) return;
    onClose();
    // The sheet leaves first, then the screen slides in: both at once stutters.
    setTimeout(() => {
      if (!user) return router.push('/login');
      router.push(id ? { pathname: '/address-form', params: { id } } : '/address-form');
    }, CLOSE_MS);
  };
  // The address being asked about; kept after closing so the dialog's title stays while it leaves.
  const [doomed, setDoomed] = useState({ id: '', label: '' });
  const [asking, setAsking] = useState(false);
  const confirmDelete = (id: string, label: string) => {
    setDoomed({ id, label });
    setAsking(true);
  };
  return (
    <BottomSheet open={open} onClose={onClose} title="Service at">
      {addressesLoading ? <ActivityIndicator color={theme.muted} /> : null}
      {!addressesLoading && addresses.length === 0 ? (
        <Text style={[styles.empty, { color: theme.muted }]}>No saved addresses yet. Add one so professionals know where to come.</Text>
      ) : null}
      {addresses.map(({ id, label, street, detail, unserved, icon: Icon }) => {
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
              {unserved ? <Text style={[styles.detail, styles.unserved, { color: theme.danger }]}>We don&apos;t serve this pincode yet</Text> : null}
            </View>
            {on ? (
              <Animated.View entering={ZoomIn.duration(180)} style={[styles.check, { backgroundColor: theme.accent }]}>
                <Check size={14} color={theme.onAccent} strokeWidth={3.2} />
              </Animated.View>
            ) : null}
            <Pressable role="button" aria-label={`Edit ${label}`} hitSlop={10} onPress={() => openForm(id)} style={({ pressed }) => [styles.edit, { opacity: pressed ? 0.5 : 1 }]}>
              <PencilLine size={17} color={theme.muted} strokeWidth={2.2} />
            </Pressable>
            <Pressable
              role="button"
              aria-label={`Delete ${label}`}
              hitSlop={10}
              disabled={remove.isPending}
              onPress={() => confirmDelete(id, label)}
              style={({ pressed }) => [styles.edit, { opacity: pressed || remove.isPending ? 0.5 : 1 }]}
            >
              <Trash2 size={17} color={theme.danger} strokeWidth={2.2} />
            </Pressable>
          </Pressable>
        );
      })}
      <Pressable role="button" aria-label="Add a new address" onPress={() => openForm()} style={({ pressed }) => [styles.add, { opacity: pressed ? 0.55 : 1 }]}>
        <Plus size={18} color={theme.accentInk} strokeWidth={2.6} />
        <Text style={[styles.addLabel, { color: theme.accentInk }]}>Add a new address</Text>
      </Pressable>
      {/* Inside the sheet: a Modal opened beside another one is unreliable on Android, a nested one is fine. */}
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        // If the deleted one was picked, the store falls back to the default address.
        onConfirm={() => remove.mutate({ id: doomed.id }, { onSuccess: () => toast.success('Address deleted') })}
        title={`Delete ${doomed.label}?`}
        message="It is removed from your saved addresses. Past bookings keep it."
        confirmLabel="Delete"
        cancelLabel="Keep"
        danger
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 68, borderRadius: 18, borderWidth: 1.5, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  label: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2 },
  detail: { fontSize: 13.5, marginTop: 2 },
  unserved: { fontSize: 11.5, fontWeight: '500' },
  check: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  edit: { padding: 4 },
  add: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addLabel: { fontSize: 15, fontWeight: '700' },
  empty: { fontSize: 14, lineHeight: 20, textAlign: 'center', paddingHorizontal: 12 },
});
