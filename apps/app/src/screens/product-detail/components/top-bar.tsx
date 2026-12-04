import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChevronLeft, Share2, ShoppingCart } from 'lucide-react-native';

import { LikeHeart } from '@/components/ui/like-heart';
import { common } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';

import { RoundButton } from './round-button';

export const BAR_H = 56;

type Props = {
  scrollY: SharedValue<number>;
  /** Scroll offset at which the bar turns solid. */
  solidAt: number;
  title: string;
  saved: boolean;
  onToggleSaved: () => void;
  onShare: () => void;
  cartCount: number;
};

/** Floating buttons over the photo; once the photo scrolls away the bar turns solid and shows the title. */
export function TopBar({ scrollY, solidAt, title, saved, onToggleSaved, onShare, cartCount }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const solid = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [solidAt - 60, solidAt], [0, 1], 'clamp') }));
  const titleIn = useAnimatedStyle(() => {
    const t = interpolate(scrollY.value, [solidAt - 20, solidAt + 20], [0, 1], 'clamp');
    return { opacity: t, transform: [{ translateY: (1 - t) * 8 }] };
  });

  const heart = useSharedValue(1);
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: heart.value }] }));

  return (
    <View style={[styles.bar, { paddingTop: insets.top, height: insets.top + BAR_H }]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: theme.bg }, solid]}>
        <View style={[styles.hairline, { backgroundColor: theme.line }]} />
      </Animated.View>

      <RoundButton label="Go back" onPress={() => router.back()}>
        <ChevronLeft size={22} color={common.ink} strokeWidth={2.4} />
      </RoundButton>

      <Animated.Text numberOfLines={1} style={[styles.title, { color: theme.fg, top: insets.top }, titleIn]}>
        {title}
      </Animated.Text>

      <View style={styles.actions}>
        <RoundButton label={`Share ${title}`} onPress={onShare}>
          <Share2 size={17} color={common.ink} strokeWidth={2.2} />
        </RoundButton>
        <RoundButton
          label={saved ? `Remove ${title} from saved` : `Save ${title}`}
          onPress={() => {
            heart.set(withSequence(withTiming(0.7, { duration: 90 }), withSpring(1, { damping: 7, stiffness: 320, mass: 0.6 })));
            onToggleSaved();
          }}
        >
          <Animated.View style={heartStyle}>
            <LikeHeart liked={saved} size={18} offColor={common.ink} />
          </Animated.View>
        </RoundButton>
        <RoundButton label={cartCount ? `Cart, ${cartCount} items` : 'Cart, empty'} onPress={() => router.push('/cart')} badge={cartCount}>
          <ShoppingCart size={17} color={common.ink} strokeWidth={2.2} />
        </RoundButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hairline: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
  title: { position: 'absolute', left: 68, right: 160, height: BAR_H, lineHeight: BAR_H, fontSize: 16, fontWeight: '700', letterSpacing: -0.3, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 10 },
});
