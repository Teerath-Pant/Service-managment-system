import { StyleSheet, View } from 'react-native';
import { CalendarClock, Zap } from 'lucide-react-native';

import { Segmented } from '@/components/ui/segmented';
import type { Mode } from '@/data/pros';

const OPTIONS = [
  { key: 'scheduled' as const, label: 'Schedule', icon: CalendarClock },
  { key: 'instant' as const, label: 'Instant', icon: Zap },
];

/** Schedule / Instant switch. */
export function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <View style={styles.wrap}>
      <Segmented label="Booking type" options={OPTIONS} value={mode} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8 },
});
