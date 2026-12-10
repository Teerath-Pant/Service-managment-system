import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MessageSquareText } from 'lucide-react-native';

import { PackageRow } from '@/components/user/package-row';
import { SectionHead } from '@/components/shared/ui/section-head';
import { Tap } from '@/components/shared/ui/tap';
import { useTheme } from '@/lib/shared/use-theme';
import { usePackages, type SubCategory } from '@/lib/shared/catalog';

/** One sub-category: its packages, and a way to describe a problem when no package fits. */
export function SubCategorySection({ sub }: { sub: SubCategory }) {
  const theme = useTheme();
  const packages = usePackages({ subCategoryId: sub.id });
  return (
    <View>
      <SectionHead title={sub.name} note={packages.isPending ? undefined : `${packages.data.length}`} />
      <View style={styles.list}>
        {packages.data.map((p) => (
          <PackageRow key={p.id} pkg={p} />
        ))}
        <Tap label={`Describe your ${sub.name} problem`} role="link" onPress={() => router.push({ pathname: '/request/[id]', params: { id: sub.id } })} to={0.98}>
          <View style={[styles.request, { borderColor: theme.line }]}>
            <MessageSquareText size={18} color={theme.fg} strokeWidth={2.1} />
            <View style={styles.flex}>
              <Text style={[styles.title, { color: theme.fg }]}>{packages.data.length ? 'Not sure what you need?' : 'Describe your problem'}</Text>
              <Text style={[styles.note, { color: theme.muted }]}>Tell us the problem and we’ll send the right professional.</Text>
            </View>
          </View>
        </Tap>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: 16, gap: 12 },
  request: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed' },
  title: { fontSize: 14.5, fontWeight: '700' },
  note: { fontSize: 12.5, marginTop: 2 },
});
