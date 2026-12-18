import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import type { LucideIcon } from 'lucide-react-native';

import { useTheme } from '@/lib/shared/use-theme';
import { SPRING } from '@/constants/motion';

type Option<K extends string> = { key: K; label: string; icon?: LucideIcon };
type Props<K extends string> = { options: Option<K>[]; value: K; onChange: (key: K) => void; label: string };

/** Pill switch with a sliding thumb under the selected option. */
export function Segmented<K extends string>({ options, value, onChange, label }: Props<K>) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const segment = (width - 6) / options.length;
  const index = Math.max(0, options.findIndex((o) => o.key === value));

  const x = useSharedValue(index);
  useEffect(() => {
    x.set(withSpring(index, SPRING));
  }, [index, x]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * segment }] }));

  return (
    <View role="tablist" aria-label={label} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[styles.track, { backgroundColor: theme.field }]}>
      {width > 0 ? (
        <Animated.View
          style={[
            styles.thumb,
            { width: segment, backgroundColor: theme.thumb, shadowColor: theme.thumbShadow, shadowOpacity: theme.thumbShadowOpacity },
            thumb,
          ]}
        />
      ) : null}
      {options.map(({ key, label: text, icon: Icon }) => {
        const on = key === value;
        const color = on ? theme.fg : theme.muted;
        return (
          <Pressable key={key} role="tab" aria-selected={on} aria-label={text} onPress={() => onChange(key)} style={styles.option}>
            {Icon ? <Icon size={16} color={color} strokeWidth={2.2} /> : null}
            <Text style={[styles.label, { color }]}>{text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 40, borderRadius: 13, padding: 3, flexDirection: 'row' },
  thumb: { position: 'absolute', top: 3, left: 3, bottom: 3, borderRadius: 10, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  option: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  label: { fontSize: 14.5, fontWeight: '600' },
});
