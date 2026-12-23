import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { router, useFocusEffect } from 'expo-router';
import { toast } from 'sonner-native';
import { ArrowDownLeft, ArrowUpRight, Clock, Landmark, type LucideIcon } from 'lucide-react-native';

import { afterSheetClose, BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { RowListSkeleton } from '@/components/shared/screen-skeletons';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { useEarnings, usePartnerWallet, usePayouts, useWithdraw } from '@/lib/partner';
import { money } from '@/lib/shared/format';
import { morePages } from '@/lib/shared/rpc';

type Tab = 'earnings' | 'payouts';
const TABS = [
  { key: 'earnings' as const, label: 'Earnings' },
  { key: 'payouts' as const, label: 'Withdrawals' },
];
const PAYOUT_LABEL = { pending: 'Requested', processing: 'Processing', paid: 'Paid', failed: 'Failed' } as const;
type Earning = NonNullable<ReturnType<typeof useEarnings>['data']>['items'][number];
type Payout = NonNullable<ReturnType<typeof usePayouts>['data']>['items'][number];

/** One line of the history: a day heading, or an earning or a withdrawal. */
type Entry = { kind: 'day'; id: string; label: string } | { kind: 'row'; id: string; item: Earning | Payout };

const dayHeading = (iso: string | Date) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

/** Newest first, with a heading above the first row of each day. */
function withDays(rows: (Earning | Payout)[]): Entry[] {
  const out: Entry[] = [];
  let last = '';
  for (const item of rows) {
    const label = dayHeading(item.createdAt);
    if (label !== last) out.push({ kind: 'day', id: `day-${label}`, label });
    last = label;
    out.push({ kind: 'row', id: item.id, item });
  }
  return out;
}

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
  const held = Number(w?.heldBalance ?? 0);
  const onItsWay = Number(w?.pendingWithdrawal ?? 0);

  const refresh = () => Promise.all([wallet.refetch(), earnings.refetch(), payouts.refetch()]);
  const list = tab === 'earnings' ? earnings : payouts;
  const rows: (Earning | Payout)[] = list.data?.items ?? [];
  const entries = withDays(rows);
  const noBank = !!w && !w.hasBankAccount;

  // Where the money is, in the order it travels: waiting out the hold, ready to take, paid to the bank.
  const stages = [
    { label: 'Pending', value: held, color: common.star },
    { label: 'Available', value: available, color: common.white },
    { label: 'Withdrawn', value: Number(w?.totalWithdrawn ?? 0), color: '#3DDC84' },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Wallet" fill={theme.head} start />
      {/* Virtualized history: only the rows near the screen are built. */}
      <FlatList<Entry>
        data={entries}
        keyExtractor={(e) => e.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        initialNumToRender={10}
        refreshControl={<ThemedRefreshControl onRefresh={refresh} />}
        {...morePages(list)}
        ListFooterComponent={
          <View>
            {list.isFetchingNextPage ? <ActivityIndicator style={styles.loading} color={theme.muted} /> : null}
            {tab === 'earnings' && w && (held > 0 || noBank) ? (
              <View style={[styles.info, { backgroundColor: theme.field }]}>
                <Text style={[styles.infoText, { color: theme.muted }]}>
                  {held > 0 ? 'Pending money moves to Available when the payment clears.' : ''}
                  {held > 0 && noBank ? ' ' : ''}
                  {noBank ? 'Add your bank account now so you can withdraw it straight away.' : ''}
                </Text>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          list.isPending ? (
            <RowListSkeleton count={5} lead={44} trailing rowStyle={styles.skeletonRow} style={styles.ghost} />
          ) : (
            <View style={styles.emptyBox}>
              <Text style={[styles.empty, { color: theme.muted }]}>{tab === 'earnings' ? 'Finish a job and your earnings show up here.' : 'No withdrawals yet.'}</Text>
            </View>
          )
        }
        renderItem={({ item: e, index }) =>
          e.kind === 'day' ? (
            <Text style={[styles.day, { color: theme.muted }]}>{e.label}</Text>
          ) : (
            <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 50).duration(300)}>
              <HistoryRow item={e.item} />
            </Animated.View>
          )
        }
        ListHeaderComponent={
          <View>
            <View style={[styles.hero, { backgroundColor: theme.head }]}>
              <Text style={[styles.heroLabel, { color: common.onHeadMuted }]}>Available to withdraw</Text>
              <View style={styles.balanceRow}>
                <Text style={[styles.balance, { color: common.white, opacity: w ? 1 : 0.45 }]}>{money(available)}</Text>
                <View style={styles.earned}>
                  <Text style={[styles.earnedLabel, { color: common.onHeadMuted }]}>Total earned</Text>
                  <Text style={[styles.earnedValue, { color: common.white }]}>{w ? money(Number(w.totalEarned)) : '–'}</Text>
                </View>
              </View>

              <View style={styles.stages}>
                {stages.map((st) => (
                  <View key={st.label} style={styles.stage}>
                    <View style={[styles.bar, { backgroundColor: st.value > 0 ? st.color : common.onHeadFill }]} />
                    <Text style={[styles.stageValue, { color: common.white }]}>{w ? money(st.value) : '–'}</Text>
                    <Text style={[styles.stageLabel, { color: common.onHeadMuted }]}>{st.label}</Text>
                  </View>
                ))}
              </View>
              {onItsWay > 0 ? <Text style={[styles.onItsWay, { color: common.onHeadMuted }]}>{money(onItsWay)} is on its way to your bank</Text> : null}

              <Tap
                label={noBank ? 'Add a bank account to withdraw' : 'Withdraw'}
                disabled={!w || (!noBank && available <= 0)}
                onPress={() => (noBank ? router.push('/partner/bank') : setWithdrawing(true))}
                to={0.97}
              >
                <View style={[styles.cta, { backgroundColor: common.white, opacity: !w || (!noBank && available <= 0) ? 0.55 : 1 }]}>
                  {noBank ? <Landmark size={18} color={common.ink} strokeWidth={2.2} /> : <ArrowUpRight size={18} color={common.ink} strokeWidth={2.4} />}
                  <Text style={[styles.ctaText, { color: common.ink }]}>{noBank ? 'Add bank account' : 'Withdraw'}</Text>
                </View>
              </Tap>
            </View>

            {/* The white sheet rides up over the blue, tabs on its edge. */}
            <View style={[styles.sheet, { backgroundColor: theme.bg }]}>
              <View style={[styles.tabs, { borderColor: theme.line }]}>
                {TABS.map((t) => {
                  const on = t.key === tab;
                  return (
                    <Tap key={t.key} label={t.label} role="button" onPress={() => setTab(t.key)} to={0.97}>
                      <View style={[styles.tab, { borderColor: on ? theme.primary : 'transparent' }]}>
                        <Text style={[styles.tabText, { color: on ? theme.fg : theme.muted, fontWeight: on ? '700' : '600' }]}>{t.label}</Text>
                      </View>
                    </Tap>
                  );
                })}
              </View>
            </View>
          </View>
        }
      />
      <WithdrawSheet open={withdrawing} onClose={() => setWithdrawing(false)} available={available} />
    </View>
  );
}

/** One earning or withdrawal: a small icon square, what it was, the amount and its state. */
function HistoryRow({ item }: { item: Earning | Payout }) {
  const theme = useTheme();
  const time = new Date(item.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  if ('netAmount' in item) {
    const settled = item.status === 'settled';
    return (
      <View style={styles.row}>
        <Lead icon={settled ? ArrowDownLeft : Clock} color={settled ? theme.good : theme.warn} bg={settled ? theme.goodSoft : theme.warnSoft} />
        <View style={styles.flex}>
          <Text numberOfLines={1} style={[styles.title, { color: theme.fg }]}>
            {item.serviceName ?? `Job #${item.bookingNumber}`}
          </Text>
          <Text numberOfLines={1} style={[styles.note, { color: theme.muted }]}>
            {time}, job price {money(Number(item.grossAmount))}
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={[styles.amount, { color: theme.fg }]}>{money(Number(item.netAmount))}</Text>
          <Text style={[styles.state, { color: settled ? theme.good : theme.warn }]}>{settled ? 'Settled' : 'Pending'}</Text>
        </View>
      </View>
    );
  }
  const color = item.status === 'paid' ? theme.good : item.status === 'failed' ? theme.danger : theme.warn;
  return (
    <View style={styles.row}>
      <Lead icon={ArrowUpRight} color={theme.fg} bg={theme.field} />
      <View style={styles.flex}>
        <Text style={[styles.title, { color: theme.fg }]}>Withdrawal</Text>
        <Text numberOfLines={1} style={[styles.note, { color: theme.muted }]}>
          {time}
          {item.referenceId ? `, ref ${item.referenceId}` : ''}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: theme.fg }]}>{money(Number(item.amount))}</Text>
        <Text style={[styles.state, { color }]}>{PAYOUT_LABEL[item.status]}</Text>
      </View>
    </View>
  );
}

/** Small rounded square at the start of a history row. */
function Lead({ icon: Icon, color, bg }: { icon: LucideIcon; color: string; bg: string }) {
  return (
    <View style={[styles.lead, { backgroundColor: bg }]}>
      <Icon size={20} color={color} strokeWidth={2.2} />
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
          setAmount('');
          onClose();
          afterSheetClose(() => toast.success('Withdrawal requested', { description: 'Our team pays it into your primary bank account.' }));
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
  ghost: { gap: 4, paddingTop: 8 },
  skeletonRow: { paddingVertical: 10 },
  content: { paddingBottom: 32 },
  // The blue block: runs on from the header bar, edge to edge. The white sheet below covers its bottom edge.
  hero: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 44, gap: 14 },
  heroLabel: { fontSize: 13.5, fontWeight: '500' },
  balanceRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -6 },
  balance: { fontSize: 38, fontWeight: '700', letterSpacing: -1.2, fontVariant: ['tabular-nums'] },
  earned: { alignItems: 'flex-end', paddingBottom: 6 },
  earnedLabel: { fontSize: 11.5, fontWeight: '500' },
  earnedValue: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'], marginTop: 1 },
  stages: { flexDirection: 'row', gap: 8 },
  stage: { flex: 1, gap: 4 },
  bar: { height: 5, borderRadius: 3, marginBottom: 6 },
  stageValue: { fontSize: 14.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  stageLabel: { fontSize: 12, fontWeight: '500' },
  onItsWay: { fontSize: 12.5 },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 14 },
  ctaText: { fontSize: 14.5, fontWeight: '400' },
  sheet: { marginTop: -26, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 6 },
  tabs: { flexDirection: 'row', gap: 22, borderBottomWidth: StyleSheet.hairlineWidth },
  tab: { paddingVertical: 12, borderBottomWidth: 2, marginBottom: -StyleSheet.hairlineWidth },
  tabText: { fontSize: 15 },
  day: { fontSize: 13, fontWeight: '500', marginHorizontal: 20, marginTop: 20, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 10 },
  lead: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  right: { alignItems: 'flex-end', gap: 3 },
  title: { fontSize: 15.5, fontWeight: '700', letterSpacing: -0.2 },
  amount: { fontSize: 15.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  note: { fontSize: 12.5, marginTop: 2 },
  state: { fontSize: 12, fontWeight: '700' },
  info: { marginHorizontal: 20, marginTop: 24, padding: 16, borderRadius: 14 },
  infoText: { fontSize: 13.5, lineHeight: 20 },
  emptyBox: { alignItems: 'center', paddingTop: 24 },
  empty: { fontSize: 13.5, textAlign: 'center', marginTop: 12 },
  all: { fontSize: 13.5, fontWeight: '700', textAlign: 'right' },
});
