import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, ZoomIn } from 'react-native-reanimated';
import { Check, X } from 'lucide-react-native';

import { useTheme } from '@/hooks/use-theme';
import type { Order } from '@/store/app-store';

type Step = { title: string; note?: string; state: 'done' | 'current' | 'todo' | 'failed' };

const START = 150;
/** Time per step: the line fills, then the next dot pops in. */
const STEP_MS = 550;
const FILL_MS = 420;
const at = (i: number) => START + i * STEP_MS;

// ponytail: steps derive from the booking state only; drive them from live job status once the backend sends it.
function stepsFor(order: Order, placed: string, assigned?: string): Step[] {
  if (order.state === 'cancelled') {
    return [
      { title: 'Booked', note: placed, state: 'done' },
      { title: 'Cancelled', note: 'This booking was cancelled', state: 'failed' },
    ];
  }
  const done = order.state === 'completed';
  const slot = order.items[0]?.slot;
  return [
    { title: 'Booked', note: placed, state: 'done' },
    { title: 'Professional assigned', note: done ? undefined : assigned, state: 'done' },
    { title: 'On the way', note: done || !slot ? undefined : `Starts the trip before ${slot}`, state: done ? 'done' : 'current' },
    { title: 'Service done', state: done ? 'done' : 'todo' },
  ];
}

/** Order-tracking timeline: each line fills down to the next step in turn, and the current step pulses. */
export function StatusTimeline({ order, placed, assigned }: { order: Order; placed: string; /** Who is coming, e.g. "Ravi Kumar". */ assigned?: string }) {
  const theme = useTheme();
  const steps = stepsFor(order, placed, assigned);

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        const next = steps[i + 1];
        const color = step.state === 'done' ? theme.good : step.state === 'failed' ? theme.danger : step.state === 'current' ? theme.primary : theme.faint;
        const filled = step.state === 'done' || step.state === 'failed';
        // A dot appears once the line above it has filled; todo dots are there from the start.
        const delay = i === 0 || step.state === 'todo' ? 0 : at(i - 1) + FILL_MS;
        return (
          <View key={step.title} style={styles.step}>
            <View style={styles.rail}>
              <View style={styles.dotBox}>
                {step.state === 'current' ? <Pulse color={color} delay={delay} /> : null}
                <Animated.View
                  entering={step.state === 'todo' ? undefined : ZoomIn.delay(delay).springify().damping(12)}
                  style={[styles.dot, { borderColor: color, backgroundColor: filled ? color : theme.surface }]}
                >
                  {step.state === 'done' ? <Check size={12} color={theme.onPrimary} strokeWidth={3.2} /> : null}
                  {step.state === 'failed' ? <X size={12} color={theme.onPrimary} strokeWidth={3.2} /> : null}
                  {step.state === 'current' ? <View style={[styles.inner, { backgroundColor: color }]} /> : null}
                </Animated.View>
              </View>
              {last ? null : (
                <Line track={theme.line} color={next.state === 'failed' ? theme.danger : theme.good} filled={next.state !== 'todo'} delay={at(i)} />
              )}
            </View>
            <View style={[styles.text, !last && styles.gap]}>
              <Text style={[styles.title, { color: step.state === 'todo' ? theme.muted : theme.fg }]}>{step.title}</Text>
              {step.note ? <Text style={[styles.note, { color: theme.muted }]}>{step.note}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** Grey track; when `filled`, the colour grows down it from the top. */
function Line({ track, color, filled, delay }: { track: string; color: string; filled: boolean; delay: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (filled) p.set(withDelay(delay, withTiming(1, { duration: FILL_MS, easing: Easing.inOut(Easing.cubic) })));
  }, [filled, delay, p]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleY: p.get() }] }));

  return (
    <View style={[styles.line, { backgroundColor: track }]}>
      <Animated.View style={[styles.fill, { backgroundColor: color }, fill]} />
    </View>
  );
}

/** Ring that keeps spreading out from the current step, like live order tracking. */
function Pulse({ color, delay }: { color: string; delay: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1300, easing: Easing.out(Easing.quad) }), -1)));
  }, [delay, t]);
  const ring = useAnimatedStyle(() => ({
    opacity: interpolate(t.get(), [0, 0.1, 1], [0, 0.4, 0]),
    transform: [{ scale: interpolate(t.get(), [0, 1], [1, 2.2]) }],
  }));
  return <Animated.View pointerEvents="none" style={[styles.pulse, { backgroundColor: color }, ring]} />;
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 18, borderWidth: 1 },
  step: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 22 },
  dotBox: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  pulse: { position: 'absolute', width: 22, height: 22, borderRadius: 11 },
  inner: { width: 8, height: 8, borderRadius: 4 },
  line: { flex: 1, width: 2, marginVertical: 3, borderRadius: 1, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, transformOrigin: 'top' },
  text: { flex: 1, paddingTop: 1 },
  gap: { paddingBottom: 20 },
  title: { fontSize: 14.5, fontWeight: '700' },
  note: { fontSize: 12.5, marginTop: 2 },
});
