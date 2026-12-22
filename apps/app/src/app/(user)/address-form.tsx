import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { toast } from 'sonner-native';
import { Briefcase, House, MapPin } from 'lucide-react-native';

import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { PinDrop } from '@/components/user/pin-drop';
import { brand, common } from '@/constants/colors';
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

/** The streets drawn behind the pin in the location sheet. */
const ROADS = [
  { top: 30, left: -20, width: 260, transform: [{ rotate: '-12deg' }] },
  { bottom: 26, left: -30, width: 460, transform: [{ rotate: '5deg' }] },
  { top: 68, left: 10, width: 200, transform: [{ rotate: '68deg' }] },
  { top: 72, right: -24, width: 190, transform: [{ rotate: '-55deg' }] },
];

/** A pin in a white dot that hops, with a ring spreading from it. Still with reduced motion. */
function LivePin() {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!reduced) t.set(withRepeat(withTiming(1, { duration: 1300, easing: Easing.out(Easing.quad) }), -1));
  }, [reduced, t]);
  const ring = useAnimatedStyle(() => ({ opacity: t.get() === 0 ? 0 : 0.8 * (1 - t.get()), transform: [{ scale: 1 + 0.8 * t.get() }] }));
  const hop = useAnimatedStyle(() => ({ transform: [{ translateY: -3 * Math.sin(Math.PI * t.get()) }] }));
  return (
    <View style={styles.live} accessible={false}>
      <Animated.View style={[styles.liveRing, ring]} />
      <View style={styles.liveDot}>
        <Animated.View style={hop}>
          <MapPin size={14} color={brand.orange} strokeWidth={2.6} />
        </Animated.View>
      </View>
    </View>
  );
}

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
  // A new address starts by asking for the pin, in a sheet nobody can miss.
  const [pinning, setPinning] = useState(false);
  // Shown inside the sheet: a toast would sit behind it.
  const [pinError, setPinError] = useState('');
  const isNew = !editing;
  useEffect(() => {
    if (!isNew) return;
    // After the screen has slid in, so the two don't animate at once.
    const id = setTimeout(() => setPinning(true), 350);
    return () => clearTimeout(id);
  }, [isNew]);

  const label = kind === 'other' ? name.trim() : (KINDS.find((k) => k.key === kind)?.label ?? 'Home');
  const ready =
    !!label && fullName.trim().length > 1 && isValidPhone(phone) && line1.trim().length > 2 && !!city.trim() && !!state.trim() && /^\d{6}$/.test(postalCode) && !!coords;

  // Pins the address and fills in what the phone knows about the place; every field stays editable.
  const locate = async () => {
    setLocating(true);
    setPinError('');
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return setPinError('Location permission is off. Allow it in Settings, then try again.');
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
      setPinning(false);
    } catch {
      setPinError('Could not get your location. Turn on location and try again.');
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
      {coords ? (
        // Dark text: white is hard to read on the brand orange at this size.
        <Animated.View entering={FadeInDown.duration(320)} style={styles.pinned}>
          <LivePin />
          <Text numberOfLines={1} style={styles.pinnedText}>
            Location pinned
            {city || postalCode ? <Text style={styles.pinnedPlace}>{`  ${[city, postalCode].filter(Boolean).join(' ')}`}</Text> : null}
          </Text>
          <Text role="button" onPress={() => setPinning(true)} style={styles.change}>
            Change ›
          </Text>
        </Animated.View>
      ) : null}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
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
          <Button
            label={coords ? (editing ? 'Save changes' : 'Save address') : 'Pin your location'}
            onPress={coords ? save : () => setPinning(true)}
            disabled={!!coords && !ready}
            loading={create.isPending || update.isPending}
          />
        </View>
      </BottomBar>
      <BottomSheet open={pinning} onClose={() => setPinning(false)} title="Where should we come?">
        <View style={styles.sheet}>
          {/* A little street map with the pin on it. */}
          <View style={[styles.map, { backgroundColor: theme.iconSoft }]}>
            <View style={[styles.park, { backgroundColor: theme.goodSoft }]} />
            {ROADS.map((road, i) => (
              <View key={i} style={[styles.road, { backgroundColor: theme.surface }, road]} />
            ))}
            <PinDrop />
          </View>
          <Text style={[styles.sheetText, { color: theme.muted }]}>Our professional reaches the right door, and your city and PIN code fill in by themselves.</Text>
          {pinError ? (
            <Text role="alert" style={[styles.sheetError, { color: theme.danger, backgroundColor: theme.dangerSoft }]}>
              {pinError}
            </Text>
          ) : null}
          <View style={styles.sheetAction}>
            <Button label="Use my current location" onPress={locate} loading={locating} />
          </View>
          <Text role="button" onPress={() => setPinning(false)} style={[styles.later, { color: theme.muted }]}>
            Not now
          </Text>
        </View>
      </BottomSheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 12 },
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: -6 },
  pinned: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 7, backgroundColor: brand.orange },
  live: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  liveRing: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: common.white },
  liveDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: common.white, alignItems: 'center', justifyContent: 'center' },
  pinnedText: { flex: 1, color: common.ink, fontSize: 13.5, fontWeight: '800', letterSpacing: -0.2 },
  pinnedPlace: { fontSize: 12.5, fontWeight: '600', letterSpacing: 0 },
  change: { color: common.ink, fontSize: 13, fontWeight: '800', letterSpacing: 0.2 },
  sheet: { gap: 12 },
  map: { height: 150, borderRadius: 20, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  park: { position: 'absolute', width: 120, height: 90, borderRadius: 26, right: -14, top: -18 },
  road: { position: 'absolute', height: 12, borderRadius: 6 },
  sheetText: { fontSize: 14.5, lineHeight: 21, textAlign: 'center', paddingHorizontal: 12 },
  sheetError: { fontSize: 13, fontWeight: '600', textAlign: 'center', borderRadius: 12, padding: 10, overflow: 'hidden' },
  sheetAction: { marginTop: 6 },
  later: { alignSelf: 'center', fontSize: 14, fontWeight: '700', paddingVertical: 6, paddingHorizontal: 16 },
});
