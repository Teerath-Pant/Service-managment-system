import { Alert } from 'react-native';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

/** Longest side after shrinking. Phone photos are 3000-8000px; 1280 is plenty for a job photo or avatar. */
const MAX_SIDE = 1280;

/**
 * Picks or takes a photo and returns it as a data URL, the form the server's image uploader takes
 * (apps/server/src/utils/base64.ts). Null when cancelled or not allowed.
 */
export async function pickImage({ camera = false, square = false } = {}): Promise<string | null> {
  if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    Alert.alert('Camera access is off', 'Allow camera access in Settings to take a photo.');
    return null;
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, allowsEditing: square, aspect: square ? [1, 1] : undefined };
  const res = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  const asset = res.canceled ? null : res.assets[0];
  if (!asset) return null;
  // Shrink and re-compress on the phone first: a 4MB photo becomes ~200KB, so the upload is ~15x smaller.
  const ctx = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width, asset.height) > MAX_SIDE) ctx.resize(asset.width >= asset.height ? { width: MAX_SIDE } : { height: MAX_SIDE });
  const out = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  return out.base64 ? `data:image/jpeg;base64,${out.base64}` : null;
}
