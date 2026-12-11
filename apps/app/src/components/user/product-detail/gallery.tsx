import { useEffect, useRef, type ComponentRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { Cover, type Art } from '@/components/shared/ui/cover';
import { PageDots } from '@/components/shared/ui/page-dots';

type Props = {
  arts: Art[];
  height: number;
  /** Space at the bottom hidden under the sheet's rounded top. */
  overlap: number;
  index: number;
  onIndexChange: (i: number) => void;
  scrollY: SharedValue<number>;
};

/** Paged photos at the top. Pull down to stretch it; scroll up and it moves at half speed (parallax). */
export function Gallery({ arts, height, overlap, index, onIndexChange, scrollY }: Props) {
  const { width } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const x = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    x.set(e.contentOffset.x);
  });

  // Picking a service below scrolls to its photo.
  useEffect(() => {
    pager.current?.scrollTo({ x: index * width, animated: true });
  }, [index, width]);

  const parallax = useAnimatedStyle(() => {
    const y = scrollY.value;
    return y < 0
      ? { transform: [{ translateY: y / 2 }, { scale: 1 - y / height }] }
      : { transform: [{ translateY: y * 0.45 }] };
  });

  return (
    <Animated.View style={[{ height }, parallax]}>
      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => onIndexChange(Math.round(e.nativeEvent.contentOffset.x / width))}
        aria-label="Photos"
      >
        {arts.map((art, i) => (
          <Cover key={i} art={art} alt="" width={width} height={height} iconSize={Math.round(width * 0.3)} />
        ))}
      </Animated.ScrollView>
      <View pointerEvents="none" style={[styles.dots, { bottom: overlap + 14 }]}>
        <PageDots count={arts.length} x={x} width={width} color={arts[0]?.ink ?? '#000'} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dots: { position: 'absolute', left: 0, right: 0 },
});
