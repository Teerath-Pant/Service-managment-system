import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { FormScrollView } from '@/components/shared/ui/form-scroll-view';
import { TextField } from '@/components/shared/ui/text-field';
import { defaultWhen, WhenPicker, whenProblem } from '@/components/user/when-picker';
import { useTheme } from '@/lib/shared/use-theme';
import { useCreateBooking } from '@/lib/shared/bookings';
import { ChoiceCard } from '@/components/user/checkout/choice-card';
import { useAppStore } from '@/lib/shared/app-store';
import { dayLabel, money, timeLabel } from '@/lib/shared/format';

type Props = { open: boolean; onClose: () => void; packageId: string; addonIds: string[]; total: number };

/** Books one package (quantity 1) straight away with bookings.create: address and time, no cart. */
export function RequestSheet({ open, onClose, packageId, addonIds, total }: Props) {
  const theme = useTheme();
  const { addresses, address, setAddressId } = useAppStore();
  const create = useCreateBooking();
  const [when, setWhen] = useState(defaultWhen);
  const timeError = whenProblem(when);
  const [problem, setProblem] = useState('');
  const problemShort = problem.trim().length < 5;

  const send = () => {
    if (!address || timeError || problemShort) return;
    create.mutate(
      {
        addressId: address.id,
        scheduledAt: when,
        notes: problem.trim(),
        items: [{ packageId, quantity: 1, addonIds }],
      },
      {
        onSuccess: (b) => {
          onClose();
          router.push({ pathname: '/booking-confirmed', params: { id: b.id } });
        },
      },
    );
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Send request">
      <FormScrollView style={styles.body} contentContainerStyle={styles.gap}>
        <Text style={[styles.label, { color: theme.fg }]}>Service at</Text>
        {addresses.map((a) => (
          <ChoiceCard key={a.id} icon={a.icon} title={`${a.label} · ${a.street}`} note={a.detail} selected={a.id === address?.id} onPress={() => setAddressId(a.id)} />
        ))}
        <Pressable
          role="button"
          onPress={() => {
            onClose();
            router.push('/address-form');
          }}
          style={({ pressed }) => [styles.add, { opacity: pressed ? 0.55 : 1 }]}
        >
          <Plus size={17} color={theme.accentInk} strokeWidth={2.6} />
          <Text style={[styles.addLabel, { color: theme.accentInk }]}>{addresses.length ? 'Add another address' : 'Add an address'}</Text>
        </Pressable>

        <Text style={[styles.label, { color: theme.fg }]}>When</Text>
        <WhenPicker value={when} onChange={setWhen} />
        <Text style={[styles.note, { color: timeError ? theme.danger : theme.muted }]}>{timeError ?? `Visit: ${dayLabel(when)}, ${timeLabel(when)}`}</Text>
        <Text style={[styles.label, { color: theme.fg }]}>What is the problem?</Text>
        <TextField
          label="Describe it in a few words"
          placeholder="e.g. AC is running but not cooling since yesterday"
          value={problem}
          onChangeText={setProblem}
          multiline
          maxLength={300}
          error={problem.length > 0 && problemShort ? 'Tell us a little more' : undefined}
        />
        <Text style={[styles.note, { color: theme.muted }]}>Pay after service. Our team assigns a professional near you.</Text>
      </FormScrollView>
      <Button
        label={!address ? 'Add an address' : timeError ? 'Pick another time' : problemShort ? 'Describe the problem' : `Send request · ${money(total)}`}
        onPress={send}
        disabled={!address || !!timeError || problemShort}
        loading={create.isPending}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  // Shrinks when the keyboard is up, so the sheet still fits above it.
  body: { maxHeight: 460, flexShrink: 1 },
  gap: { gap: 10, paddingBottom: 6 },
  label: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2, marginTop: 4 },
  add: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addLabel: { fontSize: 14.5, fontWeight: '700' },
  note: { fontSize: 12.5, textAlign: 'center', marginTop: 4 },
});
