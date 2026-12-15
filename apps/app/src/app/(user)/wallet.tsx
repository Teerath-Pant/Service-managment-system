import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import { ArrowDownLeft, ArrowUpRight, Info } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { RowListSkeleton } from '@/components/shared/screen-skeletons';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { useTheme } from '@/lib/shared/use-theme';
import { useWalletBalance, useWalletHistory } from '@/lib/user/wallet';
import { money, shortDate } from '@/lib/shared/format';
import { morePages } from '@/lib/shared/rpc';

/** Customer wallet: balance and every credit (refunds) and debit. */
export default function WalletScreen() {
  const theme = useTheme();
  const balance = useWalletBalance();
  const history = useWalletHistory();
  const items = history.data?.items ?? [];
  // Plain blocks: no fill, no border.
  const card = styles.card;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Wallet" />
      {/* Virtualized history: only the rows near the screen are built. */}
      <FlatList
        data={items}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Gap}
        initialNumToRender={12}
        refreshControl={<ThemedRefreshControl onRefresh={() => Promise.all([balance.refetch(), history.refetch()])} />}
        {...morePages(history)}
        ListFooterComponent={history.isFetchingNextPage ? <ActivityIndicator style={styles.loading} color={theme.muted} /> : undefined}
        ListHeaderComponent={
          <View style={styles.head}>
            <View style={card}>
              <Text style={[styles.note, { color: theme.muted }]}>Balance</Text>
              {balance.data ? (
                <Text style={[styles.balance, { color: theme.fg }]}>{money(Number(balance.data.balance))}</Text>
              ) : (
                <Skeleton>
                  <Bone w={140} h={38} />
                </Skeleton>
              )}
              <View style={[styles.info, { backgroundColor: theme.field }]}>
                <Info size={16} color={theme.fg} strokeWidth={2.2} />
                <Text style={[styles.infoText, { color: theme.fg }]}>
                  Refunds are added here and can be used on your next booking. Wallet money can’t be withdrawn.
                </Text>
              </View>
            </View>
            <Text style={[styles.section, { color: theme.fg }]}>History</Text>
          </View>
        }
        ListEmptyComponent={
          history.isPending ? (
            <RowListSkeleton count={5} trailing rowStyle={styles.card} />
          ) : (
            <Text style={[styles.empty, { color: theme.muted }]}>No wallet activity yet.</Text>
          )
        }
        renderItem={({ item: t }) => {
          const credit = t.type === 'credit';
          const Icon = credit ? ArrowDownLeft : ArrowUpRight;
          return (
            <View style={[card, styles.row]}>
              <View style={[styles.icon, { backgroundColor: theme.field }]}>
                <Icon size={18} color={credit ? theme.good : theme.fg} strokeWidth={2.2} />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.title, { color: theme.fg }]}>{t.reason}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>
                  {shortDate(new Date(t.createdAt).getTime())} · Balance {money(Number(t.balanceAfter))}
                </Text>
              </View>
              <Text style={[styles.amount, { color: credit ? theme.good : theme.fg }]}>
                {credit ? '+' : '−'}
                {money(Number(t.amount))}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  loading: { marginTop: 24 },
  content: { padding: 16, paddingTop: 4 },
  head: { gap: 12, marginBottom: 12 },
  gap: { height: 12 },
  card: { paddingVertical: 10, gap: 10 },
  balance: { fontSize: 32, fontWeight: '800', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  info: { flexDirection: 'row', gap: 8, padding: 10, borderRadius: 12 },
  infoText: { flex: 1, fontSize: 12.5, lineHeight: 17, fontWeight: '600' },
  section: { fontSize: 16, fontWeight: '800', marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 14.5, fontWeight: '700' },
  note: { fontSize: 12.5, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  empty: { fontSize: 13.5, textAlign: 'center', marginTop: 16 },
});

/** Space between history rows. */
const Gap = () => <View style={styles.gap} />;
