import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { Trash2 } from 'lucide-react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { useAddBank, useBankAccounts, useRemoveBank, useSetPrimaryBank } from '@/lib/partner';

const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** Where payouts go: list, add, make primary, remove. */
export default function BankScreen() {
  const theme = useTheme();
  const banks = useBankAccounts().data ?? [];
  const primary = useSetPrimaryBank();
  const remove = useRemoveBank();
  const [adding, setAdding] = useState(false);

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Bank accounts" />
      <ScrollView contentContainerStyle={styles.content}>
        {banks.length ? null : <Text style={[styles.note, { color: theme.muted }]}>Add the account your earnings should be paid into.</Text>}
        {banks.map((b) => (
          <View key={b.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: b.isPrimary ? theme.primary : theme.line }]}>
            <View style={styles.row}>
              <View style={styles.flex}>
                <Text style={[styles.title, { color: theme.fg }]}>{b.bankName}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>
                  {b.accountHolderName} · ••••{b.accountNumber.slice(-4)} · {b.ifscCode}
                </Text>
              </View>
              <Tap label={`Remove ${b.bankName}`} onPress={() => remove.mutate({ id: b.id })} disabled={remove.isPending}>
                <Trash2 size={18} color={theme.danger} strokeWidth={2.2} />
              </Tap>
            </View>
            <View style={styles.row}>
              <Text style={[styles.tag, { color: b.verified ? theme.good : theme.warn }]}>{b.verified ? 'Verified' : 'Not verified yet'}</Text>
              {b.isPrimary ? (
                <Text style={[styles.tag, { color: theme.fg }]}>Primary</Text>
              ) : (
                <Text role="link" onPress={() => primary.mutate({ id: b.id })} style={[styles.tag, { color: theme.fg }]}>
                  Make primary
                </Text>
              )}
            </View>
          </View>
        ))}
        <Button label="Add bank account" variant={banks.length ? 'outline' : 'primary'} onPress={() => setAdding(true)} />
      </ScrollView>
      <AddBankSheet open={adding} onClose={() => setAdding(false)} first={!banks.length} />
    </View>
  );
}

function AddBankSheet({ open, onClose, first }: { open: boolean; onClose: () => void; first: boolean }) {
  const add = useAddBank();
  const [holder, setHolder] = useState('');
  const [number, setNumber] = useState('');
  const [confirm, setConfirm] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [bank, setBank] = useState('');
  const valid = holder.trim() && number.length >= 9 && confirm === number && IFSC.test(ifsc) && bank.trim();

  const submit = () =>
    add.mutate(
      { accountHolderName: holder.trim(), accountNumber: number, ifscCode: ifsc, bankName: bank.trim(), isPrimary: first },
      {
        onSuccess: () => {
          toast.success('Bank account added');
          setHolder('');
          setNumber('');
          setConfirm('');
          setIfsc('');
          setBank('');
          onClose();
        },
      },
    );

  return (
    <BottomSheet open={open} onClose={onClose} title="Add bank account">
      <TextField label="Account holder name" value={holder} onChangeText={setHolder} autoCapitalize="words" />
      <TextField label="Account number" value={number} onChangeText={(v) => setNumber(v.replace(/\D/g, '').slice(0, 18))} keyboardType="number-pad" secureTextEntry />
      <TextField
        label="Confirm account number"
        value={confirm}
        onChangeText={(v) => setConfirm(v.replace(/\D/g, '').slice(0, 18))}
        keyboardType="number-pad"
        error={confirm && confirm !== number ? 'Numbers don’t match' : undefined}
      />
      <TextField
        label="IFSC"
        placeholder="SBIN0001234"
        value={ifsc}
        onChangeText={(v) => setIfsc(v.toUpperCase().replace(/\s/g, '').slice(0, 11))}
        autoCapitalize="characters"
        autoCorrect={false}
        error={ifsc.length === 11 && !IFSC.test(ifsc) ? 'Not a valid IFSC' : undefined}
      />
      <TextField label="Bank name" value={bank} onChangeText={setBank} autoCapitalize="words" />
      <Button label="Save" onPress={submit} disabled={!valid} loading={add.isPending} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 12 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontSize: 15.5, fontWeight: '700' },
  note: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  tag: { fontSize: 12.5, fontWeight: '700' },
});
