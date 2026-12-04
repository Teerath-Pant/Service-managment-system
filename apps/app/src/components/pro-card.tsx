import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { router } from 'expo-router';
import { BadgeCheck, Clock, Star, Tag, Zap } from 'lucide-react-native';

import { Cover } from '@/components/ui/cover';
import { LikeHeart } from '@/components/ui/like-heart';
import { common } from '@/constants/colors';
import { SPRING } from '@/constants/motion';
import type { Mode, Pro } from '@/data/pros';
import { useTheme } from '@/hooks/use-theme';
import { minutes, money } from '@/utils/format';

type Props = { pro: Pro; width: number; photoH: number; mode: Mode; liked: boolean; onLike: () => void; compact?: boolean };

export function ProCard({ pro: p, width, photoH, mode, liked, onLike, compact }: Props) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const scheduled = mode === 'scheduled';
  const when = scheduled ? `Next: ${p.slot}` : `At your door in ${p.arrive} min`;
  const fee = scheduled ? `From ${money(p.from)}` : p.instantFee === 0 ? 'No instant fee' : `+${money(p.instantFee)} instant fee`;
  const freeInstant = !scheduled && p.instantFee === 0;
  const MetaIcon = scheduled ? Clock : Zap;

  return (
    <Animated.View style={[{ width }, press]}>
      {/* Opens the professional's page. The heart sits beside it, not inside it. */}
      <Pressable
        role="link"
        aria-label={`${p.name}, rated ${p.rating}, ${when}, ${fee}`}
        onPress={() => router.push({ pathname: '/product-detail/[id]', params: { id: p.id } })}
        onPressIn={() => scale.set(withSpring(0.975, SPRING))}
        onPressOut={() => scale.set(withSpring(1, SPRING))}
      >
        <View style={styles.media}>
          <Cover art={p.art} alt={`${p.name} at work`} width={width} height={photoH} />
          <View style={[styles.eta, { backgroundColor: theme.surface }]}>
            <Animated.Text key={when} entering={FadeIn.duration(200)} numberOfLines={1} style={[styles.etaText, { color: theme.fg }]}>
              {when}
            </Animated.Text>
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.nameRow}>
            <Text numberOfLines={1} style={[compact ? styles.nameCompact : styles.name, { color: theme.fg }]}>
              {p.name}
            </Text>
            {p.verified ? <BadgeCheck size={compact ? 15 : 17} color={theme.verified} strokeWidth={2.4} aria-label="Verified" /> : null}
          </View>
          <View style={styles.rating}>
            <Star size={13} color={common.star} fill={common.star} />
            <Text style={[styles.ratingText, { color: theme.fg }]}>{p.rating.toFixed(1)}</Text>
            <Text style={[styles.ratingCount, { color: theme.muted }]}>({p.jobs})</Text>
          </View>
        </View>
        {compact ? null : (
          <Text numberOfLines={1} style={[styles.blurb, { color: theme.muted }]}>
            {p.blurb}
          </Text>
        )}
        <View style={styles.meta}>
          <MetaIcon size={14} color={freeInstant ? theme.good : theme.muted} strokeWidth={2.2} />
          <Text style={[styles.cost, { color: freeInstant ? theme.good : theme.muted, fontWeight: freeInstant ? '600' : '400' }]}>
            {scheduled ? minutes(p.duration) : fee}
          </Text>
          {compact ? null : (
            <Text style={[styles.cost, { color: theme.muted }]}>{scheduled ? `· ${fee} · ${p.km.toFixed(1)} km` : `· From ${money(p.from)}`}</Text>
          )}
        </View>
      </Pressable>
      {p.offer ? (
        <View pointerEvents="none" style={[styles.offer, { backgroundColor: theme.accent }]}>
          <Tag size={11} color={theme.onAccent} strokeWidth={2.8} />
          <Text style={[styles.offerText, { color: theme.onAccent }]}>{p.offer}</Text>
        </View>
      ) : null}
      <HeartButton liked={liked} onPress={onLike} name={p.name} />
    </Animated.View>
  );
}

/** Save toggle that squashes, then springs back. */
function HeartButton({ liked, onPress, name }: { liked: boolean; onPress: () => void; name: string }) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      role="button"
      aria-label={liked ? `Remove ${name} from saved professionals` : `Save ${name}`}
      hitSlop={6}
      onPress={() => {
        scale.set(withSequence(withTiming(0.7, { duration: 90 }), withSpring(1, { damping: 7, stiffness: 320, mass: 0.6 })));
        onPress();
      }}
      style={[styles.heart, { backgroundColor: theme.surface }]}
    >
      <Animated.View style={style}>
        <LikeHeart liked={liked} size={17} offColor={theme.heartOff} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  media: { borderRadius: 18, overflow: 'hidden' },
  eta: { position: 'absolute', right: 10, bottom: 10, height: 26, paddingHorizontal: 10, borderRadius: 13, justifyContent: 'center' },
  etaText: { fontSize: 12.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  nameRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { flexShrink: 1, fontSize: 18, fontWeight: '700', letterSpacing: -0.4 },
  nameCompact: { flexShrink: 1, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 13.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  ratingCount: { fontSize: 13, fontVariant: ['tabular-nums'] },
  blurb: { fontSize: 14, marginTop: 3 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  cost: { fontSize: 13.5, fontVariant: ['tabular-nums'] },
  offer: { position: 'absolute', left: 10, top: 10, height: 26, paddingLeft: 8, paddingRight: 10, borderRadius: 13, flexDirection: 'row', alignItems: 'center', gap: 4 },
  offerText: { fontSize: 12, fontWeight: '700' },
  heart: { position: 'absolute', right: 10, top: 10, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
