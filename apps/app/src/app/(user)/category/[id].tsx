import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { SubCategorySection } from '@/components/user/sub-category-section';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { useTheme } from '@/lib/shared/use-theme';
import { imageUri, useCategory, useSubCategories } from '@/lib/shared/catalog';

/** One category (categories.get) with every sub-category and its packages. */
export default function CategoryScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = useCategory(id);
  const subs = useSubCategories(id);

  if (category.isError) return <Redirect href="/home" />;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title={category.data?.name ?? ''} />
      {category.isPending || subs.isPending ? (
        <ActivityIndicator style={styles.loading} color={theme.muted} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {category.data?.image ? <Image source={{ uri: imageUri(category.data.image) }} alt="" style={[styles.banner, { backgroundColor: theme.field }]} /> : null}
          {subs.data.map((s) => (
            <SubCategorySection key={s.id} sub={s} />
          ))}
          {subs.data.length ? null : <Text style={[styles.description, { color: theme.muted }]}>No services here yet.</Text>}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { marginTop: 40 },
  content: { paddingBottom: 32, gap: 8 },
  description: { fontSize: 14, lineHeight: 20, paddingHorizontal: 16 },
  banner: { height: 140, marginHorizontal: 16, borderRadius: 18 },
});
