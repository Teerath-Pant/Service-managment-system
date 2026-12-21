import { useEffect } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { SubCategorySection, SubCategorySkeleton } from '@/components/user/sub-category-section';
import { Bone, Skeleton } from '@/components/shared/ui/skeleton';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Logo, LogoMark } from '@/components/shared/ui/logo';
import { brand, common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import { imageUri, useCategory, useSubCategories } from '@/lib/shared/catalog';

/** Height of the picture's stage under the name. */
const BANNER_H = 260;
/**
 * Category pictures are square cut-outs with clear space around the subject (7% at the top in the tightest one),
 * so a square a bit taller than the banner, standing on its bottom edge, shows every subject whole and large.
 */
const PHOTO = 280;

/** The category's name, rising word by word; the last word in gold, then a gold rule draws under it. */
function BannerTitle({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  const rule = useSharedValue(0);
  useEffect(() => {
    rule.set(withDelay(200 + words.length * 90, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) })));
  }, [rule, words.length]);
  const drawn = useAnimatedStyle(() => ({ transform: [{ scaleX: rule.get() }] }));
  return (
    <View>
      <View role="heading" aria-label={name} accessible style={styles.title}>
        {words.map((word, i) => (
          <Animated.Text
            key={`${word}-${i}`}
            entering={FadeInDown.delay(120 + i * 90).springify().damping(16)}
            style={[styles.word, i === words.length - 1 && words.length > 1 && { color: common.star }]}
          >
            {word}
          </Animated.Text>
        ))}
      </View>
      <Animated.View style={[styles.rule, drawn]} />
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

  if (category.isError) return <Redirect href="/home" />;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      {/* With a picture, the banner carries the name. */}
      <ScreenHeader title={category.data && !category.data.image ? category.data.name : ''} />
      {category.isPending || subs.isPending ? (
        <View>
          {/* A banner placeholder unless the category is known to have no image. */}
          {category.isPending || category.data?.image ? (
            <Skeleton>
              <Bone w={width - 32} h={340} r={24} style={styles.ghostBanner} />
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
            category.data?.image ? (
              // Fades in as one; the name then animates on top of the picture.
              <Animated.View entering={FadeInDown.duration(500).easing(Easing.out(Easing.cubic))} style={styles.banner}>
                <LinearGradient colors={[brand.blue, brand.blueDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                {/* The brand behind: the wordmark in the corner, the big mark bleeding off the other side. */}
                <View style={styles.heading}>
                  <Logo height={16} white />
                  <BannerTitle name={category.data.name} />
                </View>
                <View style={styles.watermark}>
                  <LogoMark size={190} white />
                </View>
                <View style={styles.stage}>
                  <Image source={{ uri: imageUri(category.data.image) }} alt="" transition={300} style={styles.photo} />
                </View>
              </Animated.View>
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
  ghostBanner: { alignSelf: 'center', marginTop: 4, marginBottom: 16 },
  content: { paddingBottom: 32 },
  gap: { height: 8 },
  description: { fontSize: 14, lineHeight: 20, paddingHorizontal: 16, marginTop: 8 },
  banner: { marginHorizontal: 16, marginTop: 4, marginBottom: 16, borderRadius: 24, overflow: 'hidden' },
  heading: { alignItems: 'flex-start', gap: 10, paddingHorizontal: 18, paddingTop: 18 },
  title: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  word: { color: common.white, fontSize: 30, lineHeight: 36, fontWeight: '900', letterSpacing: -0.9 },
  rule: { width: 56, height: 4, borderRadius: 2, marginTop: 8, backgroundColor: common.star, transformOrigin: 'left' },
  stage: { height: BANNER_H, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  watermark: { position: 'absolute', right: -36, bottom: -44, opacity: 0.14 },
  photo: { width: PHOTO, height: PHOTO },
});

/** Space between sub-category sections. */
const Gap = () => <View style={styles.gap} />;
