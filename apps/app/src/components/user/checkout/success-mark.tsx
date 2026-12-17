import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { brand, common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

const DISC = 76;
const HALO = 116;
const BOX = 200;
const PIECES = 44;
// Confetti colours, bright on green and on white.
const CONFETTI = [brand.orange, common.star, '#FF5C8A', '#6B87FF', '#FFFFFF', '#3DDC84', '#B57BFF'];
// The tick in a 24-unit box, and its length (a touch long is fine) for the draw-on.
const TICK = 'M6 12.5l4 4L18.5 8';
const TICK_LEN = 20;

const AnimatedPath = Animated.createAnimatedComponent(Path);

/**
 * Success mark: the disc springs in, the tick draws itself and a party popper of confetti bursts out of it,
 * then the pieces flutter down. On a coloured background (`inverse`) the soft halo is left out.
 */
export function SuccessMark({ inverse }: { inverse?: string }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const disc = useSharedValue(reduced ? 1 : 0);
  const halo = useSharedValue(reduced ? 1 : 0);
  const draw = useSharedValue(reduced ? 1 : 0);
  const burst = useSharedValue(0);
  // `inverse` is the colour behind the mark: then the disc is white with a tick in that colour.
  const fill = inverse ? common.white : theme.good;
  const ink = inverse ?? common.white;
  const soft = inverse ? 'rgba(255,255,255,0.18)' : theme.goodSoft;

  useEffect(() => {
    if (reduced) return;
    halo.set(withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
    disc.set(withSpring(1, { damping: 11, stiffness: 190 }));
    draw.set(withDelay(260, withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })));
    burst.set(withDelay(380, withTiming(1, { duration: 2200, easing: Easing.linear })));
  }, [reduced, disc, halo, draw, burst]);

  const haloStyle = useAnimatedStyle(() => ({ opacity: halo.get(), transform: [{ scale: 0.6 + 0.4 * halo.get() }] }));
  const discStyle = useAnimatedStyle(() => ({ transform: [{ scale: disc.get() }] }));
  const tick = useAnimatedProps(() => ({ strokeDashoffset: TICK_LEN * (1 - draw.get()) }));

  return (
    <View style={styles.wrap} accessible={false}>
      {inverse ? null : <Animated.View style={[styles.halo, { backgroundColor: soft }, haloStyle]} />}
      {reduced ? null : Array.from({ length: PIECES }, (_, i) => <Piece key={i} index={i} p={burst} />)}
      <Animated.View style={[styles.disc, { backgroundColor: fill, shadowColor: inverse ? '#000' : theme.good }, discStyle]}>
        <Svg width={DISC * 0.62} height={DISC * 0.62} viewBox="0 0 24 24">
          <AnimatedPath d={TICK} stroke={ink} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={TICK_LEN} animatedProps={tick} />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Stable 0..1 "random" per piece, so a re-render never reshuffles the confetti. */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * One confetti piece: shot out of the disc mostly upwards, slowed by air, then pulled down by gravity,
 * spinning and flipping (scaleY) like paper, fading out at the end.
 */
function Piece({ index, p }: { index: number; p: SharedValue<number> }) {
  const angle = -Math.PI / 2 + (rand(index, 1) - 0.5) * Math.PI * 1.5;
  const speed = 110 + rand(index, 2) * 150;
  const fall = 260 + rand(index, 3) * 160;
  const spin = (rand(index, 4) - 0.5) * 1440;
  const flips = 2 + rand(index, 5) * 4;
  const shape = index % 3;
  const color = CONFETTI[index % CONFETTI.length];
  const style = useAnimatedStyle(() => {
    const t = p.get();
    const out = 1 - (1 - t) ** 3;
    return {
      opacity: t === 0 ? 0 : interpolate(t, [0, 0.75, 1], [1, 1, 0]),
      transform: [
        { translateX: Math.cos(angle) * speed * out },
        { translateY: Math.sin(angle) * speed * out + fall * t * t },
        { rotate: `${spin * t}deg` },
        { scaleY: Math.cos(t * flips * Math.PI * 2) },
      ],
    };
  });
  return <Animated.View style={[shape === 0 ? styles.rect : shape === 1 ? styles.strip : styles.round, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  wrap: { width: BOX, height: BOX * 0.72, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: HALO, height: HALO, borderRadius: HALO / 2 },
  disc: {
    width: DISC,
    height: DISC,
    borderRadius: DISC / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  rect: { position: 'absolute', width: 9, height: 6, borderRadius: 1 },
  strip: { position: 'absolute', width: 4, height: 12, borderRadius: 1 },
  round: { position: 'absolute', width: 7, height: 7, borderRadius: 3.5 },
});
