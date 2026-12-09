import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { toast } from 'sonner-native';

import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useTheme } from '@/hooks/use-theme';
import { DAYS, useAvailability, useSaveAvailability, useSaveDay, type AvailabilitySlot, type DayOfWeek } from '@/lib/partner';
import { Toggle } from '@/screens/edit-profile/components/toggle';

type Row = { dayOfWeek: DayOfWeek; startTime: string; endTime: string; isAvailable: boolean };
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
// Server may send "09:00:00"; the form uses HH:MM.
const hhmm = (t: string) => t.slice(0, 5);
const rowsFrom = (slots: AvailabilitySlot[]): Row[] =>
  DAYS.map((d) => {
    const s = slots.find((x) => x.dayOfWeek === d);
    return s ? { dayOfWeek: d, startTime: hhmm(s.startTime), endTime: hhmm(s.endTime), isAvailable: s.isAvailable } : { dayOfWeek: d, startTime: '09:00', endTime: '19:00', isAvailable: d !== 'sunday' };
  });

/** Weekly working hours, saved in one go (bulkUpsertAvailability). */
export default function AvailabilityScreen() {
  const theme = useTheme();
  const slots = useAvailability();
  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Working hours" />
      {slots.data ? <Form initial={rowsFrom(slots.data)} complete={DAYS.every((d) => slots.data.some((s) => s.dayOfWeek === d))} /> : null}
    </View>
  );
}

/** `complete`: the server already has all seven days. */
function Form({ initial, complete }: { initial: Row[]; complete: boolean }) {
  const theme = useTheme();
  const save = useSaveAvailability();
  const saveDay = useSaveDay();
  const [rows, setRows] = useState(initial);
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const bad = (r: Row) => r.isAvailable && (!TIME.test(r.startTime) || !TIME.test(r.endTime) || r.startTime >= r.endTime);
  const valid = !rows.some(bad);
  const changed = rows.filter((r, i) => JSON.stringify(r) !== JSON.stringify(initial[i]));

  const done = {
    onSuccess: () => {
      toast.success('Working hours saved');
      router.back();
    },
  };
  // One day changed and the week is already saved: upsertAvailability; otherwise the whole week (bulkUpsertAvailability).
  const submit = () => (complete && changed.length === 1 ? saveDay.mutate(changed[0], done) : save.mutate({ slots: rows }, done));

  const time = (value: string, onChange: (v: string) => void, label: string, error: boolean) => (
    <TextInput
      aria-label={label}
      value={value}
      onChangeText={(v) => {
        const d = v.replace(/\D/g, '').slice(0, 4);
        onChange(d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d);
      }}
      keyboardType="number-pad"
      placeholder="09:00"
      placeholderTextColor={theme.faint}
      style={[styles.time, { color: theme.fg, backgroundColor: theme.field, borderColor: error ? theme.danger : 'transparent' }]}
    />
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text style={[styles.note, { color: theme.muted }]}>Customers can only pick you inside these hours. Use 24-hour time.</Text>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          {rows.map((r, i) => (
            <View key={r.dayOfWeek} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.line }]}>
              <Pressable role="switch" aria-checked={r.isAvailable} aria-label={`Working on ${r.dayOfWeek}`} onPress={() => set(i, { isAvailable: !r.isAvailable })} style={styles.day}>
                <Toggle on={r.isAvailable} />
                <Text style={[styles.dayText, { color: r.isAvailable ? theme.fg : theme.muted }]}>{r.dayOfWeek.slice(0, 3)}</Text>
              </Pressable>
              {r.isAvailable ? (
                <View style={styles.times}>
                  {time(r.startTime, (v) => set(i, { startTime: v }), `${r.dayOfWeek} start`, bad(r))}
                  <Text style={{ color: theme.muted }}>to</Text>
                  {time(r.endTime, (v) => set(i, { endTime: v }), `${r.dayOfWeek} end`, bad(r))}
                </View>
              ) : (
                <Text style={[styles.off, { color: theme.muted }]}>Day off</Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
      <BottomBar>
        <View style={styles.screen}>
          <Button label="Save" onPress={submit} disabled={!valid || (complete && !changed.length)} loading={save.isPending || saveDay.isPending} />
        </View>
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 12 },
  note: { fontSize: 13.5, lineHeight: 19 },
  card: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 60 },
  day: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dayText: { fontSize: 15, fontWeight: '700', textTransform: 'capitalize', width: 40 },
  times: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  time: { width: 70, height: 40, borderRadius: 10, borderWidth: 1.5, textAlign: 'center', fontSize: 15, fontVariant: ['tabular-nums'] },
  off: { fontSize: 14 },
});
