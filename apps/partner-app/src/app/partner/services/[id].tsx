import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Plus, Trash2 } from 'lucide-react-native';

import { CardListSkeleton } from '@/components/shared/screen-skeletons';
import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { UnderlineTabs } from '@/components/shared/ui/underline-tabs';
import { Toggle } from '@/components/shared/toggle';
import { priceOf, useAllSubCategories, useCategory, usePackages, type Package } from '@/lib/shared/catalog';
import { money } from '@/lib/shared/format';
import { useAddService, useMyServices, useRemoveService, useToggleService } from '@/lib/partner';
import { useTheme } from '@/lib/shared/use-theme';

type Tab = 'offer' | 'add';
/** The change waiting for a yes: add this service, or remove this row. */
type Ask = { kind: 'add'; p: Package } | { kind: 'remove'; p: Package; id: string };

/** One service group in two tabs: the ones you offer (switch on or off, or remove) and the ones not added yet. */
export default function ServiceGroupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const [tab, setTab] = useState<Tab>('offer');
  const [ask, setAsk] = useState<Ask>();
  const [asking, setAsking] = useState(false);
  const confirm = (a: Ask) => {
    setAsk(a);
    setAsking(true);
  };
  const adding = ask?.kind === 'add';
  const category = useCategory(id);
  const subs = useAllSubCategories();
  const packages = usePackages();
  const mine = useMyServices();
  const add = useAddService();
  const toggle = useToggleService();
  const remove = useRemoveService();

  const subName = new Map(subs.data.filter((s) => s.categoryId === id).map((s) => [s.id, s.name]));
  const own = new Map((mine.data?.items ?? []).map((s) => [s.packageId, s]));
  const here = packages.data.filter((p) => subName.has(p.subcategoryId));
  const added = here.filter((p) => own.has(p.id));
  const rest = here.filter((p) => !own.has(p.id));
  const loading = subs.isPending || packages.isPending || mine.isPending;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title={category.data?.name ?? 'Services'} />
      {loading ? (
        <CardListSkeleton count={4} />
      ) : (
        <>
          <View style={styles.tabs}>
            <UnderlineTabs
              tabs={[
                { key: 'offer' as const, label: 'You offer' },
                { key: 'add' as const, label: 'Not added' },
              ]}
              tab={tab}
              onChange={setTab}
              counts={{ offer: added.length, add: rest.length }}
            />
          </View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {tab === 'offer' ? (
              added.length ? (
                <View style={[styles.group, { backgroundColor: theme.surface }]}>
                  {added.map((p, i) => {
                    const s = own.get(p.id)!;
                    // A stand-in row (just added, server not answered yet) has no real id to act on.
                    const settling = s.id.startsWith('adding-');
                    return (
                      <View key={p.id} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.line }]}>
                        <View style={styles.flex}>
                          <Text style={[styles.title, { color: s.isActive ? theme.fg : theme.muted }]}>{p.name}</Text>
                          <Text style={[styles.note, { color: theme.muted }]}>
                            {money(priceOf(p).price)} · {subName.get(p.subcategoryId)}
                          </Text>
                        </View>
                        <Pressable role="switch" aria-checked={s.isActive} aria-label={`Offer ${p.name}`} disabled={settling} onPress={() => toggle.mutate({ id: s.id, isActive: !s.isActive })} hitSlop={8} style={styles.switch}>
                          <Toggle on={s.isActive} />
                          <Text style={[styles.state, { color: s.isActive ? theme.good : theme.muted }]}>{s.isActive ? 'ON' : 'OFF'}</Text>
                        </Pressable>
                        <Tap label={`Remove ${p.name}`} disabled={settling} onPress={() => confirm({ kind: 'remove', p, id: s.id })}>
                          <View style={styles.trash}>
                            <Trash2 size={17} color={theme.danger} strokeWidth={2.2} />
                          </View>
                        </Tap>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text style={[styles.empty, { color: theme.muted }]}>Nothing added yet. Open “Not added” and tap Add.</Text>
              )
            ) : rest.length ? (
              <View style={[styles.group, { backgroundColor: theme.surface }]}>
                {rest.map((p, i) => (
                  <AddRow key={p.id} p={p} sub={subName.get(p.subcategoryId)} first={i === 0} onAdd={() => confirm({ kind: 'add', p })} />
                ))}
              </View>
            ) : (
              <Text style={[styles.empty, { color: theme.muted }]}>You offer every service here.</Text>
            )}
          </ScrollView>
        </>
      )}
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        onConfirm={() => {
          if (!ask) return;
          if (ask.kind === 'add') add.mutate({ packageId: ask.p.id, customPrice: null });
          else remove.mutate({ id: ask.id });
        }}
        icon={adding ? Plus : Trash2}
        danger={!adding}
        title={adding ? 'Add this service?' : 'Remove this service?'}
        message={adding ? `${ask?.p.name ?? ''} will start getting you jobs.` : `${ask?.p.name ?? ''} will be taken off your list. You will stop getting its jobs.`}
        confirmLabel={adding ? 'Yes, add' : 'Yes, remove'}
        cancelLabel="Cancel"
      />
    </View>
  );
}

function AddRow({ p, sub, first, onAdd }: { p: Package; sub: string | undefined; first: boolean; onAdd: () => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.row, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.line }]}>
      <View style={styles.flex}>
        <Text style={[styles.title, { color: theme.fg }]}>{p.name}</Text>
        <Text style={[styles.note, { color: theme.muted }]}>
          {money(priceOf(p).price)} · {sub}
        </Text>
      </View>
      <Tap label={`Add ${p.name}`} onPress={onAdd}>
        <View style={[styles.add, { backgroundColor: theme.primary }]}>
          <Plus size={16} color={theme.onPrimary} strokeWidth={2.6} />
          <Text style={[styles.addText, { color: theme.onPrimary }]}>Add</Text>
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 14, paddingBottom: 40 },
  tabs: { paddingHorizontal: 16 },
  empty: { fontSize: 14, lineHeight: 20, marginLeft: 2 },
  group: { borderRadius: 18, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  title: { fontSize: 15, fontWeight: '600' },
  note: { fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  switch: { alignItems: 'center', gap: 3 },
  state: { fontSize: 11.5, fontWeight: '800', letterSpacing: 0.6 },
  trash: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  add: { height: 36, paddingHorizontal: 14, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 4 },
  addText: { fontSize: 14, fontWeight: '700' },
});
