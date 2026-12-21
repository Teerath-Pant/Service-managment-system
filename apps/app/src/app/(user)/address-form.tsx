import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { toast } from 'sonner-native';
import { Briefcase, Check, House, LocateFixed, MapPin } from 'lucide-react-native';

import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { ScreenHeader, goBack } from '@/components/shared/ui/screen-header';
import { Segmented } from '@/components/shared/ui/segmented';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { useQuery } from '@tanstack/react-query';

import { kindOf, useCreateAddress, useUpdateAddress, type ServerAddress } from '@/lib/user/addresses';
import { currentPosition } from '@/lib/shared/location';
import { rpc } from '@/lib/shared/rpc';
import { cleanPhone, isValidPhone } from '@/components/shared/auth/validation';
import { useAppStore } from '@/lib/shared/app-store';
import { FormSkeleton } from '@/components/shared/screen-skeletons';

const KINDS = [
  { key: 'home' as const, label: 'Home', icon: House },
  { key: 'work' as const, label: 'Work', icon: Briefcase },
  { key: 'other' as const, label: 'Other', icon: MapPin },
];
type Kind = (typeof KINDS)[number]['key'];

type Coords = { latitude: string; longitude: string };

/** Add a new address, or edit one when opened with `id`. The pin is required: partners are matched by distance. */
export default function AddressFormScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  // The saved list already holds the whole record, so editing opens at once. Only a link to an
  // address that isn't in it asks the server, behind a skeleton.
  const { addresses } = useAppStore();
  const saved = addresses.find((a) => a.id === id)?.raw;
  const existing = useQuery({ ...rpc.addresses.get.queryOptions({ input: { id: id ?? '' } }), enabled: !!id && !saved });
  const editing = saved ?? existing.data;
  if (id && !editing) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Edit address" />
        {existing.isError ? null : <FormSkeleton fields={5} />}
      </View>
    );
  }
  return <AddressForm editing={editing} />;
}

function AddressForm({ editing }: { editing?: ServerAddress }) {
  const theme = useTheme();
  const { addresses, setAddressId, user } = useAppStore();
  const create = useCreateAddress();
  const update = useUpdateAddress();

  const [kind, setKind] = useState<Kind>(editing ? kindOf(editing.label) : 'home');
  const [name, setName] = useState(editing && kindOf(editing.label) === 'other' ? (editing.label ?? '') : '');
  const [fullName, setFullName] = useState(editing?.fullName ?? user?.name ?? '');
  const [phone, setPhone] = useState(cleanPhone(editing?.phone ?? user?.phone ?? ''));
  const [line1, setLine1] = useState(editing?.addressLine1 ?? '');
  const [line2, setLine2] = useState(editing?.addressLine2 ?? '');
  const [landmark, setLandmark] = useState(editing?.landmark ?? '');
  const [city, setCity] = useState(editing?.city ?? '');
  const [state, setState] = useState(editing?.state ?? '');
  const [postalCode, setPostalCode] = useState(editing?.postalCode ?? '');
  const [country, setCountry] = useState(editing?.country ?? 'India');
  const [coords, setCoords] = useState<Coords | null>(editing ? { latitude: editing.latitude, longitude: editing.longitude } : null);
  const [locating, setLocating] = useState(false);

  const label = kind === 'other' ? name.trim() : (KINDS.find((k) => k.key === kind)?.label ?? 'Home');
  const ready =
    !!label && fullName.trim().length > 1 && isValidPhone(phone) && line1.trim().length > 2 && !!city.trim() && !!state.trim() && /^\d{6}$/.test(postalCode) && !!coords;

  // Pins the address and fills in what the phone knows about the place; every field stays editable.
  const locate = async () => {
    setLocating(true);
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return toast.error('Location permission needed', { description: 'Allow it in Settings to pin your address.' });
      const { coords: c } = await currentPosition();
      setCoords({ latitude: c.latitude.toFixed(6), longitude: c.longitude.toFixed(6) });
      // The pin is what matters; a failed place lookup just leaves the fields to type in.
      const [place] = await Location.reverseGeocodeAsync(c).catch(() => []);
      if (place) {
        if (!line1) setLine1([place.name, place.street].filter(Boolean).join(', '));
        if (!line2 && place.district) setLine2(place.district);
        setCity(place.city ?? place.subregion ?? city);
        setState(place.region ?? state);
        setPostalCode(place.postalCode ?? postalCode);
        setCountry(place.country ?? country);
      }
    } catch {
      toast.error('Could not get your location', { description: 'Turn on location and try again.' });
    } finally {
      setLocating(false);
    }
  };

  const save = () => {
    if (!coords) return;
    const fields = {
      label,
      fullName: fullName.trim(),
      phone,
      addressLine1: line1.trim(),
      addressLine2: line2.trim() || null,
      landmark: landmark.trim() || null,
      city: city.trim(),
      state: state.trim(),
      country: country.trim() || 'India',
      postalCode,
      ...coords,
    };
    const done = (savedId: string) => {
      setAddressId(savedId);
      toast.success(editing ? 'Address updated' : 'Address added', { description: `${label} is now your service address.` });
      goBack();
    };
    if (editing) update.mutate({ id: editing.id, ...fields }, { onSuccess: (a) => done(a.id) });
    // The first address becomes the default one.
    else create.mutate({ ...fields, isDefault: addresses.length === 0 }, { onSuccess: (a) => done(a.id) });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title={editing ? 'Edit address' : 'Add address'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Pressable
          role="button"
          aria-label={coords ? 'Location pinned. Update location' : 'Use my current location'}
          onPress={locate}
          disabled={locating}
          style={({ pressed }) => [styles.locate, { backgroundColor: coords ? theme.accentSoft : theme.field, opacity: pressed ? 0.7 : 1 }]}
        >
          <View style={[styles.locateIcon, { backgroundColor: coords ? theme.good : theme.surface }]}>
            {locating ? <ActivityIndicator color={theme.muted} /> : coords ? <Check size={18} color={theme.onPrimary} strokeWidth={3} /> : <LocateFixed size={18} color={theme.fg} />}
          </View>
          <View style={styles.flex}>
            <Text style={[styles.locateTitle, { color: theme.fg }]}>{coords ? 'Location pinned' : 'Use my current location'}</Text>
            <Text style={[styles.locateNote, { color: theme.muted }]}>
              {coords ? 'Tap to pin again if you moved' : 'Needed so nearby professionals can find you'}
            </Text>
          </View>
        </Pressable>

        <Text style={[styles.label, { color: theme.muted }]}>Save as</Text>
        <Segmented options={KINDS} value={kind} onChange={setKind} label="Address type" />
        {kind === 'other' ? <TextField label="Name" placeholder="e.g. Parents’ place" value={name} onChangeText={setName} autoCapitalize="words" maxLength={24} /> : null}

        <TextField label="Contact name" placeholder="Who will be at home" value={fullName} onChangeText={setFullName} autoCapitalize="words" autoComplete="name" />
        <TextField
          label="Contact number"
          prefix="+91"
          placeholder="98765 43210"
          value={phone}
          onChangeText={(v) => setPhone(cleanPhone(v))}
          keyboardType="phone-pad"
          error={phone.length === 10 && !isValidPhone(phone) ? 'Enter a valid 10-digit mobile number' : undefined}
        />
        <TextField label="House, building and street" placeholder="e.g. 12 Lotus Residency, MG Road" value={line1} onChangeText={setLine1} autoCapitalize="words" autoComplete="street-address" />
        <TextField label="Flat, floor and area (optional)" placeholder="e.g. Flat 4B, Indiranagar" value={line2} onChangeText={setLine2} autoCapitalize="words" />
        <TextField label="Landmark (optional)" placeholder="e.g. Near City Mall" value={landmark} onChangeText={setLandmark} autoCapitalize="words" />
        <View style={styles.row}>
          <View style={styles.flex}>
            <TextField label="City" value={city} onChangeText={setCity} autoCapitalize="words" />
          </View>
          <View style={styles.flex}>
            <TextField label="PIN code" value={postalCode} onChangeText={(v) => setPostalCode(v.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" />
          </View>
        </View>
        <TextField label="State" value={state} onChangeText={setState} autoCapitalize="words" />
      </ScrollView>
      <BottomBar>
        <View style={styles.flex}>
          <Button label={coords ? (editing ? 'Save changes' : 'Save address') : 'Pin your location first'} onPress={save} disabled={!ready} loading={create.isPending || update.isPending} />
        </View>
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 12 },
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: -6 },
  locate: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18 },
  locateIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  locateTitle: { fontSize: 15, fontWeight: '700' },
  locateNote: { fontSize: 12.5, marginTop: 2 },
});
