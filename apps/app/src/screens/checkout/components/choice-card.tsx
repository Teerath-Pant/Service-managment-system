import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import type { LucideIcon } from 'lucide-react-native';

import { Cover } from '@/components/ui/cover';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  icon: LucideIcon;
  /** Photo shown in place of the icon; the icon stays as the fallback. */
  image?: ImageSourcePropType;
  /** Replaces the photo or icon, e.g. brand logos. */
  lead?: ReactNode;
  title: string;
  note: string;
  selected: boolean;
  onPress: () => void;
  /** Shown under the row while selected, e.g. the UPI ID field. */
  children?: ReactNode;
};

/** Radio option as a card: photo (or icon), title, note, and a filled dot when picked. */
export function ChoiceCard({ icon: Icon, image, lead, title, note, selected, onPress, children }: Props) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: selected ? theme.primary : theme.line }]}>
      <Pressable role="radio" aria-checked={selected} aria-label={`${title}. ${note}`} onPress={onPress} style={styles.row}>
        {lead ?? (image ? (
          <Cover art={{ icon: Icon, bg: theme.field, ink: theme.fg, image }} alt="" width={44} height={44} iconSize={18} style={styles.photo} />
        ) : (
          <View style={[styles.icon, { backgroundColor: theme.field }]}>
            <Icon size={18} color={theme.fg} strokeWidth={2.1} />
          </View>
        ))}
        <View style={styles.text}>
          <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
          <Text numberOfLines={1} style={[styles.note, { color: theme.muted }]}>
            {note}
          </Text>
        </View>
        <View style={[styles.radio, { borderColor: selected ? theme.primary : theme.faint }]}>
          {selected ? <Animated.View entering={ZoomIn.duration(160)} style={[styles.dot, { backgroundColor: theme.primary }]} /> : null}
        </View>
      </Pressable>
      {selected && children ? (
        <Animated.View entering={FadeIn.duration(200)} style={styles.extra}>
          {children}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  photo: { borderRadius: 12 },
  text: { flex: 1 },
  title: { fontSize: 14.5, fontWeight: '700', letterSpacing: -0.1 },
  note: { fontSize: 12.5, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  extra: { paddingHorizontal: 12, paddingBottom: 12 },
});
