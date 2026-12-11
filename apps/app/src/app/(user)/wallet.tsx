import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemedRefreshControl } from '@/components/shared/ui/refresh-control';
import { ArrowDownLeft, ArrowUpRight, Info } from 'lucide-react-native';

import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { useTheme } from '@/lib/shared/use-theme';
import { useWalletBalance, useWalletHistory } from '@/lib/user/wallet';
import { money, shortDate } from '@/lib/shared/format';

/** Customer wallet: balance and every credit (refunds) and debit (request visiting charges). */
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
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<ThemedRefreshControl refreshing={balance.isRefetching} onRefresh={() => void Promise.all([balance.refetch(), history.refetch()])} />}
      >
        <View style={card}>
          <Text style={[styles.note, { color: theme.muted }]}>Balance</Text>
          <Text style={[styles.balance, { color: theme.fg }]}>{balance.data ? money(Number(balance.data.balance)) : ' '}</Text>
          <View style={[styles.info, { backgroundColor: theme.field }]}>
            <Info size={16} color={theme.fg} strokeWidth={2.2} />
            <Text style={[styles.infoText, { color: theme.fg }]}>
              Refunds are added here. The visiting charge for a service request is paid from it when the balance covers it. Wallet money can’t be withdrawn.
            </Text>
          </View>
        </View>

        <Text style={[styles.section, { color: theme.fg }]}>History</Text>
        {history.isPending ? (
          <ActivityIndicator style={styles.loading} color={theme.muted} />
        ) : items.length ? (
          items.map((t) => {
            const credit = t.type === 'credit';
            const Icon = credit ? ArrowDownLeft : ArrowUpRight;
            return (
              <View key={t.id} style={[card, styles.row]}>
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
          })
        ) : (
          <Text style={[styles.empty, { color: theme.muted }]}>No wallet activity yet.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  loading: { marginTop: 24 },
  content: { padding: 16, paddingTop: 4, gap: 12 },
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
