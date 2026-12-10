import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react-native';
import { Toaster } from 'sonner-native';

import { common, toastColors } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';

/**
 * App-wide toasts (sonner-native): a dark card (near-black on light screens, graphite on dark) with a solid status icon, title, muted description and a close X.
 * Show one from anywhere: `toast.success('Profile saved', { description: '…' })` with `import { toast } from 'sonner-native'`.
 * Pass `action: { label, onClick }` for a button.
 */
export function AppToaster() {
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const c = isDark ? toastColors.onDark : toastColors.onLight;
  const icon = { size: 22, strokeWidth: 2.2, color: c.bg };

  return (
    <Toaster
      position="top-center"
      // The card is dark in both modes, so sonner's close-button colour uses its dark set.
      theme="dark"
      duration={3200}
      // A custom offset replaces sonner's own safe-area spacing, so add the status bar height back.
      offset={insets.top + 8}
      gap={8}
      closeButton
      swipeToDismissDirection="up"
      // Solid status glyphs (filled shape, mark cut out in the card colour), as in Stripe or Apple alerts.
      icons={{
        success: <CircleCheck {...icon} fill={c.success} />,
        error: <CircleX {...icon} fill={c.error} />,
        warning: <TriangleAlert {...icon} fill={c.warning} />,
        info: <Info {...icon} fill={c.info} />,
      }}
      toastOptions={{
        style: {
          backgroundColor: c.bg,
          borderColor: c.border,
          borderWidth: 1,
          borderRadius: 16,
          paddingVertical: 14,
          paddingHorizontal: 14,
          shadowColor: common.shadow,
          shadowOpacity: isDark ? 0.5 : 0.28,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 12 },
          elevation: 10,
        },
        toastContentStyle: { gap: 12 },
        titleStyle: { color: c.title, fontSize: 14.5, fontWeight: '700', letterSpacing: -0.15, lineHeight: 20 },
        descriptionStyle: { color: c.body, fontSize: 13, lineHeight: 18, marginTop: 2 },
        // The X sits at the end of the row; a touch smaller and dimmer than sonner's.
        closeButtonIconStyle: { transform: [{ scale: 0.8 }], opacity: 0.7 },
        // sonner renders the buttons row even with no buttons, and applies this style to it, so no margin here:
        // its own default adds the top margin only when a toast has an action.
        buttonsStyle: { gap: 8 },
        actionButtonStyle: { backgroundColor: c.button, borderWidth: 0, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
        actionButtonTextStyle: { color: c.title, fontSize: 13, fontWeight: '700' },
        cancelButtonTextStyle: { color: c.body, fontSize: 13, fontWeight: '600' },
      }}
    />
  );
}
