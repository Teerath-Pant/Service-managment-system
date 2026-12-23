import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react-native';
import { Toaster } from 'sonner-native';

import { common, toastTone } from '@/constants/colors';
import { useModalOpen } from '@/lib/shared/modal-open';

const ON = 'rgba(255,255,255,0.86)';

/**
 * App-wide toasts (sonner-native): square card coloured by situation (green success, red error,
 * amber warning, blue info / plain), white icon, title, description and close X.
 * Show one from anywhere: `toast.success('Profile saved', { description: '…' })` with `import { toast } from 'sonner-native'`.
 * Pass `icon` for a custom glyph (white), `action: { label, onClick }` for a button.
 */
/** `inModal`: the one drawn inside a Modal. A Modal is its own window above the app's, so toasts under it would hide behind its backdrop. */
export function AppToaster({ inModal = false }: { inModal?: boolean }) {
  const insets = useSafeAreaInsets();
  const modalOpen = useModalOpen();
  // While a Modal is up its own toaster shows the toasts; two at once would draw each toast twice.
  if (!inModal && modalOpen) return null;

  const icon = { size: 21, strokeWidth: 2.2, color: common.white };

  return (
    <Toaster
      // On iOS the root toaster floats above the app window; inside a Modal that overlay would be below it.
      fullWindowOverlay={!inModal}
      position="top-center"
      // White close X on every coloured card.
      theme="dark"
      duration={3200}
      // A custom offset replaces sonner's own safe-area spacing, so add the status bar height back.
      offset={insets.top + 8}
      gap={8}
      closeButton
      swipeToDismissDirection="up"
      icons={{
        success: <CircleCheck {...icon} />,
        error: <CircleX {...icon} />,
        warning: <TriangleAlert {...icon} />,
        info: <Info {...icon} />,
      }}
      toastOptions={{
        style: {
          backgroundColor: toastTone.info,
          borderWidth: 0,
          borderRadius: 0,
          paddingVertical: 14,
          paddingHorizontal: 14,
          shadowColor: common.shadow,
          shadowOpacity: 0.28,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 12 },
          elevation: 10,
        },
        success: { backgroundColor: toastTone.success },
        error: { backgroundColor: toastTone.error },
        warning: { backgroundColor: toastTone.warning },
        info: { backgroundColor: toastTone.info },
        toastContentStyle: { gap: 12 },
        titleStyle: { color: common.white, fontSize: 14.5, fontWeight: '700', letterSpacing: -0.15, lineHeight: 20 },
        descriptionStyle: { color: ON, fontSize: 13, lineHeight: 18, marginTop: 2 },
        // The X sits at the end of the row; a touch smaller than sonner's.
        closeButtonIconStyle: { transform: [{ scale: 0.8 }], opacity: 0.85 },
        // sonner renders the buttons row even with no buttons, and applies this style to it, so no margin here:
        // its own default adds the top margin only when a toast has an action.
        buttonsStyle: { gap: 8 },
        actionButtonStyle: { backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 0, borderRadius: 0, paddingHorizontal: 12, paddingVertical: 6 },
        actionButtonTextStyle: { color: common.white, fontSize: 13, fontWeight: '700' },
        cancelButtonTextStyle: { color: ON, fontSize: 13, fontWeight: '600' },
      }}
    />
  );
}
