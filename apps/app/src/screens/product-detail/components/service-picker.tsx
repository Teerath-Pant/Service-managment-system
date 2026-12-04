import { StyleSheet, View } from 'react-native';

import { Cover, type Art } from '@/components/ui/cover';
import { Tap } from '@/components/ui/tap';
import { useTheme } from '@/hooks/use-theme';

type Props = { arts: Art[]; names: string[]; selected: number; onSelect: (i: number) => void };

/** Round service tiles; the picked one gets a ring with a gap, like a colour swatch. */
export function ServicePicker({ arts, names, selected, onSelect }: Props) {
  const theme = useTheme();
  return (
    <View role="radiogroup" aria-label="Service" style={styles.row}>
      {arts.map((art, i) => {
        const on = i === selected;
        return (
          <Tap key={i} label={names[i]} onPress={() => onSelect(i)} to={0.9}>
            <View role="radio" aria-checked={on} style={[styles.ring, { borderColor: on ? theme.fg : 'transparent' }]}>
              <Cover art={art} alt="" width={36} height={36} iconSize={17} style={styles.tile} />
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  ring: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  tile: { borderRadius: 18 },
});
