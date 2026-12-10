import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { CalendarDays, ChevronDown, Clock, type LucideIcon } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { WHEEL_H, WheelPicker, type WheelColumn } from '@/components/shared/ui/wheel-picker';
import { useTheme } from '@/lib/shared/use-theme';
import { dayLabel, timeLabel } from '@/lib/shared/format';

type Field = 'date' | 'time';

const OPEN_HOUR = 8;
const CLOSE_HOUR = 20;
const DAYS_AHEAD = 30;
const MINUTE_STEP = 5;
const EXPAND = { duration: 280, easing: Easing.out(Easing.cubic) };
const OPEN_H = WHEEL_H + 10;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 / MINUTE_STEP }, (_, i) => String(i * MINUTE_STEP).padStart(2, '0'));
const PERIODS = ['AM', 'PM'];

const dayStart = (y: number, m: number, d: number) => new Date(y, m, d).getTime();
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

/** Tomorrow at 11 AM. */
export function defaultWhen() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(11, 0, 0, 0);
  return d;
}

/** Why `when` can't be booked, or null when it can. */
// ponytail: any time in working hours is accepted; the backend has no partner availability check yet.
export function whenProblem(when: Date) {
  if (when.getTime() < Date.now() + 60 * 60 * 1000) return 'Pick a time at least 1 hour from now';
  const h = when.getHours() + when.getMinutes() / 60;
  if (h < OPEN_HOUR || h > CLOSE_HOUR) return 'Professionals visit between 8 AM and 8 PM';
  return null;
}

/** Date and Time rows that open month/day/year and hour/minute/AM-PM wheels. */
export function WhenPicker({ value: when, onChange: setWhen }: { value: Date; onChange: (when: Date) => void }) {
  const theme = useTheme();
  // Starts closed: the wheels are ~70 animated rows, too heavy to build while a sheet slides in.
  const [editing, setEditing] = useState<Field | null>(null);

  const now = new Date();
  const min = dayStart(now.getFullYear(), now.getMonth(), now.getDate());
  const max = dayStart(now.getFullYear(), now.getMonth(), now.getDate() + DAYS_AHEAD);
  const years = [...new Set([new Date(min).getFullYear(), new Date(max).getFullYear()])];

  const y = when.getFullYear();
  const m = when.getMonth();
  const out = (yy: number, mm: number, dd: number) => dayStart(yy, mm, dd) < min || dayStart(yy, mm, dd) > max;

  // Any wheel change: fix the day for short months, then pull the date back into range, like the iOS picker does.
  const setDay = (yy: number, mm: number, dd: number) => {
    const t = Math.min(max, Math.max(min, dayStart(yy, mm, Math.min(dd, daysIn(yy, mm)))));
    const d = new Date(t);
    d.setHours(when.getHours(), when.getMinutes(), 0, 0);
    setWhen(d);
  };
  const setTime = (h12: number, minute: number, pm: boolean) => {
    const d = new Date(when);
    d.setHours((h12 % 12) + (pm ? 12 : 0), minute, 0, 0);
    setWhen(d);
  };

  const hour12 = when.getHours() % 12 || 12;
  const minuteIdx = Math.min(MINUTES.length - 1, Math.round(when.getMinutes() / MINUTE_STEP));
  const pm = when.getHours() >= 12;

  const dateColumns: WheelColumn[] = [
    {
      key: 'month',
      label: 'Month',
      items: MONTHS,
      index: m,
      onChange: (i) => setDay(y, i, when.getDate()),
      disabled: (i) => dayStart(y, i, daysIn(y, i)) < min || dayStart(y, i, 1) > max,
      flex: 1.7,
      align: 'left',
    },
    {
      key: 'day',
      label: 'Day',
      items: Array.from({ length: daysIn(y, m) }, (_, i) => String(i + 1)),
      index: when.getDate() - 1,
      onChange: (i) => setDay(y, m, i + 1),
      disabled: (i) => out(y, m, i + 1),
      flex: 0.8,
    },
    { key: 'year', label: 'Year', items: years.map(String), index: years.indexOf(y), onChange: (i) => setDay(years[i], m, when.getDate()), flex: 1, align: 'right' },
  ];
  const timeColumns: WheelColumn[] = [
    { key: 'hour', label: 'Hour', items: HOURS, index: hour12 - 1, onChange: (i) => setTime(i + 1, when.getMinutes(), pm), align: 'right' },
    { key: 'minute', label: 'Minute', items: MINUTES, index: minuteIdx, onChange: (i) => setTime(hour12, i * MINUTE_STEP, pm) },
    { key: 'period', label: 'AM or PM', items: PERIODS, index: pm ? 1 : 0, onChange: (i) => setTime(hour12, when.getMinutes(), i === 1), align: 'left' },
  ];

  const rows = [
    { field: 'date' as const, icon: CalendarDays, label: 'Date', value: dayLabel(when), columns: dateColumns },
    { field: 'time' as const, icon: Clock, label: 'Time', value: timeLabel(when), columns: timeColumns },
  ];

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      {rows.map(({ field, ...row }, i) => (
        <View key={field}>
          {i > 0 ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
          <PickerRow {...row} open={editing === field} onToggle={() => setEditing(editing === field ? null : field)} />
        </View>
      ))}
    </View>
  );
}

type RowProps = { icon: LucideIcon; label: string; value: string; columns: WheelColumn[]; open: boolean; onToggle: () => void };

/** A Date or Time row whose wheels slide open under it while the arrow turns. */
function PickerRow({ icon: Icon, label, value, columns, open, onToggle }: RowProps) {
  const theme = useTheme();
  // Built on first open, then kept so the wheels keep their scroll position.
  const [built, setBuilt] = useState(open);
  if (open && !built) setBuilt(true);
  const body = useAnimatedStyle(() => ({
    height: withTiming(open ? OPEN_H : 0, EXPAND),
    opacity: withTiming(open ? 1 : 0, EXPAND),
    transform: [{ translateY: withTiming(open ? 0 : -12, EXPAND) }],
  }));
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: withTiming(open ? '180deg' : '0deg', EXPAND) }] }));

  return (
    <>
      <Tap label={`${label}: ${value}. ${open ? 'Close' : 'Change'}`} onPress={onToggle} to={0.98}>
        <View style={styles.row}>
          <Icon size={18} color={theme.fg} strokeWidth={2.1} />
          <Text style={[styles.rowLabel, { color: theme.muted }]}>{label}</Text>
          <Text style={[styles.rowValue, { color: theme.fg }]}>{value}</Text>
          <Animated.View style={arrow}>
            <ChevronDown size={16} color={theme.muted} strokeWidth={2.4} />
          </Animated.View>
        </View>
      </Tap>
      {/* Closed wheels are clipped and hidden from touch and screen readers. */}
      <Animated.View style={[styles.body, body]} pointerEvents={open ? 'auto' : 'none'} aria-hidden={!open}>
        {built ? <WheelPicker columns={columns} /> : null}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 52 },
  rowLabel: { fontSize: 14, fontWeight: '600', width: 44 },
  rowValue: { flex: 1, fontSize: 15, fontWeight: '700', textAlign: 'right', fontVariant: ['tabular-nums'] },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 30 },
  body: { overflow: 'hidden' },
});
