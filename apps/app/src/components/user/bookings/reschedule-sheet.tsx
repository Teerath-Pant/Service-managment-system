import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { defaultWhen, WhenPicker, whenProblem } from '@/components/user/when-picker';
import { useTheme } from '@/lib/shared/use-theme';
import { dayLabel, timeLabel } from '@/lib/shared/format';

type Props = { open: boolean; onClose: () => void; onConfirm: (when: Date) => void; busy?: boolean };

/** Pick a new day and time for a booking. */
export function RescheduleSheet({ open, onClose, onConfirm, busy }: Props) {
  const theme = useTheme();
  const [when, setWhen] = useState(defaultWhen);
  const error = whenProblem(when);

  return (
    <BottomSheet open={open} onClose={onClose} title="Reschedule">
      <WhenPicker value={when} onChange={setWhen} />
      <Text style={[styles.note, { color: error ? theme.danger : theme.muted }]}>{error ?? `New slot: ${dayLabel(when)}, ${timeLabel(when)}`}</Text>
      <Button label="Confirm new slot" disabled={!!error || busy} onPress={() => onConfirm(when)} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 13, fontWeight: '600', textAlign: 'center', marginVertical: 12 },
});
