import { useEffect, useLayoutEffect, useState } from 'react';
import { PanResponder, StyleSheet, Text, View, type GestureResponderEvent, type PanResponderGestureState } from 'react-native';
import { Image } from 'expo-image';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { G, Path, Polygon } from 'react-native-svg';
import { House } from 'lucide-react-native';

import { project, TILE, unproject } from '@/components/shared/area-map';
import { brand, common } from '@/constants/colors';
import { useTheme } from '@/lib/shared/use-theme';
import type { LatLng } from '@/lib/shared/route';

// ponytail: Esri's keyless tiles, fine for development and light use; production needs an ArcGIS key or native maps.
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services';
type TileUrl = (z: number, x: number, y: number) => string;
// Light: the street map (roads and names). Dark: the dark-gray canvas, base plus labels.
const LIGHT: TileUrl[] = [(z, x, y) => `${ESRI}/World_Street_Map/MapServer/tile/${z}/${y}/${x}`];
const DARK: TileUrl[] = ['World_Dark_Gray_Base', 'World_Dark_Gray_Reference'].map((l) => (z, x, y) => `${ESRI}/Canvas/${l}/MapServer/tile/${z}/${y}/${x}`);
const MIN_Z = 4;
const MAX_Z = { light: 18, dark: 16 };
/** Zoom while following the partner. */
export const FOLLOW_Z = 16;
/** Moves shorter than this (points) are a tap, not a drag. */
const SLOP = 5;

export type MapMode = 'follow' | 'overview' | 'free';
export type Me = LatLng & { heading: number | null; at: number };

type View_ = { center: LatLng; z: number };
type Live = {
  center: LatLng;
  z: number;
  cx: number;
  cy: number;
  shift: number;
  maxZ: number;
  mode: MapMode;
  onFree: () => void;
  setView: (v: View_) => void;
  setDrag: (d: { dx: number; dy: number; scale: number }) => void;
};

/** One finger drags the map; two fingers pinch to zoom (snapped to whole zoom levels on release). */
function makePan(live: { current: Live }) {
  let span0 = 0;
  let scale = 1;
  const span = (e: GestureResponderEvent) => {
    const t = e.nativeEvent.touches;
    return t.length >= 2 ? Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY) : 0;
  };
  const finish = (g: PanResponderGestureState) => {
    const l = live.current;
    if (span0) {
      l.setView({ center: l.center, z: Math.max(MIN_Z, Math.min(l.maxZ, Math.round(l.z + Math.log2(scale)))) });
      if (l.mode === 'overview') l.onFree();
    } else if (Math.abs(g.dx) > SLOP || Math.abs(g.dy) > SLOP) {
      l.setView({ center: unproject(l.cx - g.dx, l.cy - g.dy + l.shift, l.z), z: l.z });
      l.onFree();
    }
    span0 = 0;
    scale = 1;
    l.setDrag({ dx: 0, dy: 0, scale: 1 });
  };
  return PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (e, g) => {
      const s = span(e);
      if (s) {
        if (!span0) span0 = s;
        scale = Math.max(0.25, Math.min(4, s / span0));
        live.current.setDrag({ dx: 0, dy: 0, scale });
      } else if (!span0) {
        live.current.setDrag({ dx: g.dx, dy: g.dy, scale: 1 });
      }
    },
    onPanResponderRelease: (_, g) => finish(g),
    onPanResponderTerminate: (_, g) => finish(g),
  });
}

/** Centre and zoom that frame every point inside the visible box, with a margin. */
function fit(points: LatLng[], w: number, h: number, maxZ: number): View_ {
  const px = points.map((p) => project(p.latitude, p.longitude, 0));
  const xs = px.map((p) => p.x);
  const ys = px.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const span = Math.min((w * 0.78) / Math.max(x1 - x0, 1e-9), (h * 0.78) / Math.max(y1 - y0, 1e-9));
  return { center: unproject((x0 + x1) / 2, (y0 + y1) / 2, 0), z: Math.max(MIN_Z, Math.min(maxZ - 1, Math.floor(Math.log2(span)))) };
}

type Props = {
  path: LatLng[];
  me: Me | null;
  dest: LatLng;
  mode: MapMode;
  /** The user dragged (or zoomed out of the overview): the parent switches to 'free'. */
  onFree: () => void;
  /** Height of the floating UI above and below, so the route is framed in the part left visible. */
  insetTop: number;
  insetBottom: number;
};

/**
 * Full-screen navigation map: the route line, the partner's live dot (an arrow when moving) and the
 * customer's pin. 'follow' keeps the partner centred, 'overview' frames the whole trip, 'free' stays where dragged.
 */
export function RouteMap({ path, me, dest, mode, onFree, insetTop, insetBottom }: Props) {
  const theme = useTheme();
  const maxZ = theme.isDark ? MAX_Z.dark : MAX_Z.light;
  const layers = theme.isDark ? DARK : LIGHT;
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View_>({ center: dest, z: FOLLOW_Z });
  const [drag, setDrag] = useState({ dx: 0, dy: 0, scale: 1 });

  const { w, h } = size;
  // The visible box's middle sits this far below the screen's middle.
  const shift = (insetTop - insetBottom) / 2;
  let { center, z } = view;
  z = Math.min(z, maxZ);
  if (mode === 'follow' && me) center = me;
  else if (mode === 'overview' && w) ({ center, z } = fit([dest, ...path, ...(me ? [me] : [])], w, Math.max(1, h - insetTop - insetBottom), maxZ));

  const c = project(center.latitude, center.longitude, z);
  const cx = c.x;
  const cy = c.y - shift;
  const left = cx - w / 2 - drag.dx;
  const top = cy - h / 2 - drag.dy;
  const at = (p: LatLng) => {
    const q = project(p.latitude, p.longitude, z);
    return { x: q.x - left, y: q.y - top };
  };

  // The responder is made once, so it reads the latest values from here (a plain object, not a ref, for the React compiler).
  const [live] = useState<{ current: Live }>(() => ({ current: { center, z, cx, cy, shift, maxZ, mode, onFree, setView, setDrag } }));
  useLayoutEffect(() => {
    Object.assign(live.current, { center, z, cx, cy, shift, maxZ, mode, onFree });
  });
  const [pan] = useState(() => makePan(live));

  const n = 2 ** z;
  const tiles: { key: string; x: number; y: number; uri: string }[] = [];
  if (w) {
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + w) / TILE); tx++) {
      for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + h) / TILE); ty++) {
        if (ty < 0 || ty >= n) continue;
        layers.forEach((url, i) => tiles.push({ key: `${i}/${z}/${tx}/${ty}`, x: tx * TILE - left, y: ty * TILE - top, uri: url(z, ((tx % n) + n) % n, ty) }));
      }
    }
  }

  // Route drawn relative to its first point, so the SVG numbers stay small at high zoom.
  const pts = path.map((p) => project(p.latitude, p.longitude, z));
  const o = pts[0] ?? { x: 0, y: 0 };
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${(p.x - o.x).toFixed(1)} ${(p.y - o.y).toFixed(1)}`).join('');
  const pin = at(dest);
  const dot = me ? at(me) : null;

  return (
    <View
      {...pan.panHandlers}
      onLayout={(e) => setSize({ w: Math.round(e.nativeEvent.layout.width), h: Math.round(e.nativeEvent.layout.height) })}
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.isDark ? '#1a1d21' : '#EEF0EC' }]}
      aria-label="Map with the route to the customer"
    >
      <View style={[StyleSheet.absoluteFill, { transform: [{ scale: drag.scale }] }]}>
        {tiles.map((t) => (
          <Image key={t.key} source={{ uri: t.uri }} style={[styles.tile, { left: t.x, top: t.y }]} />
        ))}
        {d && w ? (
          <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
            <G transform={`translate(${o.x - left},${o.y - top})`}>
              <Path d={d} stroke={common.routeEdge} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <Path d={d} stroke={common.route} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </G>
          </Svg>
        ) : null}
        <View pointerEvents="none" style={[styles.pin, { left: pin.x - 19, top: pin.y - 46 }]}>
          <View style={[styles.pinHead, { backgroundColor: brand.smileTo }]}>
            <House size={18} color={common.white} strokeWidth={2.4} />
          </View>
          <View style={[styles.pinTail, { backgroundColor: brand.smileTo }]} />
        </View>
        {dot && me ? (
          <View pointerEvents="none" style={[styles.me, { left: dot.x - 24, top: dot.y - 24 }]}>
            <MeMarker heading={me.heading} />
          </View>
        ) : null}
      </View>
      <Text pointerEvents="none" style={[styles.credit, { bottom: insetBottom + 6, color: theme.isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)' }]}>
        Esri, HERE, OpenStreetMap
      </Text>
    </View>
  );
}

/** Blue dot with a soft pulse; an arrow pointing the way when the phone knows the heading. */
function MeMarker({ heading }: { heading: number | null }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1));
    return () => cancelAnimation(t);
  }, [t]);
  const halo = useAnimatedStyle(() => ({ opacity: 0.32 * (1 - t.get()), transform: [{ scale: 0.6 + 1.4 * t.get() }] }));

  return (
    <>
      <Animated.View style={[styles.halo, { backgroundColor: common.route }, halo]} />
      {heading === null ? (
        <View style={[styles.dot, { backgroundColor: common.route }]} />
      ) : (
        <Svg width={30} height={30} viewBox="0 0 30 30" style={{ transform: [{ rotate: `${heading}deg` }] }}>
          <Polygon points="15,2 26,27 15,21 4,27" fill={common.route} stroke={common.white} strokeWidth={2.5} strokeLinejoin="round" />
        </Svg>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  tile: { position: 'absolute', width: TILE, height: TILE },
  pin: { position: 'absolute', width: 38, alignItems: 'center' },
  pinHead: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 3,
    borderColor: common.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: common.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  // Behind the head, so the head's white ring stays whole.
  pinTail: { width: 10, height: 10, marginTop: -6, zIndex: -1, transform: [{ rotate: '45deg' }] },
  me: { position: 'absolute', width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 48, height: 48, borderRadius: 24 },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: common.white,
    shadowColor: common.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  credit: { position: 'absolute', right: 10, fontSize: 9.5 },
});
