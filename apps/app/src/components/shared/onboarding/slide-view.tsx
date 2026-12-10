import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { Cover } from '@/components/shared/ui/cover';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

import type { Chip, Slide } from './data';

const STAGE = 300;
const PLATE = 200;

type Props = { slide: Slide; index: number; x: SharedValue<number>; width: number };

/** One onboarding page. The tile and chips move at different speeds as you swipe (parallax). */
export function SlideView({ slide, index, x, width }: Props) {
  const theme = useTheme();

  // Page progress: -1 (page to the right), 0 (on screen), 1 (page to the left).
  const plate = useAnimatedStyle(() => {
    const p = Math.max(-1, Math.min(1, x.value / width - index));
    return {
      transform: [
        { translateX: interpolate(p, [-1, 0, 1], [width * 0.3, 0, -width * 0.3]) },
        { rotate: `${interpolate(p, [-1, 0, 1], [30, 0, -30])}deg` },
        { scale: interpolate(Math.abs(p), [0, 1], [1, 0.8]) },
      ],
    };
  });
  const near = useAnimatedStyle(() => {
    const p = Math.max(-1, Math.min(1, x.value / width - index));
    return { transform: [{ translateX: interpolate(p, [-1, 0, 1], [width * 0.6, 0, -width * 0.6]) }] };
  });
  const far = useAnimatedStyle(() => {
    const p = Math.max(-1, Math.min(1, x.value / width - index));
    return { transform: [{ translateX: interpolate(p, [-1, 0, 1], [width * 0.9, 0, -width * 0.9]) }] };
  });
  const copy = useAnimatedStyle(() => {
    const p = Math.abs(x.value / width - index);
    return { opacity: interpolate(p, [0, 0.6], [1, 0], 'clamp'), transform: [{ translateY: interpolate(p, [0, 1], [0, 24], 'clamp') }] };
  });

  return (
    <View style={[styles.slide, { width }]}>
      <View style={styles.stageWrap}>
        <View style={styles.stage}>
          <Svg width={STAGE} height={STAGE} style={StyleSheet.absoluteFill}>
            <Circle cx={STAGE / 2} cy={STAGE / 2} r={STAGE / 2 - 2} stroke={theme.line} strokeWidth={1.5} fill="none" />
            <Circle cx={STAGE / 2} cy={STAGE / 2} r={STAGE / 2 - 30} fill={slide.art.bg} fillOpacity={theme.isDark ? 0.08 : 0.45} />
          </Svg>
          <Animated.View style={[styles.plate, { borderColor: theme.surface }, plate]}>
            <Cover art={slide.art} alt="" width={PLATE} height={PLATE} iconSize={84} style={styles.platePhoto} />
          </Animated.View>
          <Animated.View style={[styles.chipTop, near]}>
            <FloatingChip chip={slide.chips[0]} delay={0} />
          </Animated.View>
          <Animated.View style={[styles.chipBottom, far]}>
            <FloatingChip chip={slide.chips[1]} delay={700} />
          </Animated.View>
        </View>
      </View>
      <Animated.View style={[styles.copy, copy]}>
        <Text style={[styles.title, { color: theme.fg }]}>{slide.title}</Text>
        <Text style={[styles.body, { color: theme.muted }]}>{slide.body}</Text>
      </Animated.View>
    </View>
  );
}

/** Small label card that bobs gently. */
function FloatingChip({ chip, delay }: { chip: Chip; delay: number }) {
  const theme = useTheme();
  const y = useSharedValue(0);
  useEffect(() => {
    y.set(withDelay(delay, withRepeat(withSequence(withTiming(-6, { duration: 1400 }), withTiming(0, { duration: 1400 })), -1)));
  }, [delay, y]);
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const Icon = chip.icon;

  return (
    <Animated.View style={[styles.chip, { backgroundColor: theme.surface, borderColor: theme.line }, bob]}>
      <View style={[styles.chipIcon, { backgroundColor: theme.accentSoft }]}>
        <Icon size={14} color={theme.accentInk} strokeWidth={2.4} />
      </View>
      <Text style={[styles.chipLabel, { color: theme.fg }]}>{chip.label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slide: { flex: 1 },
  stageWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stage: { width: STAGE, height: STAGE, alignItems: 'center', justifyContent: 'center' },
  plate: {
    width: PLATE + 8,
    height: PLATE + 8,
    borderRadius: (PLATE + 8) / 2,
    borderWidth: 4,
    shadowColor: common.shadow,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  platePhoto: { borderRadius: PLATE / 2 },
  chipTop: { position: 'absolute', top: 28, left: -18 },
  chipBottom: { position: 'absolute', bottom: 34, right: -18 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 38,
    paddingLeft: 6,
    paddingRight: 12,
    borderRadius: 19,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: common.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  chipIcon: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  chipLabel: { fontSize: 13, fontWeight: '700' },
  copy: { paddingHorizontal: 28, paddingBottom: 8, alignItems: 'center' },
  title: { fontSize: 30, lineHeight: 35, fontWeight: '800', letterSpacing: -1, textAlign: 'center' },
  body: { fontSize: 15.5, lineHeight: 22, textAlign: 'center', marginTop: 12, maxWidth: 340 },
});
