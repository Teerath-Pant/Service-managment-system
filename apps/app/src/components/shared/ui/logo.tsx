import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { APP_NAME } from '@/constants/app';
import { brand } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

// Same geometry as the icon PNGs (100-unit box): a roof over a smile.
export const ROOF = 'M24 52 L50 28 L76 52';
export const SMILE = 'M35 64 Q50 78 65 64';

/** The app mark on its dark rounded tile. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no">
      <Defs>
        <LinearGradient id="smile" x1="30" y1="0" x2="70" y2="0" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={brand.smileFrom} />
          <Stop offset="1" stopColor={brand.smileTo} />
        </LinearGradient>
      </Defs>
      <Rect width={100} height={100} rx={23} fill={brand.tile} />
      <Path d={ROOF} stroke={brand.roof} strokeWidth={9.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d={SMILE} stroke="url(#smile)" strokeWidth={9.5} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** Mark plus the app name, for headers. */
export function Logo({ size = 32 }: { size?: number }) {
  const theme = useTheme();
  return (
    <View style={styles.row} role="img" aria-label={APP_NAME}>
      <LogoMark size={size} />
      <Text style={[styles.word, { color: theme.fg, fontSize: size * 0.62 }]}>{APP_NAME}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  word: { fontWeight: '800', letterSpacing: -0.6 },
});
