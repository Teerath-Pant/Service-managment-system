import { useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { SubCategorySection, SubCategorySkeleton } from '@/components/user/sub-category-section';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Logo } from '@/components/shared/ui/logo';
import { brand, common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { imageUri, useCategory, useSubCategories } from '@/lib/shared/catalog';

/** Height of the picture's stage under the name. */
const BANNER_H = 140;
/**
 * Category pictures are square cut-outs with clear space around the subject (7% at the top in the tightest one),
 * so a square a bit taller than the banner, standing on its bottom edge, shows every subject whole and large.
 */
const PHOTO = 150;

/** The category's name, the last word in gold, with a gold rule under it. */
function BannerTitle({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  return (
    <View>
      <View role="heading" aria-label={name} accessible style={styles.title}>
        {words.map((word, i) => (
          <Text key={`${word}-${i}`} style={[styles.word, i === words.length - 1 && words.length > 1 && { color: common.star }]}>
            {word}
          </Text>
        ))}
      </View>
      <View style={styles.rule} />
    </View>
  );
}

/** One category (categories.get) with every sub-category and its packages. */
export default function CategoryScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const category = useCategory(id);
  const subs = useSubCategories(id);
  // Once the name in the banner has scrolled away, it moves up into the header.
  const [titleUp, setTitleUp] = useState(false);
  // With a picture the header is blue, one piece with the banner under it (white while the page is loading is avoided too).
  const blue = category.isPending || !!category.data?.image;

  if (category.isError) return <Redirect href="/home" />;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      {blue ? <StatusBar style="light" /> : null}
      {/* With a picture the banner carries the name; the header takes it over when the banner scrolls off. */}
      <ScreenHeader title={category.data && (!category.data.image || titleUp) ? category.data.name : ''} fill={blue ? brand.blue : undefined} />
      {category.isPending || subs.isPending ? (
        <View>
          {/* A banner placeholder unless the category is known to have no image. */}
          {category.isPending || category.data?.image ? (
            <Skeleton>
              <Bone w={width} h={200} r={0} style={styles.ghostBanner} />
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
          scrollEventThrottle={32}
          onScroll={(e) => {
            const up = e.nativeEvent.contentOffset.y > 70;
            if (up !== titleUp) setTitleUp(up);
          }}
          ListHeaderComponent={
            category.data?.image ? (
              <View style={styles.banner}>
                <LinearGradient colors={[brand.blue, brand.blueDeep]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
                {/* The brand: the wordmark above the name, and again whole under the picture. */}
                <View style={styles.heading}>
                  <Logo height={16} white />
                  <BannerTitle name={category.data.name} />
                </View>
                <View style={styles.stage}>
                  <Image source={{ uri: imageUri(category.data.image) }} alt="" transition={300} style={styles.photo} />
                </View>
                {/* Under the picture, so the whole name of the brand shows. */}
                <View style={styles.brandRow}>
                  <Logo height={20} white />
                </View>
              </View>
            ) : undefined
          }
          ListEmptyComponent={<Text style={[styles.description, { color: theme.muted }]}>No services here yet.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  ghostBanner: { alignSelf: 'center', marginBottom: 16 },
  content: { paddingBottom: 32 },
  gap: { height: 8 },
  description: { fontSize: 14, lineHeight: 20, paddingHorizontal: 16, marginTop: 8 },
  // Edge to edge, with the bottom corners rounded.
  banner: { marginBottom: 16, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, overflow: 'hidden' },
  heading: { alignItems: 'flex-start', gap: 6, paddingHorizontal: 18, paddingTop: 12 },
  title: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  word: { color: common.white, fontSize: 28, lineHeight: 33, fontWeight: '900', letterSpacing: -0.9 },
  rule: { width: 48, height: 3, borderRadius: 2, marginTop: 4, backgroundColor: common.star },
  stage: { height: BANNER_H, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  brandRow: { height: 30, alignItems: 'center', justifyContent: 'center', opacity: 0.55 },
  photo: { width: PHOTO, height: PHOTO },
});

/** Space between sub-category sections. */
const Gap = () => <View style={styles.gap} />;
