import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Info, TriangleAlert, X } from 'lucide-react-native';
import { Toaster } from 'sonner-native';

import { common } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';

/** Round coloured badge with a white mark, used as each toast's icon. */
function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return <View style={[styles.badge, { backgroundColor: color }]}>{children}</View>;
}

/**
 * App-wide toasts (sonner-native), styled as our cards. Show one from anywhere:
 * `toast.success('Profile saved', { description: '…' })` with `import { toast } from 'sonner-native'`.
 */
export function AppToaster() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const mark = { size: 14, color: common.white, strokeWidth: 3.2 };

  return (
    <Toaster
      position="top-center"
      theme={theme.isDark ? 'dark' : 'light'}
      duration={2600}
      // A custom offset replaces sonner's own safe-area spacing, so add the status bar height back.
      offset={insets.top + 8}
      gap={8}
      swipeToDismissDirection="up"
      icons={{
        success: (
          <Badge color={theme.good}>
            <Check {...mark} />
          </Badge>
        ),
        error: (
          <Badge color={theme.danger}>
            <X {...mark} />
          </Badge>
        ),
        warning: (
          <Badge color={theme.warn}>
            <TriangleAlert {...mark} strokeWidth={2.6} size={13} />
          </Badge>
        ),
        info: (
          <Badge color={theme.primary}>
            <Info size={14} color={theme.onPrimary} strokeWidth={2.6} />
          </Badge>
        ),
      }}
      toastOptions={{
        style: {
          backgroundColor: theme.surface,
          borderColor: theme.line,
          borderWidth: 1,
          borderRadius: 20,
          paddingVertical: 14,
          paddingHorizontal: 14,
          shadowColor: common.shadow,
          shadowOpacity: theme.isDark ? 0.5 : 0.12,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 10 },
          elevation: 8,
        },
        titleStyle: { color: theme.fg, fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
        descriptionStyle: { color: theme.muted, fontSize: 13, marginTop: 2 },
      }}
    />
  );
}

const styles = StyleSheet.create({
  badge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
