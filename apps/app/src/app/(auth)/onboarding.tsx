import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Button } from '@/components/shared/ui/button';
import { PageDots } from '@/components/shared/ui/page-dots';
import { Logo } from '@/components/shared/ui/logo';
import { ONBOARDED_KEY } from '@/constants/app';
import { useTheme } from '@/lib/shared/use-theme';

import { SlideView } from '@/components/shared/onboarding/slide-view';
import { SLIDES } from '@/components/shared/onboarding/data';

export default function OnboardingScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pager = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const [index, setIndex] = useState(0);

  const x = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    x.set(e.contentOffset.x);
  });

  const last = index === SLIDES.length - 1;
  const finish = () => {
    SecureStore.setItem(ONBOARDED_KEY, '1');
    router.replace('/home');
  };
  const next = () => {
    if (last) return finish();
    pager.current?.scrollTo({ x: (index + 1) * width, animated: true });
    setIndex(index + 1);
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg, paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.top}>
        <Logo height={30} />
        {last ? null : (
          <Pressable role="button" aria-label="Skip introduction" hitSlop={12} onPress={finish}>
            <Text style={[styles.skip, { color: theme.muted }]}>Skip</Text>
          </Pressable>
        )}
      </View>

      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={styles.pager}
      >
        {SLIDES.map((s, i) => (
          <SlideView key={s.id} slide={s} index={i} x={x} width={width} />
        ))}
      </Animated.ScrollView>

      <View style={styles.bottom}>
        <PageDots count={SLIDES.length} x={x} width={width} color={theme.fg} />
        <Animated.View key={last ? 'start' : 'next'} entering={FadeIn.duration(200)}>
          <Button label={last ? 'Get started' : 'Next'} onPress={next} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { height: 52, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skip: { fontSize: 15, fontWeight: '600' },
  pager: { flex: 1 },
  bottom: { paddingHorizontal: 20, paddingTop: 20, gap: 22 },
});
