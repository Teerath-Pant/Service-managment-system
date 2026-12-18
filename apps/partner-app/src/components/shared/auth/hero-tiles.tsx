import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { Cover, type Art } from '@/components/shared/ui/cover';
import { useTheme } from '@/lib/shared/use-theme';

const SIZE = 56;

/** Overlapping round service tiles that pop in one after another. */
export function HeroTiles({ arts }: { arts: Art[] }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {arts.map((art, i) => (
        <Animated.View
          key={i}
          entering={ZoomIn.delay(i * 70).springify().damping(14)}
          style={[styles.tile, { borderColor: theme.bg, marginLeft: i ? -14 : 0, zIndex: arts.length - i }]}
        >
          <Cover art={art} alt="" width={SIZE} height={SIZE} iconSize={24} style={styles.photo} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 24 },
  tile: { borderWidth: 3, borderRadius: SIZE / 2 + 3 },
  photo: { borderRadius: SIZE / 2 },
});
