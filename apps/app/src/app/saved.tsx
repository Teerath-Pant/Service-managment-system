import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition, ZoomOut } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';

import { ProCard } from '@/components/pro-card';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { PROS } from '@/data/pros';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

/** Professionals the customer hearted, to book again quickly. */
export default function SavedScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { saved, toggleSaved } = useAppStore();
  const pros = PROS.filter((p) => saved.includes(p.id));

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Saved professionals" />
      {pros.length ? (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          <Text style={[styles.note, { color: theme.muted }]}>Tap the heart again to remove someone.</Text>
          {pros.map((p, i) => (
            <Animated.View key={p.id} entering={FadeInDown.delay(i * 60).duration(350)} exiting={ZoomOut.duration(200)} layout={LinearTransition}>
              <ProCard pro={p} width={width - 32} photoH={150} mode="scheduled" liked onLike={() => toggleSaved(p.id)} />
            </Animated.View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.field }]}>
            <Heart size={30} color={theme.fg} strokeWidth={1.8} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.fg }]}>No saved professionals</Text>
          <Text style={[styles.emptyNote, { color: theme.muted }]}>Tap the heart on any professional to keep them here.</Text>
          <View style={styles.emptyAction}>
            <Button label="Browse professionals" onPress={() => router.navigate('/home')} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { padding: 16, paddingTop: 4, gap: 14 },
  note: { fontSize: 13 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 60 },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 16, letterSpacing: -0.3 },
  emptyNote: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  emptyAction: { alignSelf: 'stretch', marginTop: 20 },
});
