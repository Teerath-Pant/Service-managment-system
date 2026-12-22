import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { Plus } from 'lucide-react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { CardListSkeleton } from '@/components/shared/screen-skeletons';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { useAddBank, useBankAccounts, useRemoveBank, useSetPrimaryBank } from '@/lib/partner';

const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** Where payouts go, laid out like a settings page: a headline, then one grouped list of accounts. */
export default function BankScreen() {
  const theme = useTheme();
  const bankList = useBankAccounts();
  const banks = bankList.data ?? [];
  const primary = useSetPrimaryBank();
  const remove = useRemoveBank();
  const [adding, setAdding] = useState(false);

  return (
    <View style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <ScreenHeader title="Bank accounts" />
      {bankList.isPending ? (
        <CardListSkeleton count={2} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.headline}>
            <Text role="heading" style={[styles.headlineTitle, { color: theme.fg }]}>
              Payout account
            </Text>
            <Text style={[styles.headlineNote, { color: theme.muted }]}>
              {banks.length ? 'Your earnings are paid into the primary account.' : 'Add the account your earnings should be paid into.'}
            </Text>
          </View>

          <View style={[styles.group, { backgroundColor: theme.surface }]}>
            {banks.map((b) => (
              <View key={b.id} style={[styles.row, { borderColor: theme.line }]}>
                <View style={styles.top}>
                  <Text numberOfLines={1} style={[styles.rowTitle, { color: theme.fg }]}>
                    {b.bankName}
                  </Text>
                  <View style={styles.state}>
                    <View style={[styles.stateDot, { backgroundColor: b.verified ? theme.good : theme.warn }]} />
                    <Text style={[styles.stateText, { color: theme.muted }]}>{b.isPrimary ? 'Primary · ' : ''}{b.verified ? 'Verified' : 'Not verified'}</Text>
                  </View>
                </View>
                <Text style={[styles.rowNote, { color: theme.muted }]}>
                  {b.accountHolderName} · {`•••• ${b.accountNumber.slice(-4)}`} · {b.ifscCode}
                </Text>
                <View style={styles.actions}>
                  {b.isPrimary ? null : (
                    <Text role="button" onPress={() => primary.mutate({ id: b.id })} style={[styles.action, { color: theme.icon }]}>
                      Make primary
                    </Text>
                  )}
                  <Text role="button" onPress={() => remove.mutate({ id: b.id })} style={[styles.action, { color: theme.danger }]}>
                    Remove
                  </Text>
                </View>
              </View>
            ))}
            <Tap label="Add bank account" onPress={() => setAdding(true)} to={0.99}>
              <View style={[styles.add, banks.length > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.line }]}>
                <Plus size={19} color={theme.icon} strokeWidth={2.4} />
                <Text style={[styles.addText, { color: theme.icon }]}>Add bank account</Text>
              </View>
            </Tap>
          </View>
          <Text style={[styles.footer, { color: theme.muted }]}>Only the last 4 digits of an account number are shown here.</Text>
        </ScrollView>
      )}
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

  // The row is in the list the moment Save is pressed, so the sheet closes at once. What was typed stays until the
  // server has accepted it: if it says no, the row goes, an error shows, and the details are still there on reopening.
  const submit = () => {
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
        },
      },
    );
    onClose();
  };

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
      <Button label="Save" onPress={submit} disabled={!valid || add.isPending} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 40 },
  headline: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  headlineTitle: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.8 },
  headlineNote: { fontSize: 15, lineHeight: 21, marginTop: 4 },
  group: { marginHorizontal: 16, borderRadius: 14, overflow: 'hidden' },
  row: { paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth, gap: 4 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowTitle: { flex: 1, fontSize: 16, fontWeight: '500' },
  rowNote: { fontSize: 13.5, lineHeight: 19, fontVariant: ['tabular-nums'] },
  state: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stateDot: { width: 7, height: 7, borderRadius: 3.5 },
  stateText: { fontSize: 13.5 },
  actions: { flexDirection: 'row', gap: 18, marginTop: 6 },
  action: { fontSize: 14, fontWeight: '500' },
  add: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 16 },
  addText: { fontSize: 16, fontWeight: '500' },
  footer: { fontSize: 12.5, lineHeight: 18, marginHorizontal: 20, marginTop: 8 },
});
