import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import type { LucideIcon } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';

/** A soft colour tile with an icon; with an `image`, a skeleton shows until the photo fades in. */
export type Art = { icon: LucideIcon; bg: string; ink: string; image?: ImageSource | number };

type Props = { art: Art; alt: string; width: number; height: number; iconSize?: number; style?: StyleProp<ViewStyle> };

export function Cover({ art, alt, width, height, iconSize, style }: Props) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const shown = useSharedValue(0);
  const sweep = useSharedValue(0);
  const loading = !!art.image && !failed;

  useEffect(() => {
    if (!loading) return;
    sweep.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1));
    return () => cancelAnimation(sweep);
  }, [loading, sweep]);

  const imageStyle = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const skeletonStyle = useAnimatedStyle(() => ({ opacity: 1 - shown.get() }));
  const band = Math.max(width * 0.6, 60);
  const shimmer = useAnimatedStyle(() => ({ transform: [{ translateX: -band + sweep.get() * (width + band) }] }));
  const Icon = art.icon;

  return (
    <View style={[styles.cover, { width, height, backgroundColor: loading ? theme.field : art.bg }, style]}>
      {loading ? (
        <>
          <Animated.View style={[StyleSheet.absoluteFill, skeletonStyle]} pointerEvents="none">
            <Animated.View style={[styles.band, { width: band }, shimmer]}>
              <LinearGradient colors={[theme.field, theme.track, theme.field]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[StyleSheet.absoluteFill, styles.soft]} />
            </Animated.View>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, imageStyle]}>
            <Image
              source={art.image}
              alt={alt}
              contentFit="cover"
              style={{ width, height }}
              onLoad={() => shown.set(withTiming(1, { duration: 280 }, () => cancelAnimation(sweep)))}
              onError={() => setFailed(true)}
            />
          </Animated.View>
        </>
      ) : (
        <Icon size={iconSize ?? Math.round(Math.min(width, height) * 0.42)} color={art.ink} strokeWidth={1.8} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  soft: { opacity: 0.7 },
});
