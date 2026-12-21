import { useEffect } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming, ZoomIn, type SharedValue } from 'react-native-reanimated';
import { toast } from 'sonner-native';
import { BadgeCheck, Bike, MessageCircle, Phone, Star } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { SUPPORT_PHONE } from '@/constants/app';
import { common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

type Props = {
  partner: { name: string; averageRating: string; totalReviews: number };
  /** Shown under the name, e.g. "Waiting for them to accept". */
  note: string;
  tint: { bg: string; ink: string };
  /** Shown with the riding scooter once the professional has accepted. */
  slot?: string;
};

const SPEED_LINES = [
  { top: 6, width: 7, offset: 0 },
  { top: 11, width: 10, offset: 0.35 },
  { top: 16, width: 6, offset: 0.7 },
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

/** Who is coming: photo, name, rating, and buttons to call or chat; a small rider shows when they arrive. */
export function ProAssignedCard({ partner: expert, note, tint, slot }: Props) {
  const theme = useTheme();
  const rating = Number(expert.averageRating);

  // ponytail: calls go to the support line; the backend should give a masked number that rings the professional.
  const call = () => Linking.openURL(`tel:${SUPPORT_PHONE}`);
  const chat = () => toast.info('Chat opens on the day of the visit', { description: `You can message ${expert.name.split(' ')[0]} once they start the trip.` });

  return (
    <Animated.View entering={FadeInDown.duration(420)} style={[styles.card, { backgroundColor: theme.surface }]}>
      <Text style={[styles.eyebrow, { color: theme.muted }]}>Your professional</Text>
      <View style={styles.row}>
        <Animated.View entering={ZoomIn.delay(150).springify().damping(12)} style={[styles.avatar, { backgroundColor: tint.bg }]}>
          <Text style={[styles.initials, { color: tint.ink }]}>{initials(expert.name)}</Text>
          <View style={[styles.verified, { backgroundColor: theme.surface }]}>
            <BadgeCheck size={16} color={theme.verified} strokeWidth={2.4} />
          </View>
        </Animated.View>
        <View style={styles.flex}>
          <Text style={[styles.name, { color: theme.fg }]}>{expert.name}</Text>
          <Text numberOfLines={1} style={[styles.provider, { color: theme.muted }]}>
            {note}
          </Text>
          {expert.totalReviews ? (
            <View style={styles.meta}>
              <Star size={12} color={common.star} fill={common.star} />
              <Text style={[styles.metaText, { color: theme.fg }]}>{rating.toFixed(1)}</Text>
              <Text style={[styles.metaText, { color: theme.muted }]}>· {expert.totalReviews} reviews</Text>
            </View>
          ) : null}
        </View>
        <Tap label={`Call ${expert.name}`} onPress={call} to={0.9}>
          <View style={[styles.action, { backgroundColor: theme.field }]}>
            <Phone size={18} color={theme.fg} strokeWidth={2.2} />
          </View>
        </Tap>
        <Tap label={`Chat with ${expert.name}`} onPress={chat} to={0.9}>
          <View style={[styles.action, { backgroundColor: theme.primary }]}>
            <MessageCircle size={18} color={theme.onPrimary} strokeWidth={2.2} />
          </View>
        </Tap>
      </View>
      {slot ? (
        <View style={[styles.arrival, { backgroundColor: theme.field }]}>
          <OnTheWay color={theme.good} />
          <Text style={[styles.arrivalText, { color: theme.fg }]}>
            Arriving <Text style={styles.bold}>{slot}</Text>
          </Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

/** A rider bobbing along, with speed lines streaming off behind. Still with reduced motion. */
function OnTheWay({ color }: { color: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: 700, easing: Easing.linear }), -1));
  }, [t]);
  const ride = useAnimatedStyle(() => ({ transform: [{ translateY: -1.5 * Math.abs(Math.sin(t.get() * Math.PI * 2)) }] }));
  return (
    <View style={styles.rider} accessible={false}>
      {SPEED_LINES.map((line) => (
        <SpeedLine key={line.top} t={t} color={color} {...line} />
      ))}
      <Animated.View style={ride}>
        <Bike size={20} color={color} strokeWidth={2.2} />
      </Animated.View>
    </View>
  );
}

/** Each line starts at its own point of the shared loop, slides back and fades. */
function SpeedLine({ t, color, top, width, offset }: { t: SharedValue<number>; color: string; top: number; width: number; offset: number }) {
  const style = useAnimatedStyle(() => {
    const p = (t.get() + offset) % 1;
    return { opacity: 0.8 * (1 - p), transform: [{ translateX: -9 * p }] };
  });
  return <Animated.View style={[styles.speed, { top, width, backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 18, padding: 14 },
  eyebrow: { fontSize: 11.5, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 19, fontWeight: '800' },
  verified: { position: 'absolute', right: -3, bottom: -3, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 16.5, fontWeight: '800', letterSpacing: -0.3 },
  provider: { fontSize: 12.5, marginTop: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  metaText: { fontSize: 12.5, fontWeight: '600' },
  action: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  arrival: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, borderRadius: 12, paddingHorizontal: 12, height: 40 },
  arrivalText: { fontSize: 13.5 },
  bold: { fontWeight: '800' },
  rider: { width: 34, height: 22, alignItems: 'flex-end', justifyContent: 'center' },
  speed: { position: 'absolute', left: 5, height: 2, borderRadius: 1 },
});
