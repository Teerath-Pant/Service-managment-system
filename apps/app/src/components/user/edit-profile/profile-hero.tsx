import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import { Camera } from 'lucide-react-native';

import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { formatPhone } from '@/lib/shared/format';

const AVATAR = 92;
const INNER = AVATAR - 8;

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('') || '?';

type Props = { name: string; phone: string; avatar: string | null; onPhotoPress: () => void };

/** The avatar with a live preview of name and number beside it. */
export function ProfileHero({ name, phone, avatar, onPhotoPress }: Props) {
  const theme = useTheme();
  return (
    <View>
      <View style={styles.row}>
        <Tap label="Change profile photo" onPress={onPhotoPress} to={0.95}>
          <View style={[styles.avatar, { backgroundColor: theme.bg }]}>
            <Animated.View key={avatar ?? 'initials'} entering={ZoomIn.duration(280)}>
              {avatar ? (
                <Photo uri={avatar} tint={theme.field} />
              ) : (
                <View style={[styles.inner, styles.center, { backgroundColor: theme.iconSoft }]}>
                  <Text style={[styles.initials, { color: theme.icon }]}>{initials(name)}</Text>
                </View>
              )}
            </Animated.View>
            <View style={[styles.badge, { backgroundColor: theme.bg }]}>
              <View style={[styles.badgeInner, { backgroundColor: theme.primary }]}>
                <Camera size={15} color={theme.onPrimary} strokeWidth={2.4} />
              </View>
            </View>
          </View>
        </Tap>
        <View style={styles.identity}>
          <Text numberOfLines={1} style={[styles.name, { color: name ? theme.fg : theme.faint }]}>
            {name || 'Your name'}
          </Text>
          <Text numberOfLines={1} style={[styles.phone, { color: theme.muted }]}>
            {phone ? formatPhone(phone) : '+91 mobile number'}
          </Text>
        </View>
      </View>
    </View>
  );
}

/** Profile photo that fades in over a plain circle. */
function Photo({ uri, tint }: { uri: string; tint: string }) {
  const shown = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: shown.get() }));
  return (
    <View style={[styles.inner, { backgroundColor: tint }]}>
      <Animated.View style={[styles.fill, fade]}>
        <Image source={{ uri }} alt="Your profile photo" contentFit="cover" style={styles.fill} onLoad={() => shown.set(withTiming(1, { duration: 320 }))} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12 },
  avatar: { width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, alignItems: 'center', justifyContent: 'center' },
  inner: { width: INNER, height: INNER, borderRadius: INNER / 2, overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  fill: { width: '100%', height: '100%' },
  initials: { fontSize: 30, fontWeight: '700', letterSpacing: 0.5 },
  badge: { position: 'absolute', right: -2, bottom: 0, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  badgeInner: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  identity: { flex: 1, marginLeft: 14 },
  name: { fontSize: 19, lineHeight: 24, fontWeight: '800', letterSpacing: -0.4 },
  phone: { fontSize: 14, fontVariant: ['tabular-nums'] },
});
