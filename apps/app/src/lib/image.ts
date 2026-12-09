import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

/**
 * Picks or takes a photo and returns it as a data URL, the form the server's image uploader takes
 * (apps/server/src/utils/base64.ts). Null when cancelled or not allowed.
 */
export async function pickImage({ camera = false, square = false } = {}): Promise<string | null> {
  if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    Alert.alert('Camera access is off', 'Allow camera access in Settings to take a photo.');
    return null;
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6, base64: true, allowsEditing: square, aspect: square ? [1, 1] : undefined };
  const res = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  const asset = res.canceled ? null : res.assets[0];
  return asset?.base64 ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}` : null;
}
