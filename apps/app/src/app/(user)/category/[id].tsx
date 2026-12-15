import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { SubCategorySection, SubCategorySkeleton } from '@/components/user/sub-category-section';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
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
        <View>
          {/* A banner placeholder unless the category is known to have no image. */}
          {category.isPending || category.data?.image ? (
            <Skeleton>
              <Bone w="auto" h={140} r={18} style={styles.ghostBanner} />
            </Skeleton>
          ) : null}
          <SubCategorySkeleton />
        </View>
      ) : (
        // Virtualized: a sub-category's section (and its packages fetch) is built only when it nears the screen.
        <FlatList
          data={subs.data}
          keyExtractor={(s) => s.id}
          renderItem={({ item }) => <SubCategorySection sub={item} />}
          ItemSeparatorComponent={Gap}
          initialNumToRender={3}
          windowSize={5}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            category.data?.image ? <Image source={{ uri: imageUri(category.data.image) }} alt="" style={[styles.banner, { backgroundColor: theme.field }]} /> : undefined
          }
          ListEmptyComponent={<Text style={[styles.description, { color: theme.muted }]}>No services here yet.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  ghostBanner: { marginHorizontal: 16 },
  content: { paddingBottom: 32 },
  gap: { height: 8 },
  description: { fontSize: 14, lineHeight: 20, paddingHorizontal: 16, marginTop: 8 },
  banner: { height: 140, marginHorizontal: 16, marginBottom: 8, borderRadius: 18 },
});

/** Space between sub-category sections. */
const Gap = () => <View style={styles.gap} />;
