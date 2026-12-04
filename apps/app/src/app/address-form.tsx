import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';
import { Briefcase, House, MapPin } from 'lucide-react-native';

import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Segmented } from '@/components/ui/segmented';
import { TextField } from '@/components/ui/text-field';
import { PHOTOS } from '@/data/photos';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

type Kind = 'home' | 'work' | 'other';
const KINDS = [
  { key: 'home' as const, label: 'Home', icon: House, image: PHOTOS.placeHome },
  { key: 'work' as const, label: 'Work', icon: Briefcase, image: PHOTOS.placeWork },
  { key: 'other' as const, label: 'Other', icon: MapPin, image: PHOTOS.placeOther },
];
const kindOf = (label = 'Home'): Kind => (label === 'Home' ? 'home' : label === 'Work' ? 'work' : 'other');

// ponytail: typed by hand; add map search and "use current location" (expo-location) when there's a maps key.
/** Add a new address, or edit one when opened with `id`. */
export default function AddressFormScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { addresses, saveAddress, setAddressId } = useAppStore();
  const editing = addresses.find((a) => a.id === id);

  const [kind, setKind] = useState<Kind>(kindOf(editing?.label));
  const [name, setName] = useState(editing && kindOf(editing.label) === 'other' ? editing.label : '');
  const [street, setStreet] = useState(editing?.street ?? '');
  const [detail, setDetail] = useState(editing?.detail ?? '');

  const option = KINDS.find((k) => k.key === kind) ?? KINDS[0];
  const label = kind === 'other' ? name.trim() : option.label;
  const ready = !!label && street.trim().length > 2 && detail.trim().length > 2;

  const save = () => {
    const saved = { id: editing?.id ?? `addr-${Date.now()}`, label, street: street.trim(), detail: detail.trim(), icon: option.icon, image: option.image };
    saveAddress(saved);
    setAddressId(saved.id);
    toast.success(editing ? 'Address updated' : 'Address added', { description: `${saved.label} is now your service address.` });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title={editing ? 'Edit address' : 'Add address'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text style={[styles.label, { color: theme.muted }]}>Save as</Text>
        <Segmented options={KINDS} value={kind} onChange={setKind} label="Address type" />
        {kind === 'other' ? <TextField label="Name" placeholder="e.g. Parents’ place" value={name} onChangeText={setName} autoCapitalize="words" maxLength={24} /> : null}
        <TextField label="House, building and street" placeholder="e.g. 12 Lotus Residency" value={street} onChangeText={setStreet} autoCapitalize="words" autoComplete="street-address" />
        <TextField
          label="Flat, floor, area and city"
          placeholder="e.g. Flat 4B · Indiranagar, Bengaluru"
          value={detail}
          onChangeText={setDetail}
          autoCapitalize="words"
          multiline
        />
        <View style={[styles.tip, { backgroundColor: theme.field }]}>
          <Text style={[styles.tipText, { color: theme.muted }]}>Add a landmark or how to reach the door. Your professional sees this before the visit.</Text>
        </View>
      </ScrollView>
      <BottomBar>
        <View style={styles.flex}>
          <Button label={editing ? 'Save changes' : 'Save address'} onPress={save} disabled={!ready} />
        </View>
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, gap: 16 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: -6 },
  tip: { borderRadius: 14, padding: 12 },
  tipText: { fontSize: 13, lineHeight: 18 },
});
