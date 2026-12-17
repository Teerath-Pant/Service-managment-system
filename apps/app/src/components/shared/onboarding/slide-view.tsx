import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Image } from 'expo-image';

import { brand, common } from '@/constants/colors';

import type { Slide } from './data';

type Props = { slide: Slide; index: number; x: SharedValue<number>; width: number };
type Drift = { x: SharedValue<number>; width: number; index: number };

/**
 * One onboarding page on the splash blue. Each page lays its photos out its own way (fan, bento, price tag); the
 * layers drift at different speeds as you swipe (parallax), then white copy.
 */
export function SlideView({ slide, index, x, width }: Props) {
  const drift = { x, width, index };
  const copy = useAnimatedStyle(() => {
    const p = Math.abs(x.get() / width - index);
    return { opacity: interpolate(p, [0, 0.6], [1, 0], 'clamp'), transform: [{ translateY: interpolate(p, [0, 1], [0, 24], 'clamp') }] };
  });
  const Layout = slide.layout === 'fan' ? Fan : slide.layout === 'bento' ? Bento : PriceTag;

  return (
    <View style={[styles.slide, { width }]}>
      <View style={styles.stageWrap}>
        <Layout slide={slide} drift={drift} />
      </View>
      <Animated.View style={[styles.copy, copy]}>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.body}>{slide.body}</Text>
      </Animated.View>
    </View>
  );
}

type LayoutProps = { slide: Slide; drift: Drift };

/** Three tall cards fanned out like a hand of cards, the middle one on top. */
function Fan({ slide, drift }: LayoutProps) {
  const back = useDrift(drift, 0.3, 6);
  const leftCard = useDrift(drift, 0.5, 12);
  const rightCard = useDrift(drift, 0.7, -12);
  const near = useDrift(drift, 0.9, 0);
  return (
    <View style={styles.fanStage}>
      <Animated.View style={[styles.fanSlot, leftCard]}>
        <Photo source={slide.photos[1]} style={[styles.fanCard, styles.fanLeft]} />
      </Animated.View>
      <Animated.View style={[styles.fanSlot, rightCard]}>
        <Photo source={slide.photos[2]} style={[styles.fanCard, styles.fanRight]} />
      </Animated.View>
      <Animated.View style={[styles.fanSlot, back]}>
        <Photo source={slide.photos[0]} style={[styles.fanCard, styles.fanMiddle]} />
      </Animated.View>
      <Animated.View style={[styles.fanFactTop, near]}>
        <Fact label={slide.facts[0]} delay={0} />
      </Animated.View>
      <Animated.View style={[styles.fanFactBottom, near]}>
        <Fact label={slide.facts[1]} delay={700} />
      </Animated.View>
    </View>
  );
}

/** Bento grid: one tall photo on the left, two square ones stacked on the right. */
function Bento({ slide, drift }: LayoutProps) {
  const tall = useDrift(drift, 0.3, 0);
  const top = useDrift(drift, 0.55, 0);
  const bottom = useDrift(drift, 0.8, 0);
  return (
    <View style={styles.bento}>
      <Animated.View style={tall}>
        <Photo source={slide.photos[0]} style={styles.bentoTall} />
        <View style={styles.bentoFact}>
          <Fact label={slide.facts[0]} delay={0} />
        </View>
      </Animated.View>
      <View style={styles.bentoColumn}>
        <Animated.View style={top}>
          <Photo source={slide.photos[1]} style={styles.bentoSquare} />
        </Animated.View>
        <Animated.View style={bottom}>
          <Photo source={slide.photos[2]} style={styles.bentoSquare} />
        </Animated.View>
      </View>
      <Animated.View style={[styles.bentoFactTop, bottom]}>
        <Fact label={slide.facts[1]} delay={700} />
      </Animated.View>
    </View>
  );
}

/** A wide photo with a white card of the two facts resting on it, and a small photo tilted on the corner. */
function PriceTag({ slide, drift }: LayoutProps) {
  const wide = useDrift(drift, 0.3, 4);
  const corner = useDrift(drift, 0.6, -10);
  const card = useDrift(drift, 0.85, 0);
  return (
    <View style={styles.tagStage}>
      <Animated.View style={wide}>
        <Photo source={slide.photos[0]} style={styles.tagWide} />
      </Animated.View>
      <Animated.View style={[styles.tagCorner, corner]}>
        <Photo source={slide.photos[1]} style={styles.tagSmall} />
      </Animated.View>
      <Animated.View style={[styles.tagCard, styles.shadow, card]}>
        {slide.facts.map((f) => (
          <View key={f} style={styles.tagLine}>
            <Text style={styles.tagFact}>{f}</Text>
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

function Photo({ source, style }: { source: Slide['photos'][number]; style: object }) {
  return (
    <View style={[styles.photo, styles.shadow, style]}>
      <Image source={source} alt="" style={styles.fill} contentFit="cover" transition={200} />
    </View>
  );
}

/** Parallax for one layer: page progress -1 (to the right), 0 (on screen), 1 (to the left), moved at `speed`. */
function useDrift({ x, width, index }: Drift, speed: number, turn: number) {
  return useAnimatedStyle(() => {
    const p = Math.max(-1, Math.min(1, x.get() / width - index));
    return {
      transform: [
        { translateX: interpolate(p, [-1, 0, 1], [width * speed, 0, -width * speed]) },
        { rotate: `${interpolate(p, [-1, 0, 1], [turn, 0, -turn])}deg` },
        { scale: interpolate(Math.abs(p), [0, 1], [1, 0.85]) },
      ],
    };
  });
}

/** White pill with a short fact, bobbing gently. */
function Fact({ label, delay }: { label: string; delay: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    const ease = Easing.inOut(Easing.quad);
    y.set(withDelay(delay, withRepeat(withSequence(withTiming(-6, { duration: 1400, easing: ease }), withTiming(0, { duration: 1400, easing: ease })), -1)));
  }, [delay, y]);
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  return (
    <Animated.View style={[styles.fact, styles.shadow, bob]}>
      <Text style={styles.factLabel}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slide: { flex: 1 },
  stageWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fill: { width: '100%', height: '100%' },
  photo: { overflow: 'hidden', backgroundColor: brand.blueDeep },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },

  // Fan
  fanStage: { width: 330, height: 320, alignItems: 'center', justifyContent: 'center' },
  fanSlot: { position: 'absolute' },
  fanCard: { width: 168, height: 228, borderRadius: 24 },
  fanLeft: { transform: [{ translateX: -78 }, { translateY: 16 }, { rotate: '-14deg' }] },
  fanRight: { transform: [{ translateX: 78 }, { translateY: 16 }, { rotate: '14deg' }] },
  fanMiddle: { transform: [{ translateY: -6 }] },
  fanFactTop: { position: 'absolute', top: 6, left: 0 },
  fanFactBottom: { position: 'absolute', bottom: 8, right: 0 },

  // Bento
  bento: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  bentoTall: { width: 156, height: 296, borderRadius: 26 },
  bentoColumn: { gap: 14 },
  bentoSquare: { width: 140, height: 141, borderRadius: 22 },
  bentoFact: { position: 'absolute', bottom: 18, left: -14 },
  bentoFactTop: { position: 'absolute', top: -14, right: -10 },

  // Price tag
  tagStage: { width: 310, height: 320, alignItems: 'center' },
  tagWide: { width: 290, height: 210, borderRadius: 28, marginTop: 20 },
  tagCorner: { position: 'absolute', top: 0, right: -4 },
  tagSmall: { width: 96, height: 96, borderRadius: 20, transform: [{ rotate: '8deg' }] },
  tagCard: { position: 'absolute', bottom: 0, left: 30, right: 30, padding: 14, borderRadius: 16, backgroundColor: common.white, gap: 8 },
  tagLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tagFact: { fontSize: 13, fontWeight: '700', color: brand.blueDeep },

  fact: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 36, paddingHorizontal: 14, borderRadius: 10, backgroundColor: common.white },
  factLabel: { fontSize: 13, fontWeight: '800', color: brand.blueDeep },
  copy: { paddingHorizontal: 28, paddingBottom: 8, alignItems: 'center' },
  title: { fontSize: 30, lineHeight: 35, fontWeight: '800', letterSpacing: -1, textAlign: 'center', color: common.white },
  body: { fontSize: 15.5, lineHeight: 22, textAlign: 'center', marginTop: 12, maxWidth: 340, color: 'rgba(255,255,255,0.82)' },
});
