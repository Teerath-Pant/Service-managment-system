import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import LottieView from 'lottie-react-native';

import { Button } from '@/components/shared/ui/button';
import { useTheme } from '@/lib/shared/use-theme';

const ANIMATION = require('@/assets/lootie/404.json');

/** Any link that matches no screen, for example a broken deep link. */
export default function NotFoundScreen() {
  const theme = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <View accessible={false}>
        <LottieView source={ANIMATION} autoPlay loop style={styles.animation} />
      </View>
      <Text role="heading" style={[styles.title, { color: theme.fg }]}>
        Page not found
      </Text>
      <Text style={[styles.body, { color: theme.muted }]}>The page you&apos;re looking for doesn&apos;t exist or has been moved.</Text>
      <View style={styles.action}>
        <Button label="Go to home" onPress={() => router.replace('/')} square />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  animation: { width: 300, height: 300 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5, marginTop: 8, textAlign: 'center' },
  body: { fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 6 },
  action: { alignSelf: 'stretch', marginTop: 24 },
});
