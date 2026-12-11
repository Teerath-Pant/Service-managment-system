import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import { router } from 'expo-router';
import { toast } from 'sonner-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Segmented } from '@/components/shared/ui/segmented';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { useEarnings, usePartnerWallet, usePayouts, useWithdraw } from '@/lib/partner';
import { money, shortDate } from '@/lib/shared/format';

type Tab = 'earnings' | 'payouts';
const TABS = [
  { key: 'earnings' as const, label: 'Earnings' },
  { key: 'payouts' as const, label: 'Withdrawals' },
];
const PAYOUT_LABEL = { pending: 'Requested', processing: 'Processing', paid: 'Paid', failed: 'Failed' } as const;

/** Partner wallet (partnerWallet.*): what can be withdrawn, earnings per job after the platform fee, and withdrawals. */
export default function PartnerWalletScreen() {
  const theme = useTheme();
  const wallet = usePartnerWallet();
  const earnings = useEarnings();
  const payouts = usePayouts();
  const [tab, setTab] = useState<Tab>('earnings');
  const [withdrawing, setWithdrawing] = useState(false);
  const w = wallet.data;
  const available = Number(w?.availableBalance ?? 0);
  // Balance card blue like the profile card; history rows on the soft grey field.
  const card = [styles.card, { backgroundColor: theme.field }];

  const refresh = () => void Promise.all([wallet.refetch(), earnings.refetch(), payouts.refetch()]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Wallet" />
      <ScrollView contentContainerStyle={styles.content} refreshControl={<ThemedRefreshControl refreshing={wallet.isRefetching} onRefresh={refresh} />}>
        <View style={[styles.card, { backgroundColor: theme.iconSoft }]}>
          <Text style={[styles.note, { color: theme.muted }]}>Available to withdraw</Text>
          <Text style={[styles.balance, { color: theme.fg }]}>{w ? money(available) : ' '}</Text>
          <View style={[styles.stats, { borderColor: theme.bg }]}>
            {[
              { label: 'Total earned', value: w?.totalEarned },
              { label: 'Withdrawn', value: w?.totalWithdrawn },
              { label: 'In process', value: w?.pendingWithdrawal },
            ].map((s) => (
              <View key={s.label} style={styles.stat}>
                <Text style={[styles.statValue, { color: theme.fg }]}>{s.value ? money(Number(s.value)) : '–'}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>{s.label}</Text>
              </View>
            ))}
          </View>
          {w && !w.hasBankAccount ? (
            <Button label="Add a bank account to withdraw" variant="outline" onPress={() => router.push('/partner/bank')} />
          ) : (
            <Button label="Withdraw" onPress={() => setWithdrawing(true)} disabled={!w || available <= 0} />
          )}
        </View>

        <Segmented options={TABS} value={tab} onChange={setTab} label="Wallet history" />

        {(tab === 'earnings' ? earnings : payouts).isPending ? (
          <ActivityIndicator style={styles.loading} color={theme.muted} />
        ) : tab === 'earnings' ? (
          earnings.data?.items.length ? (
            earnings.data.items.map((e) => (
              <View key={e.id} style={[card, styles.row]}>
                <View style={styles.flex}>
                  <Text style={[styles.title, { color: theme.fg }]}>{e.serviceName ?? `#${e.bookingNumber}`}</Text>
                  <Text style={[styles.note, { color: theme.muted }]}>
                    Job {money(Number(e.grossAmount))} − commission {money(Number(e.platformFee))}
                  </Text>
                  <Text style={[styles.note, { color: theme.muted }]}>
                    #{e.bookingNumber} · {shortDate(new Date(e.createdAt).getTime())}
                  </Text>
                </View>
                <View style={styles.right}>
                  <Text style={[styles.title, { color: theme.good }]}>+{money(Number(e.netAmount))}</Text>
                  <Text style={[styles.note, { color: theme.muted }]}>{e.status === 'settled' ? 'Settled' : 'Pending'}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={[styles.empty, { color: theme.muted }]}>Finish a job and your earnings show up here.</Text>
          )
        ) : payouts.data?.items.length ? (
          payouts.data.items.map((p) => (
            <View key={p.id} style={[card, styles.row]}>
              <View style={styles.flex}>
                <Text style={[styles.title, { color: theme.fg }]}>{money(Number(p.amount))}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>
                  {shortDate(new Date(p.createdAt).getTime())}
                  {p.referenceId ? ` · Ref ${p.referenceId}` : ''}
                </Text>
              </View>
              <Text style={[styles.title, { color: p.status === 'paid' ? theme.good : p.status === 'failed' ? theme.danger : theme.warn }]}>{PAYOUT_LABEL[p.status]}</Text>
            </View>
          ))
        ) : (
          <Text style={[styles.empty, { color: theme.muted }]}>No withdrawals yet.</Text>
        )}
      </ScrollView>
      <WithdrawSheet open={withdrawing} onClose={() => setWithdrawing(false)} available={available} />
    </View>
  );
}

function WithdrawSheet({ open, onClose, available }: { open: boolean; onClose: () => void; available: number }) {
  const theme = useTheme();
  const withdraw = useWithdraw();
  const [amount, setAmount] = useState('');
  const n = Number(amount);
  const error = amount && (!(n > 0) ? 'Enter an amount' : n > available ? `You can withdraw up to ${money(available)}` : undefined);

  const submit = () =>
    withdraw.mutate(
      { amount },
      {
        onSuccess: () => {
          toast.success('Withdrawal requested', { description: 'Our team pays it into your primary bank account.' });
          setAmount('');
          onClose();
        },
      },
    );

  return (
    <BottomSheet open={open} onClose={onClose} title="Withdraw">
      <TextField
        label={`Amount (up to ${money(available)})`}
        prefix="₹"
        value={amount}
        onChangeText={(v) => setAmount(v.replace(/[^\d.]/g, '').replace(/^(\d*\.\d{0,2}).*$/, '$1'))}
        keyboardType="decimal-pad"
        error={error || undefined}
      />
      <Text role="link" onPress={() => setAmount(String(available))} style={[styles.all, { color: theme.fg }]}>
        Withdraw all
      </Text>
      <Button label="Request withdrawal" onPress={submit} disabled={!amount || !!error} loading={withdraw.isPending} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  loading: { marginTop: 24 },
  content: { padding: 16, paddingTop: 4, gap: 12 },
  card: { borderRadius: 18, padding: 14, gap: 12 },
  balance: { fontSize: 32, fontWeight: '800', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  stats: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 12 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', alignItems: 'center' },
  right: { alignItems: 'flex-end' },
  title: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  note: { fontSize: 12.5, marginTop: 2 },
  empty: { fontSize: 13.5, textAlign: 'center', marginTop: 16 },
  all: { fontSize: 13.5, fontWeight: '700', textAlign: 'right' },
});
