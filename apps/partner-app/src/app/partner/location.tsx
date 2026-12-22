import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { toast } from 'sonner-native';
import { MapPin } from 'lucide-react-native';

import { AreaMap } from '@/components/shared/area-map';
import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { Chips } from '@/components/shared/ui/chips';
import { MapFormSkeleton } from '@/components/shared/screen-skeletons';
import { ScreenHeader, goBack } from '@/components/shared/ui/screen-header';
import { useTheme } from '@/lib/shared/use-theme';
import { currentPosition } from '@/lib/shared/location';
import { RADII, usePartnerLocation, useSaveLocation } from '@/lib/partner';

/** Base point and travel radius. Customers outside it never see this partner (server: ST_DWithin). */
export default function LocationScreen() {
  const theme = useTheme();
  const saved = usePartnerLocation();
  if (saved.isPending) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.bg }]}>
        <ScreenHeader title="Service area" />
        <MapFormSkeleton />
      </View>
    );
  }
  return <Form initial={saved.data ?? null} />;
}

function Form({ initial }: { initial: { latitude: string; longitude: string; serviceRadiusKm: number } | null }) {
  const theme = useTheme();
  const save = useSaveLocation();
  const [coords, setCoords] = useState(initial ? { latitude: initial.latitude, longitude: initial.longitude } : null);
  const [radius, setRadius] = useState(initial?.serviceRadiusKm ?? 10);
  const [locating, setLocating] = useState(false);
  const [dragging, setDragging] = useState(false);
  // Place name for the picked point, from the phone's geocoder; refetched whenever the pin moves.
  const place = useQuery({
    queryKey: ['reverse-geocode', coords?.latitude, coords?.longitude],
    enabled: !!coords,
    staleTime: Infinity,
    queryFn: async () => {
      const [a] = await Location.reverseGeocodeAsync({ latitude: Number(coords!.latitude), longitude: Number(coords!.longitude) });
      if (!a) return null;
      const parts = [a.name, a.street, a.district, a.city ?? a.subregion, a.region, a.postalCode].filter((p): p is string => !!p);
      return [...new Set(parts)].join(', ') || a.formattedAddress;
    },
  });

  const locate = async () => {
    setLocating(true);
    try {
      if (!(await Location.requestForegroundPermissionsAsync()).granted) return toast.error('Location access is off', { description: 'Allow it in Settings to set your base.' });
      const { coords: c } = await currentPosition();
      setCoords({ latitude: c.latitude.toFixed(6), longitude: c.longitude.toFixed(6) });
    } catch {
      toast.error('Could not get your location', { description: 'Turn on location and try again, or drag the map.' });
    } finally {
      setLocating(false);
    }
  };

  const submit = () =>
    coords &&
    save.mutate(
      { ...coords, serviceRadiusKm: radius },
      {
        onSuccess: () => {
          toast.success('Service area saved');
          goBack();
        },
      },
    );

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Service area" />
      <ScrollView contentContainerStyle={styles.content} scrollEnabled={!dragging}>
        {coords ? (
          <AreaMap
            latitude={Number(coords.latitude)}
            longitude={Number(coords.longitude)}
            radiusKm={radius}
            onMove={(p) => setCoords({ latitude: p.latitude.toFixed(6), longitude: p.longitude.toFixed(6) })}
            onDragging={setDragging}
          />
        ) : null}
        {coords ? (
          <View style={styles.placeRow}>
            <MapPin size={18} color={theme.good} strokeWidth={2.4} />
            <Text style={[styles.place, { color: place.data ? theme.fg : theme.muted }]}>
              {dragging ? 'Moving…' : place.isFetching ? 'Finding this place…' : (place.data ?? 'Place name not available here')}
            </Text>
          </View>
        ) : null}
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          {coords ? null : <Text style={[styles.value, { color: theme.fg }]}>Location not set yet</Text>}
          <Text style={[styles.note, { color: theme.muted }]}>Use your current location, then drag the map or tap it to fine-tune where you usually start from. Customers only see a rough area, never this exact point.</Text>
          <View style={styles.locate}>
            <Button label={coords ? 'Use my current location again' : 'Use my current location'} variant="outline" loading={locating} onPress={() => void locate()} />
          </View>
        </View>
        <Text style={[styles.label, { color: theme.muted }]}>How far you’ll travel</Text>
        <Chips options={RADII.map((k) => ({ key: k, label: `${k} km` }))} value={radius} onChange={setRadius} />
      </ScrollView>
      <BottomBar>
        <View style={styles.screen}>
          <Button label="Save" onPress={() => void submit()} disabled={!coords} loading={save.isPending} />
        </View>
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 14 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 4 },
  label: { fontSize: 12.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  value: { fontSize: 17, fontWeight: '700' },
  note: { fontSize: 13, lineHeight: 18 },
  placeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 2 },
  place: { flex: 1, fontSize: 15, fontWeight: '600', lineHeight: 21 },
  locate: { marginTop: 10 },
});
