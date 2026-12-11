import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import {
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  ChevronLeft,
  CircleCheck,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  LocateFixed,
  MapPinOff,
  Merge,
  Phone,
  Route as RouteIcon,
  RotateCw,
  Split,
  Undo2,
} from 'lucide-react-native';

import { RouteMap, type MapMode, type Me } from '@/components/shared/route-map';
import { Button } from '@/components/shared/ui/button';
import { goBack } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { common } from '@/constants/colors';
import { usePartnerJob } from '@/lib/partner';
import { timeLabel } from '@/lib/shared/format';
import { currentPosition } from '@/lib/shared/location';
import { distanceM, fetchRoute, formatDistance, formatDuration, instruction, progress, type LatLng, type RouteStep } from '@/lib/shared/route';
import { useTheme } from '@/lib/shared/use-theme';

/** Off the route by more than this (metres) means a wrong turn: fetch a new route. */
const OFF_ROUTE_M = 60;
/** At most one new route this often, to stay inside the routing server's limits. */
const REROUTE_MS = 10_000;
/** Closer than this to the customer counts as arrived. */
const ARRIVED_M = 40;

const toMe = (p: Location.LocationObject): Me => ({
  latitude: p.coords.latitude,
  longitude: p.coords.longitude,
  // The heading is only meaningful while moving.
  heading: p.coords.heading !== null && p.coords.heading >= 0 && (p.coords.speed ?? 0) > 0.7 ? p.coords.heading : null,
  at: p.timestamp,
});

/**
 * In-app turn-by-turn directions to the customer, no other maps app needed. Opens on an overview of the
 * route with the time and distance; Start follows the partner with the next turn on top, reroutes after a
 * wrong turn and says when they have arrived.
 */
export default function DirectionsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = usePartnerJob(id);
  const j = job.data;

  const [attempt, setAttempt] = useState(0);
  // 'blocked': the system will not ask again, only Settings can allow it.
  const [perm, setPerm] = useState<'asking' | 'denied' | 'blocked' | 'granted'>('asking');
  const [me, setMe] = useState<Me | null>(null);
  // Where the current route starts; moves on after a wrong turn.
  const [origin, setOrigin] = useState<Me | null>(null);
  const [mode, setMode] = useState<MapMode>('overview');
  const [started, setStarted] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [sheetH, setSheetH] = useState(0);
  const [bannerH, setBannerH] = useState(0);

  // Live position while this screen is open.
  useEffect(() => {
    let alive = true;
    let sub: Location.LocationSubscription | undefined;
    void (async () => {
      const res = await Location.requestForegroundPermissionsAsync();
      if (!alive) return;
      if (!res.granted) return setPerm(res.canAskAgain ? 'denied' : 'blocked');
      setPerm('granted');
      try {
        const first = await currentPosition();
        if (alive) setMe(toMe(first));
      } catch {
        // No fix yet; the watcher below delivers one as soon as it can.
      }
      const s = await Location.watchPositionAsync({ accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5, timeInterval: 2000 }, (p) => setMe(toMe(p)));
      if (alive) sub = s;
      else s.remove();
    })();
    return () => {
      alive = false;
      sub?.remove();
    };
  }, [attempt]);

  // Back from Settings: check again (no prompt, since the system will not ask again anyway).
  useEffect(() => {
    if (perm !== 'blocked') return;
    const s = AppState.addEventListener('change', (state) => state === 'active' && setAttempt((n) => n + 1));
    return () => s.remove();
  }, [perm]);

  // The customer's pin: the saved address point, else the phone's geocoder on the address text.
  const a = j?.address;
  const addressText = a ? [a.addressLine1, a.addressLine2, a.landmark, a.city, a.postalCode].filter(Boolean).join(', ') : '';
  const saved = a ? { latitude: Number(a.latitude), longitude: Number(a.longitude) } : null;
  const hasSaved = !!saved && Number.isFinite(saved.latitude) && Number.isFinite(saved.longitude) && (saved.latitude !== 0 || saved.longitude !== 0);
  const geocoded = useQuery({
    queryKey: ['geocode', addressText],
    enabled: !!a && !hasSaved && !!addressText,
    staleTime: Infinity,
    queryFn: async () => {
      const [g] = await Location.geocodeAsync(addressText);
      return g ? { latitude: g.latitude, longitude: g.longitude } : null;
    },
  });
  const dest: LatLng | null = hasSaved ? saved : (geocoded.data ?? null);

  const route = useQuery({
    queryKey: ['route', origin?.latitude.toFixed(5), origin?.longitude.toFixed(5), dest?.latitude.toFixed(5), dest?.longitude.toFixed(5)],
    enabled: !!origin && !!dest,
    queryFn: ({ signal }) => fetchRoute(origin!, dest!, signal),
    staleTime: Infinity,
    retry: 1,
    // Keeps the old line on screen while a new route loads.
    placeholderData: keepPreviousData,
  });
  const r = route.data;
  const prog = r && me ? progress(r, me) : null;

  // First fix starts the route; a wrong turn starts a new one from here (rate-limited).
  if (me && (!origin || (prog && prog.offBy > OFF_ROUTE_M && me.at - origin.at > REROUTE_MS))) setOrigin(me);

  const arrived = !!me && !!dest && distanceM(me, dest) < ARRIVED_M;
  const navigating = started && !arrived && !!prog;
  const phone = a?.phone ?? j?.customer.phone ?? null;
  const call = () => phone && void Linking.openURL(`tel:${phone}`);
  const start = () => {
    setStarted(true);
    setShowSteps(false);
    setMode('follow');
  };
  const stop = () => {
    setStarted(false);
    setMode('overview');
  };
  const recenter = () => setMode(started ? 'follow' : 'overview');

  const surface = { backgroundColor: theme.surface };
  const name = a?.fullName ?? j?.customer.name ?? 'Customer';

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      {dest ? (
        <RouteMap
          path={r?.path ?? []}
          me={me}
          dest={dest}
          mode={mode}
          onFree={() => setMode('free')}
          insetTop={insets.top + (navigating ? bannerH + 12 : 64)}
          insetBottom={sheetH}
        />
      ) : null}

      {/* Top: the next turn while navigating, else a back button. */}
      {navigating && prog?.next ? (
        <Animated.View
          entering={FadeInUp.duration(280)}
          exiting={FadeOut.duration(160)}
          onLayout={(e) => setBannerH(e.nativeEvent.layout.height)}
          style={[styles.banner, { top: insets.top + 8, backgroundColor: common.routeEdge }]}
        >
          <View style={styles.bannerMain}>
            <TurnIcon step={prog.next} size={34} color={common.white} />
            <View style={styles.flex}>
              <Animated.Text key={`${prog.next.at}-${Math.round(prog.nextIn / 10)}`} entering={FadeIn.duration(160)} style={styles.bannerDistance}>
                {formatDistance(prog.nextIn)}
              </Animated.Text>
              <Text numberOfLines={2} style={styles.bannerText}>
                {instruction(prog.next)}
              </Text>
            </View>
          </View>
          {prog.then ? (
            <View style={styles.then}>
              <Text style={styles.thenLabel}>Then</Text>
              <TurnIcon step={prog.then} size={16} color={common.white} />
              <Text numberOfLines={1} style={[styles.thenLabel, styles.flex]}>
                {instruction(prog.then)}
              </Text>
            </View>
          ) : null}
        </Animated.View>
      ) : (
        <Tap label="Back" onPress={goBack} to={0.9} style={[styles.back, { top: insets.top + 8 }]}>
          <View style={[styles.round, surface]}>
            <ChevronLeft size={22} color={theme.fg} strokeWidth={2.4} />
          </View>
        </Tap>
      )}

      {/* Bottom sheet: trip summary, customer and actions. */}
      <Animated.View
        layout={LinearTransition.duration(220)}
        onLayout={(e) => setSheetH(e.nativeEvent.layout.height)}
        style={[styles.sheet, surface, { paddingBottom: insets.bottom + 14 }]}
      >
        {mode === 'free' && dest ? (
          <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} style={styles.recenterSlot}>
            <Tap label={started ? 'Follow my location' : 'Show the whole route'} onPress={recenter} to={0.9}>
              <View style={[styles.round, surface]}>
                <LocateFixed size={21} color={common.route} strokeWidth={2.3} />
              </View>
            </Tap>
          </Animated.View>
        ) : null}
        <View style={[styles.grabber, { backgroundColor: theme.line }]} />

        {perm === 'denied' || perm === 'blocked' ? (
          <Notice icon={MapPinOff} title="Location is off" body="Allow location so we can guide you to the customer.">
            <Button
              label={perm === 'blocked' ? 'Open settings' : 'Allow location'}
              onPress={() => {
                if (perm === 'blocked') return void Linking.openSettings();
                setPerm('asking');
                setAttempt(attempt + 1);
              }}
            />
          </Notice>
        ) : !dest ? (
          geocoded.isFetching || job.isPending ? (
            <Loading text="Finding the customer on the map…" />
          ) : (
            <Notice icon={MapPinOff} title="Address not on the map" body="This address has no map location. Call the customer for directions." >
              {phone ? <Button label="Call customer" onPress={call} /> : null}
            </Notice>
          )
        ) : arrived ? (
          <Animated.View entering={FadeInDown.duration(260)} style={styles.arrived}>
            <CircleCheck size={44} color={theme.good} fill={theme.goodSoft} strokeWidth={2} />
            <Text style={[styles.arrivedTitle, { color: theme.fg }]}>You have arrived</Text>
            <Text numberOfLines={2} style={[styles.muted, styles.center, { color: theme.muted }]}>
              {name} · {addressText}
            </Text>
            <View style={styles.actions}>
              {phone ? (
                <View style={styles.flex}>
                  <Button label="Call" variant="outline" onPress={call} />
                </View>
              ) : null}
              <View style={styles.flex}>
                <Button label="Back to job" onPress={goBack} />
              </View>
            </View>
          </Animated.View>
        ) : !r ? (
          route.isError ? (
            <Notice icon={RouteIcon} title="Could not load the route" body="Check your internet connection and try again.">
              <Button label="Try again" onPress={() => void route.refetch()} />
            </Notice>
          ) : (
            <Loading text={me ? 'Finding the best route…' : 'Finding your location…'} />
          )
        ) : (
          <View style={styles.body}>
            <View style={styles.summary}>
              <View style={styles.flex}>
                <Text style={[styles.eta, { color: theme.good }]}>{formatDuration(prog?.eta ?? r.duration)}</Text>
                <Text style={[styles.muted, { color: theme.muted }]}>
                  {formatDistance(prog?.remaining ?? r.distance)}
                  {me ? ` · Arrive ${timeLabel(new Date(me.at + (prog?.eta ?? r.duration) * 1000))}` : ''}
                </Text>
              </View>
              {route.isFetching ? (
                <Animated.View entering={FadeIn} exiting={FadeOut} style={[styles.rerouting, { backgroundColor: theme.field }]}>
                  <ActivityIndicator size="small" color={theme.muted} />
                  <Text style={[styles.reroutingText, { color: theme.muted }]}>Rerouting</Text>
                </Animated.View>
              ) : null}
            </View>

            <View style={[styles.customer, { borderColor: theme.line }]}>
              <View style={styles.flex}>
                <Text numberOfLines={1} style={[styles.name, { color: theme.fg }]}>
                  {name}
                </Text>
                <Text numberOfLines={1} style={[styles.muted, { color: theme.muted }]}>
                  {addressText}
                </Text>
              </View>
              {phone ? (
                <Tap label={`Call ${name}`} onPress={call} to={0.9}>
                  <View style={[styles.round, { backgroundColor: theme.iconSoft }]}>
                    <Phone size={18} color={theme.icon} strokeWidth={2.2} />
                  </View>
                </Tap>
              ) : null}
            </View>

            {showSteps ? (
              <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOut.duration(120)}>
                <ScrollView style={styles.steps} showsVerticalScrollIndicator={false}>
                  {r.steps
                    .filter((s) => s.type !== 'depart')
                    .map((s, i) => (
                      <View key={`${s.at}-${i}`} style={[styles.step, i > 0 && { borderTopColor: theme.line, borderTopWidth: StyleSheet.hairlineWidth }]}>
                        <View style={[styles.stepIcon, { backgroundColor: theme.iconSoft }]}>
                          <TurnIcon step={s} size={18} color={theme.icon} />
                        </View>
                        <Text style={[styles.stepText, { color: theme.fg }]}>{instruction(s)}</Text>
                        {s.type !== 'arrive' ? <Text style={[styles.muted, { color: theme.muted }]}>{formatDistance(s.distance)}</Text> : null}
                      </View>
                    ))}
                </ScrollView>
              </Animated.View>
            ) : null}

            <View style={styles.actions}>
              <View style={styles.flex}>
                <Button label={showSteps ? 'Hide steps' : 'Steps'} variant="outline" onPress={() => setShowSteps(!showSteps)} />
              </View>
              <View style={styles.flex}>{started ? <Button label="Exit" variant="outline" danger onPress={stop} /> : <Button label="Start" onPress={start} />}</View>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

/** Arrow for a turn, from the step's maneuver. */
function TurnIcon({ step, size, color }: { step: RouteStep; size: number; color: string }) {
  const m = step.modifier ?? '';
  const Icon =
    step.type === 'arrive'
      ? Flag
      : step.type.includes('roundabout') || step.type.includes('rotary')
        ? RotateCw
        : m === 'uturn'
          ? Undo2
          : m.startsWith('slight')
            ? m.includes('left')
              ? ArrowUpLeft
              : ArrowUpRight
            : m.includes('left')
              ? CornerUpLeft
              : m.includes('right')
                ? CornerUpRight
                : step.type === 'fork'
                  ? Split
                  : step.type === 'merge'
                    ? Merge
                    : ArrowUp;
  return <Icon size={size} color={color} strokeWidth={2.5} />;
}

function Loading({ text }: { text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={common.route} />
      <Text style={[styles.muted, { color: theme.muted }]}>{text}</Text>
    </View>
  );
}

function Notice({ icon: Icon, title, body, children }: { icon: typeof MapPinOff; title: string; body: string; children?: React.ReactNode }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeInDown.duration(240)} style={styles.notice}>
      <View style={[styles.noticeIcon, { backgroundColor: theme.iconSoft }]}>
        <Icon size={24} color={theme.icon} strokeWidth={2.1} />
      </View>
      <Text style={[styles.arrivedTitle, { color: theme.fg }]}>{title}</Text>
      <Text style={[styles.muted, styles.center, { color: theme.muted }]}>{body}</Text>
      {children ? <View style={styles.noticeAction}>{children}</View> : null}
    </Animated.View>
  );
}

const shadow = { shadowColor: common.shadow, shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 8 };

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  back: { position: 'absolute', left: 16 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', ...shadow },
  banner: { position: 'absolute', left: 12, right: 12, borderRadius: 20, overflow: 'hidden', ...shadow },
  bannerMain: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  bannerDistance: { color: common.white, fontSize: 24, fontWeight: '800', letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  bannerText: { color: 'rgba(255,255,255,0.92)', fontSize: 15.5, fontWeight: '600', marginTop: 1 },
  then: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 9, backgroundColor: 'rgba(0,0,0,0.18)' },
  thenLabel: { color: 'rgba(255,255,255,0.88)', fontSize: 13, fontWeight: '600' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 18, paddingTop: 10, ...shadow },
  recenterSlot: { position: 'absolute', right: 16, top: -60 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginBottom: 12 },
  body: { gap: 14 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  eta: { fontSize: 28, fontWeight: '800', letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
  muted: { fontSize: 13.5, marginTop: 2 },
  rerouting: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 30, paddingHorizontal: 10, borderRadius: 15 },
  reroutingText: { fontSize: 12.5, fontWeight: '600' },
  customer: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth },
  name: { fontSize: 15.5, fontWeight: '700' },
  steps: { maxHeight: 240 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  stepIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  stepText: { flex: 1, fontSize: 14, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10 },
  loading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 22 },
  arrived: { alignItems: 'center', gap: 6, paddingTop: 4 },
  arrivedTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4, marginTop: 6 },
  notice: { alignItems: 'center', gap: 4, paddingTop: 4 },
  noticeIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  noticeAction: { alignSelf: 'stretch', marginTop: 12 },
});
