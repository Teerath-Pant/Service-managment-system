import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { ShoppingCart } from 'lucide-react-native';

import { Button } from '@/components/shared/ui/button';
import { useTheme } from '@/lib/shared/use-theme';

export function EmptyCart() {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <Animated.View entering={ZoomIn.springify().damping(14)} style={[styles.icon, { backgroundColor: theme.field }]}>
        <ShoppingCart size={30} color={theme.muted} strokeWidth={2} />
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(80).duration(360)} style={styles.text}>
        <Text style={[styles.title, { color: theme.fg }]}>Your cart is empty</Text>
        <Text style={[styles.body, { color: theme.muted }]}>Pick a service and a time slot, and it will show up here.</Text>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(160).duration(360)} style={styles.action}>
        <Button label="Browse services" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 60 },
  icon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  text: { alignItems: 'center', marginTop: 18 },
  title: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  body: { fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 6 },
  action: { alignSelf: 'stretch', marginTop: 24 },
});
