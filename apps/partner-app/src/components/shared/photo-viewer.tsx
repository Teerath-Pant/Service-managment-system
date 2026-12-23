import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';

import { AppToaster } from '@/components/shared/app-toaster';
import { useRegisterModal } from '@/lib/shared/modal-open';
import { common } from '@/constants/colors';

/** Full-screen photo on black; tap anywhere, the X or the back gesture closes it. */
export function PhotoViewer({ uri, onClose }: { uri: string | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  useRegisterModal(!!uri);
  return (
    <Modal visible={!!uri} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable aria-label="Close photo" onPress={onClose} style={[styles.viewer, { backgroundColor: common.shadow }]}>
        {uri ? <Image source={{ uri }} alt="Photo" contentFit="contain" style={styles.full} /> : null}
        <View style={[styles.close, { top: insets.top + 12 }]}>
          <X size={22} color={common.white} strokeWidth={2.4} />
        </View>
      </Pressable>
      <AppToaster inModal />
    </Modal>
  );
}

const styles = StyleSheet.create({
  viewer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  full: { width: '100%', height: '80%' },
  close: { position: 'absolute', right: 16, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.16)' },
});
