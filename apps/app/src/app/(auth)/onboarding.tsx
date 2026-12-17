import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { PageDots } from '@/components/shared/ui/page-dots';
import { Logo } from '@/components/shared/ui/logo';
import { Tap } from '@/components/shared/ui/tap';
import { ONBOARDED_KEY } from '@/constants/app';
import { brand, common } from '@/constants/colors';

import { SlideView } from '@/components/shared/onboarding/slide-view';
import { SLIDES } from '@/components/shared/onboarding/data';

/** First-run intro, on the splash screen's blue so the two feel like one: three photo pages, then sign in. */
export default function OnboardingScreen() {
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
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
      <StatusBar style="light" />
      <LinearGradient colors={[brand.blue, brand.blue, brand.blueDeep]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.top}>
        <Logo height={30} white />
        {last ? null : (
          <Pressable role="button" aria-label="Skip introduction" hitSlop={12} onPress={finish}>
            <Text style={styles.skip}>Skip</Text>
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
        <PageDots count={SLIDES.length} x={x} width={width} color={common.white} />
        {/* White button on the blue, square-ish like the rest of the app. */}
        <Tap label={last ? 'Get started' : 'Next'} onPress={next} to={0.97}>
          <View style={styles.button}>
            <Animated.Text key={last ? 'start' : 'next'} entering={FadeIn.duration(200)} style={styles.buttonText}>
              {last ? 'Get started' : 'Next'}
            </Animated.Text>
          </View>
        </Tap>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: brand.blue },
  top: { height: 52, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skip: { fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  pager: { flex: 1 },
  bottom: { paddingHorizontal: 20, paddingTop: 20, gap: 22 },
  button: { height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: common.white },
  buttonText: { fontSize: 16.5, fontWeight: '800', color: brand.blue },
});
