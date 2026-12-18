import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { router, useFocusEffect } from 'expo-router';
import { toast } from 'sonner-native';
import { ArrowDownLeft, ArrowUpRight, Landmark, type LucideIcon } from 'lucide-react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { RowListSkeleton } from '@/components/shared/screen-skeletons';
import { Segmented } from '@/components/shared/ui/segmented';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useEarnings, usePartnerWallet, usePayouts, useWithdraw } from '@/lib/partner';
import { money, shortDate } from '@/lib/shared/format';
import { morePages } from '@/lib/shared/rpc';

type Tab = 'earnings' | 'payouts';
const TABS = [
  { key: 'earnings' as const, label: 'Earnings' },
  { key: 'payouts' as const, label: 'Withdrawals' },
];
const PAYOUT_LABEL = { pending: 'Requested', processing: 'Processing', paid: 'Paid', failed: 'Failed' } as const;
type Earning = NonNullable<ReturnType<typeof useEarnings>['data']>['items'][number];
type Payout = NonNullable<ReturnType<typeof usePayouts>['data']>['items'][number];

/** Partner wallet (partnerWallet.*): what can be withdrawn, earnings per job after the platform fee, and withdrawals. */
export default function PartnerWalletScreen() {
  const theme = useTheme();
  // White clock and icons over the blue band while this screen is on screen.
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle('light');
      return () => StatusBar.setStyle('auto');
    }, []),
  );

  const wallet = usePartnerWallet();
  const earnings = useEarnings();
  const payouts = usePayouts();
  const [tab, setTab] = useState<Tab>('earnings');
  const [withdrawing, setWithdrawing] = useState(false);
  const w = wallet.data;
  const available = Number(w?.availableBalance ?? 0);
  const card = [styles.row, { backgroundColor: theme.surface, borderColor: theme.line }];

  const refresh = () => Promise.all([wallet.refetch(), earnings.refetch(), payouts.refetch()]);
  const list = tab === 'earnings' ? earnings : payouts;
  const rows: (Earning | Payout)[] = list.data?.items ?? [];
  const noBank = !!w && !w.hasBankAccount;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Wallet" fill={theme.head} start />
      {/* Virtualized history: only the rows near the screen are built. */}
      <FlatList<Earning | Payout>
        data={rows}
        keyExtractor={(r) => r.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Gap}
        initialNumToRender={10}
        refreshControl={<ThemedRefreshControl onRefresh={refresh} />}
        {...morePages(list)}
        ListFooterComponent={list.isFetchingNextPage ? <ActivityIndicator style={styles.loading} color={theme.muted} /> : undefined}
        ListEmptyComponent={
          list.isPending ? (
            <RowListSkeleton count={5} lead={42} trailing rowStyle={card} style={styles.ghost} />
          ) : (
            <View style={styles.emptyBox}>
              <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
                {tab === 'earnings' ? <ArrowDownLeft size={26} color={theme.fg} strokeWidth={1.9} /> : <Landmark size={26} color={theme.fg} strokeWidth={1.9} />}
              </View>
              <Text style={[styles.empty, { color: theme.muted }]}>{tab === 'earnings' ? 'Finish a job and your earnings show up here.' : 'No withdrawals yet.'}</Text>
            </View>
          )
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 50).duration(300)}>
            {'netAmount' in item ? (
              <View style={card}>
                <Lead icon={ArrowDownLeft} color={theme.good} bg={theme.goodSoft} />
                <View style={styles.flex}>
                  <Text numberOfLines={1} style={[styles.title, { color: theme.fg }]}>
                    {item.serviceName ?? `#${item.bookingNumber}`}
                  </Text>
                  <Text style={[styles.note, { color: theme.muted }]}>
                    Job {money(Number(item.grossAmount))} − commission {money(Number(item.platformFee))}
                  </Text>
                  <Text style={[styles.note, { color: theme.faint }]}>
                    #{item.bookingNumber} · {shortDate(new Date(item.createdAt).getTime())}
                  </Text>
                </View>
                <View style={styles.right}>
                  <Text style={[styles.amount, { color: theme.good }]}>+{money(Number(item.netAmount))}</Text>
                  {item.status === 'settled' ? <Chip label="Settled" color={theme.good} bg={theme.goodSoft} /> : <Chip label="Pending" color={theme.warn} bg={theme.warnSoft} />}
                </View>
              </View>
            ) : (
              <View style={card}>
                <Lead icon={ArrowUpRight} color={theme.fg} bg={theme.field} />
                <View style={styles.flex}>
                  <Text style={[styles.title, { color: theme.fg }]}>Withdrawal</Text>
                  <Text numberOfLines={1} style={[styles.note, { color: theme.muted }]}>
                    {shortDate(new Date(item.createdAt).getTime())}
                    {item.referenceId ? ` · Ref ${item.referenceId}` : ''}
                  </Text>
                </View>
                <View style={styles.right}>
                  <Text style={[styles.amount, { color: theme.fg }]}>{money(Number(item.amount))}</Text>
                  {item.status === 'paid' ? (
                    <Chip label={PAYOUT_LABEL.paid} color={theme.good} bg={theme.goodSoft} />
                  ) : item.status === 'failed' ? (
                    <Chip label={PAYOUT_LABEL.failed} color={theme.danger} bg={theme.dangerSoft} />
                  ) : (
                    <Chip label={PAYOUT_LABEL[item.status]} color={theme.warn} bg={theme.warnSoft} />
                  )}
                </View>
              </View>
            )}
          </Animated.View>
        )}
        ListHeaderComponent={
          <View>
            <View style={[styles.hero, { backgroundColor: theme.head }]}>
              <Text style={[styles.heroLabel, { color: common.onHeadMuted }]}>Available to withdraw</Text>
              <Text style={[styles.balance, { color: common.white, opacity: w ? 1 : 0.45 }]}>{money(available)}</Text>
              <View style={styles.stats}>
                {[
                  { label: 'Total earned', value: w?.totalEarned },
                  { label: 'Withdrawn', value: w?.totalWithdrawn },
                  { label: 'In process', value: w?.pendingWithdrawal },
                ].map((s) => (
                  <View key={s.label} style={[styles.stat, { backgroundColor: common.onHeadFill }]}>
                    <Text style={[styles.statValue, { color: common.white }]}>{s.value ? money(Number(s.value)) : '–'}</Text>
                    <Text style={[styles.statLabel, { color: common.onHeadMuted }]}>{s.label}</Text>
                  </View>
                ))}
              </View>
              <Tap
                label={noBank ? 'Add a bank account to withdraw' : 'Withdraw'}
                disabled={!w || (!noBank && available <= 0)}
                onPress={() => (noBank ? router.push('/partner/bank') : setWithdrawing(true))}
                to={0.97}
              >
                <View style={[styles.cta, { backgroundColor: common.white, opacity: !w || (!noBank && available <= 0) ? 0.55 : 1 }]}>
                  {noBank ? <Landmark size={18} color={theme.primary} strokeWidth={2.2} /> : <ArrowUpRight size={18} color={theme.primary} strokeWidth={2.4} />}
                  <Text style={[styles.ctaText, { color: theme.primary }]}>{noBank ? 'Add a bank account to withdraw' : 'Withdraw'}</Text>
                </View>
              </Tap>
            </View>
            <View style={styles.tabs}>
              <Segmented options={TABS} value={tab} onChange={setTab} label="Wallet history" />
            </View>
          </View>
        }
      />
      <WithdrawSheet open={withdrawing} onClose={() => setWithdrawing(false)} available={available} />
    </View>
  );
}

/** Round icon at the start of a history row. */
function Lead({ icon: Icon, color, bg }: { icon: LucideIcon; color: string; bg: string }) {
  return (
    <View style={[styles.lead, { backgroundColor: bg }]}>
      <Icon size={20} color={color} strokeWidth={2.4} />
    </View>
  );
}

/** Small status pill under a row's amount. */
function Chip({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      <Text style={[styles.chipText, { color }]}>{label}</Text>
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
  ghost: { gap: 12 },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  gap: { height: 10 },
  // Blue balance block: runs on from the header bar, edge to edge, rounded at the bottom.
  hero: { marginHorizontal: -16, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 20, gap: 14, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroLabel: { fontSize: 13.5, fontWeight: '600', textAlign: 'center' },
  balance: { fontSize: 40, fontWeight: '800', letterSpacing: -1.4, textAlign: 'center', fontVariant: ['tabular-nums'], marginTop: -8 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 14 },
  statValue: { fontSize: 14.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 11.5, fontWeight: '600', marginTop: 2 },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 25 },
  ctaText: { fontSize: 15.5, fontWeight: '800' },
  tabs: { paddingTop: 18, paddingBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth },
  lead: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  right: { alignItems: 'flex-end', gap: 5 },
  title: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  amount: { fontSize: 15.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  note: { fontSize: 12.5, marginTop: 2 },
  chip: { height: 20, paddingHorizontal: 8, borderRadius: 10, justifyContent: 'center' },
  chipText: { fontSize: 10.5, fontWeight: '700' },
  emptyBox: { alignItems: 'center', paddingTop: 24 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 13.5, textAlign: 'center', marginTop: 12 },
  all: { fontSize: 13.5, fontWeight: '700', textAlign: 'right' },
});

/** Space between history rows. */
const Gap = () => <View style={styles.gap} />;
