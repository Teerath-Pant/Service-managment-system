import { memo, useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Copy } from 'lucide-react-native';
import { toast } from 'sonner-native';

import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { Chips } from '@/components/shared/ui/chips';
import { RowListSkeleton } from '@/components/shared/screen-skeletons';
import { ScreenHeader, goBack } from '@/components/shared/ui/screen-header';
import { WHEEL_H, WheelPicker } from '@/components/shared/ui/wheel-picker';
import { Toggle } from '@/components/shared/toggle';
import { useTheme } from '@/lib/shared/use-theme';
import { timeLabel } from '@/lib/shared/format';
import { DAYS, useAvailability, useSaveAvailability, type AvailabilitySlot, type DayOfWeek } from '@/lib/partner';

// Every half hour of the day as "HH:MM", the format the server stores.
const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const LABELS = TIMES.map((t) => timeLabel(new Date(2000, 0, 1, Number(t.slice(0, 2)), Number(t.slice(3)))));
// Nearest half hour; the server may send "09:00:00" or an old "09:15".
const toIndex = (t: string) => Math.min(47, Math.round((Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))) / 30));
const FROM = toIndex('09:00');
const TO = toIndex('19:00');

const PRESETS = [
  { key: 'weekdays', label: 'Mon – Fri', days: DAYS.slice(0, 5) },
  { key: 'six', label: 'Mon – Sat', days: DAYS.slice(0, 6) },
  { key: 'all', label: 'Every day', days: DAYS },
];

const EXPAND = { duration: 280, easing: Easing.out(Easing.cubic) };
// Wheel, its From/To heads and the copy link.
const OPEN_H = WHEEL_H + 74;

type Row = { day: DayOfWeek; on: boolean; from: number; to: number };

/** One row per day; a day the server doesn't have yet starts off (Mon–Sat on for a new partner). */
const rowsFrom = (slots: AvailabilitySlot[]): Row[] =>
  DAYS.map((day) => {
    const s = slots.find((x) => x.dayOfWeek === day);
    if (s) return { day, on: s.isAvailable, from: toIndex(s.startTime), to: toIndex(s.endTime) };
    return { day, on: !slots.length && day !== 'sunday', from: FROM, to: TO };
  });

/** Weekly working hours, each day with its own From and To (bulkUpsertAvailability). */
export default function AvailabilityScreen() {
  const theme = useTheme();
  const slots = useAvailability();
  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Working hours" />
      {slots.data ? <Form initial={rowsFrom(slots.data)} saved={slots.data.length > 0} /> : <RowListSkeleton count={7} lead={0} trailing rowStyle={{ paddingHorizontal: 16, paddingVertical: 14 }} />}
    </View>
  );
}

function Form({ initial, saved }: { initial: Row[]; saved: boolean }) {
  const theme = useTheme();
  const save = useSaveAvailability();
  const [rows, setRows] = useState(initial);
  const [open, setOpen] = useState<DayOfWeek | null>(null);
  // Stable handlers (functional setState only) so memoized DayRows skip re-rendering when another day changes.
  const set = useCallback((day: DayOfWeek, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.day === day ? { ...x, ...patch } : x))), []);
  const expand = useCallback((day: DayOfWeek) => setOpen((o) => (o === day ? null : day)), []);
  const toggle = useCallback(
    (day: DayOfWeek, wasOn: boolean) => {
      set(day, { on: !wasOn });
      if (!wasOn) setOpen(day); // switching a day on opens its hours
    },
    [set],
  );
  const bad = (r: Row) => r.on && r.to <= r.from;
  const valid = !rows.some(bad);
  const changed = JSON.stringify(rows) !== JSON.stringify(initial);
  const onDays = rows.filter((r) => r.on).map((r) => r.day);

  const applyPreset = (days: DayOfWeek[]) => setRows((r) => r.map((x) => ({ ...x, on: days.includes(x.day) })));
  const copyToAll = useCallback((src: Row) => {
    setRows((r) => r.map((x) => (x.on ? { ...x, from: src.from, to: src.to } : x)));
    toast.success(`${LABELS[src.from]} – ${LABELS[src.to]} set for every working day`);
  }, []);

  const submit = () =>
    save.mutate(
      { slots: rows.map((r) => ({ dayOfWeek: r.day, startTime: TIMES[r.from], endTime: TIMES[r.to], isAvailable: r.on })) },
      {
        onSuccess: () => {
          toast.success('Working hours saved');
          goBack();
        },
      },
    );

  return (
    <>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.note, { color: theme.muted }]}>Customers can only book you on these days and hours. Tap a day to change its hours.</Text>

        <Chips
          options={PRESETS.map((p) => ({ key: p.key, label: p.label }))}
          value={PRESETS.find((p) => p.days.join() === onDays.join())?.key ?? null}
          onChange={(k) => applyPreset(PRESETS.find((p) => p.key === k)?.days ?? onDays)}
        />

        <View>
          {rows.map((r, i) => (
            <DayRow
              key={r.day}
              row={r}
              first={i === 0}
              open={open === r.day && r.on}
              error={bad(r)}
              onExpand={expand}
              onToggle={toggle}
              onChange={set}
              onCopy={copyToAll}
            />
          ))}
        </View>
        {!onDays.length ? <Text style={[styles.note, styles.center, { color: theme.muted }]}>No working days. Customers can’t book you.</Text> : null}
      </ScrollView>
      <BottomBar>
        <View style={styles.screen}>
          <Button label={valid ? 'Save' : 'Fix the hours'} onPress={submit} disabled={!valid || (saved && !changed)} loading={save.isPending} />
        </View>
      </BottomBar>
    </>
  );
}

type DayRowProps = {
  row: Row;
  first: boolean;
  open: boolean;
  error: boolean;
  onExpand: (day: DayOfWeek) => void;
  onToggle: (day: DayOfWeek, wasOn: boolean) => void;
  onChange: (day: DayOfWeek, patch: Partial<Row>) => void;
  onCopy: (row: Row) => void;
};

/** Day name and hours (tap to open the wheels), plus its on/off switch. */
const DayRow = memo(function DayRow({ row: r, first, open, error, onExpand, onToggle, onChange, onCopy }: DayRowProps) {
  const theme = useTheme();
  // The wheels are ~34 animated rows each. Working days build theirs one by one, shortly after the screen
  // shows, so a tap only animates the height instead of building wheels in the middle of the animation.
  // A day switched on later builds on its first open (a frame after the animation starts).
  const [built, setBuilt] = useState(open);
  useEffect(() => {
    if (built) return;
    if (open) {
      const id = requestAnimationFrame(() => setBuilt(true));
      return () => cancelAnimationFrame(id);
    }
    if (!r.on) return;
    const t = setTimeout(() => setBuilt(true), 400 + DAYS.indexOf(r.day) * 150);
    return () => clearTimeout(t);
  }, [open, built, r.on, r.day]);
  // Height only: fading the whole block too would force an offscreen layer on Android every frame.
  const body = useAnimatedStyle(() => ({ height: withTiming(open ? OPEN_H : 0, EXPAND) }));
  const hours = `${LABELS[r.from]} – ${LABELS[r.to]}`;

  return (
    <View style={!first && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.line }}>
      <View style={styles.row}>
        <Pressable
          role="button"
          aria-label={r.on ? `${r.day}, ${hours}. ${open ? 'Close' : 'Change hours'}` : `${r.day}, day off`}
          aria-expanded={open}
          disabled={!r.on}
          onPress={() => onExpand(r.day)}
          style={({ pressed }) => [styles.dayText, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Text style={[styles.dayName, { color: r.on ? theme.fg : theme.muted }]}>{r.day}</Text>
          {r.on ? (
            // Underlined like a link, so it reads as tappable.
            <Text style={[styles.hours, styles.link, { color: error ? theme.danger : open ? theme.fg : theme.muted }]}>{error ? 'End must be after start' : hours}</Text>
          ) : (
            <Text style={[styles.hours, { color: theme.faint }]}>Day off</Text>
          )}
        </Pressable>
        <Pressable role="switch" aria-checked={r.on} aria-label={`Working on ${r.day}`} onPress={() => onToggle(r.day, r.on)} hitSlop={8}>
          <Toggle on={r.on} />
        </Pressable>
      </View>

      {/* Closed wheels are clipped and hidden from touch and screen readers. */}
      <Animated.View style={[styles.body, body]} pointerEvents={open ? 'auto' : 'none'} aria-hidden={!open}>
        {built ? (
          <>
            <View style={styles.heads}>
              <Text style={[styles.head, { color: theme.muted }]}>From</Text>
              <Text style={[styles.head, { color: theme.muted }]}>To</Text>
            </View>
            <WheelPicker
              columns={[
                { key: 'from', label: `${r.day} from`, items: LABELS, index: r.from, onChange: (i) => onChange(r.day, { from: i }) },
                { key: 'to', label: `${r.day} to`, items: LABELS, index: r.to, onChange: (i) => onChange(r.day, { to: i }), disabled: (i) => i <= r.from },
              ]}
            />
            <Pressable role="button" onPress={() => onCopy(r)} disabled={error} style={({ pressed }) => [styles.copy, { opacity: error ? 0.4 : pressed ? 0.55 : 1 }]}>
              <Copy size={14} color={theme.accentInk} strokeWidth={2.4} />
              <Text style={[styles.copyText, { color: theme.accentInk }]}>Use these hours for every working day</Text>
            </Pressable>
          </>
        ) : null}
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 12 },
  note: { fontSize: 13.5, lineHeight: 19 },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 62 },
  dayText: { flex: 1, gap: 3, justifyContent: 'center', alignSelf: 'stretch' },
  dayName: { fontSize: 15, fontWeight: '700', textTransform: 'capitalize' },
  link: { alignSelf: 'flex-start', textDecorationLine: 'underline' },
  hours: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  body: { overflow: 'hidden' },
  heads: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingBottom: 4 },
  head: { flex: 1, textAlign: 'center', fontSize: 12.5, fontWeight: '700' },
  copy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 44 },
  copyText: { fontSize: 13.5, fontWeight: '700' },
});
