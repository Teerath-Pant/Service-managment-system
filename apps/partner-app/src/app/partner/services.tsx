import { useDeferredValue, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { toast } from 'sonner-native';
import { Plus, Trash2 } from 'lucide-react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { CardListSkeleton } from '@/components/shared/screen-skeletons';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { priceOf, usePackages } from '@/lib/shared/catalog';
import { useAddService, useMyServices, useRemoveService, useToggleService } from '@/lib/partner';
import { Toggle } from '@/components/shared/toggle';
import { money } from '@/lib/shared/format';

/** Packages this partner does. A booking only reaches partners who offer every package in it. */
export default function PartnerServicesScreen() {
  const theme = useTheme();
  const serviceList = useMyServices();
  const mine = serviceList.data?.items ?? [];
  const catalog = usePackages();
  const toggle = useToggleService();
  const remove = useRemoveService();
  const [adding, setAdding] = useState(false);
  // One lookup for every row, in place of a search through the whole catalog per row.
  const names = new Map(catalog.data.map((p) => [p.id, p.name]));
  // The row carries its own name; the catalog covers a row that was only just added.
  const nameOf = (s: (typeof mine)[number]) => s.packageName || (names.get(s.packageId) ?? 'Service');

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Services you offer" />
      {serviceList.isPending || catalog.isPending ? (
        <CardListSkeleton />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {mine.length ? null : <Text style={[styles.note, { color: theme.muted }]}>Add the services you do. You only get jobs for these.</Text>}
          {mine.map((s) => (
            <View key={s.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
              <Pressable role="switch" aria-checked={s.isActive} aria-label={`Offer ${nameOf(s)}`} disabled={!s.available} onPress={() => toggle.mutate({ id: s.id, isActive: !s.isActive })} style={styles.row}>
                <View style={styles.flex}>
                  <Text style={[styles.title, { color: s.available && s.isActive ? theme.fg : theme.muted }]}>{nameOf(s)}</Text>
                  <Text style={[styles.note, { color: theme.muted }]}>{!s.available ? 'Turned off by your franchise' : s.isActive ? 'Taking jobs' : 'Paused'}</Text>
                </View>
                <Toggle on={s.available && s.isActive} />
              </Pressable>
              <Tap label={`Remove ${nameOf(s)}`} onPress={() => remove.mutate({ id: s.id })} disabled={remove.isPending}>
                <Trash2 size={18} color={theme.danger} strokeWidth={2.2} />
              </Tap>
            </View>
          ))}
          <Button label="Add services" variant={mine.length ? 'outline' : 'primary'} onPress={() => setAdding(true)} />
        </ScrollView>
      )}
      <AddSheet open={adding} onClose={() => setAdding(false)} taken={new Set(mine.map((s) => s.packageId))} />
    </View>
  );
}

function AddSheet({ open, onClose, taken }: { open: boolean; onClose: () => void; taken: Set<string> }) {
  const theme = useTheme();
  const packages = usePackages().data;
  const add = useAddService();
  const [query, setQuery] = useState('');
  // The field follows each key at once; the list catches up when the phone has a moment.
  const q = useDeferredValue(query).trim().toLowerCase();
  const list = packages.filter((p) => !taken.has(p.id) && (!q || p.name.toLowerCase().includes(q))).slice(0, 30);

  return (
    <BottomSheet open={open} onClose={onClose} title="Add services">
      <TextField label="Search" placeholder="AC repair, cleaning…" value={query} onChangeText={setQuery} autoCorrect={false} />
      <ScrollView style={styles.sheetList} keyboardShouldPersistTaps="handled">
        {list.length ? null : <Text style={[styles.note, { color: theme.muted }]}>Nothing left to add.</Text>}
        {list.map((p) => (
          <Tap
            key={p.id}
            label={`Add ${p.name}`}
            disabled={add.isPending}
            onPress={() => add.mutate({ packageId: p.id, customPrice: null }, { onSuccess: () => toast.success(`${p.name} added`) })}
            to={0.98}
          >
            <View style={[styles.pick, { borderColor: theme.line }]}>
              <View style={styles.flex}>
                <Text style={[styles.title, { color: theme.fg }]}>{p.name}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>{money(priceOf(p).price)}</Text>
              </View>
              <Plus size={18} color={theme.fg} strokeWidth={2.4} />
            </View>
          </Tap>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, borderWidth: 1, padding: 14 },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 15.5, fontWeight: '700' },
  note: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  sheetList: { maxHeight: 380 },
  pick: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
