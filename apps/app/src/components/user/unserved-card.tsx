import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import LottieView from 'lottie-react-native';

import { Button } from '@/components/shared/ui/button';
import { useTheme } from '@/lib/shared/use-theme';

const ANIMATION = require('@/assets/lootie/Not_Available.json');

/** Shown instead of services when no franchise covers the picked address. */
export function UnservedCard({ pin, onChange }: { pin?: string; onChange: () => void }) {
  const theme = useTheme();
  return (
    <Animated.View role="alert" entering={FadeInDown.duration(320)} style={styles.card}>
      <View accessible={false}>
        <LottieView source={ANIMATION} autoPlay loop style={styles.animation} />
      </View>
      <Text style={[styles.title, { color: theme.fg }]}>We&apos;re not in your area yet</Text>
      <Text style={[styles.body, { color: theme.muted }]}>
        Our services aren&apos;t available{pin ? ` at PIN code ${pin}` : ' at this address'} right now. Choose another location to see services.
      </Text>
      <View style={styles.action}>
        <Button label="Change location" onPress={onChange} square />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20 },
  animation: { width: 220, height: 220 },
  title: { fontSize: 19, fontWeight: '800', letterSpacing: -0.4, marginTop: 8, textAlign: 'center' },
  body: { fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 6 },
  action: { alignSelf: 'stretch', marginTop: 20 },
});
