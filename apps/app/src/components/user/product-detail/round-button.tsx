import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import { Tap } from '@/components/shared/ui/tap';
// The round buttons look the same in both modes, so the badge takes the fixed logo orange.
import { brand, common } from '@/constants/colors';

type Props = { label: string; onPress?: () => void; badge?: number; children: ReactNode };

/** White round button that floats over the photo; stays white when the bar turns solid. */
export function RoundButton({ label, onPress, badge, children }: Props) {
  return (
    <Tap label={label} onPress={onPress} to={0.88}>
      <View style={styles.button}>
        {children}
        {badge ? (
          <Animated.View key={badge} entering={ZoomIn.duration(200)} exiting={ZoomOut.duration(120)} style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </Animated.View>
        ) : null}
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: common.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.06)',
    shadowColor: common.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    paddingHorizontal: 4,
    backgroundColor: brand.smileTo,
    borderWidth: 1.5,
    borderColor: common.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: common.white, fontSize: 10.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
