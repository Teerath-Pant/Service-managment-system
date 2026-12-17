import { Image } from 'expo-image';

import { APP_NAME } from '@/constants/app';
import { useTheme } from '@/lib/shared/use-theme';

// Built from the brand PNGs by the asset script; sizes keep each image's own shape.
const MARK = { blue: require('@/assets/images/logo-mark.png'), white: require('@/assets/images/logo-mark-white.png'), ratio: 344 / 460 };
const WORD = { blue: require('@/assets/images/wordmark.png'), white: require('@/assets/images/wordmark-white.png'), ratio: 900 / 284 };

/** The "d" mark with its orange flag. `white` for blue or dark backgrounds; by default it follows the theme. */
export function LogoMark({ size = 40, white }: { size?: number; white?: boolean }) {
  const theme = useTheme();
  const light = white ?? theme.isDark;
  return <Image source={light ? MARK.white : MARK.blue} style={{ height: size, width: size * MARK.ratio }} contentFit="contain" accessible={false} />;
}

/** The "odynow" wordmark, for headers. `white` for blue or dark backgrounds; by default it follows the theme. */
export function Logo({ height = 28, white }: { height?: number; white?: boolean }) {
  const theme = useTheme();
  const light = white ?? theme.isDark;
  return (
    <Image
      source={light ? WORD.white : WORD.blue}
      style={{ height, width: height * WORD.ratio }}
      contentFit="contain"
      accessible
      accessibilityLabel={APP_NAME}
      accessibilityRole="image"
    />
  );
}
