import { useLayoutEffect, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeIn } from 'react-native-reanimated';

export const TILE = 256;
// ponytail: Esri's keyless dark-gray tiles (base + labels), fine for dev and light use; needs an ArcGIS key or native maps in production.
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas';
const LAYERS = ['World_Dark_Gray_Base', 'World_Dark_Gray_Reference'];
const tileUrl = (layer: string, z: number, x: number, y: number) => `${ESRI}/${layer}/MapServer/tile/${z}/${y}/${x}`;
/** Moves shorter than this (points) count as a tap. */
const TAP_SLOP = 6;

/** Metres one screen point covers at this zoom and latitude (Web Mercator). */
const metresPerPx = (lat: number, z: number) => (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** z;

/** World pixel of a point at zoom z, and back. */
export function project(lat: number, lng: number, z: number) {
  const size = TILE * 2 ** z;
  const s = Math.sin((lat * Math.PI) / 180);
  return { x: ((lng + 180) / 360) * size, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * size };
}
export function unproject(x: number, y: number, z: number) {
  const size = TILE * 2 ** z;
  const lng = (x / size) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / size))) * 180) / Math.PI;
  return { latitude: lat, longitude: ((((lng + 180) % 360) + 360) % 360) - 180 };
}

type Live = {
  c: { x: number; y: number };
  z: number;
  width: number;
  height: number;
  onMove?: Props['onMove'];
  onDragging?: Props['onDragging'];
  tapX: number;
  tapY: number;
  setDrag: (d: { dx: number; dy: number }) => void;
};

/** Drag moves the map under the fixed centre pin; a tap makes the tapped point the centre. */
function makePan(live: { current: Live }) {
  const finish = (dx: number, dy: number) => {
    const l = live.current;
    const tap = Math.abs(dx) < TAP_SLOP && Math.abs(dy) < TAP_SLOP;
    const x = tap ? l.c.x + (l.tapX - l.width / 2) : l.c.x - dx;
    const y = tap ? l.c.y + (l.tapY - l.height / 2) : l.c.y - dy;
    l.onMove?.(unproject(x, y, l.z));
    l.setDrag({ dx: 0, dy: 0 });
    l.onDragging?.(false);
  };
  return PanResponder.create({
    onStartShouldSetPanResponder: () => !!live.current.onMove,
    onMoveShouldSetPanResponder: () => !!live.current.onMove,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      live.current.tapX = e.nativeEvent.locationX;
      live.current.tapY = e.nativeEvent.locationY;
      live.current.onDragging?.(true);
    },
    onPanResponderMove: (_, g) => live.current.setDrag({ dx: g.dx, dy: g.dy }),
    onPanResponderRelease: (_, g) => finish(g.dx, g.dy),
    onPanResponderTerminate: (_, g) => finish(g.dx, g.dy),
  });
}

type Props = {
  latitude: number;
  longitude: number;
  radiusKm: number;
  height?: number;
  /** Makes the map draggable: the pin stays in the middle and the point under it is reported on release. Tap jumps to the tapped point. */
  onMove?: (p: { latitude: number; longitude: number }) => void;
  /** True while a finger is on the map, so a parent ScrollView can stop scrolling. */
  onDragging?: (dragging: boolean) => void;
};

/** Dark map centred on a point, with the travel radius drawn as a circle. */
export function AreaMap({ latitude, longitude, radiusKm, height = 260, onMove, onDragging }: Props) {
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState({ dx: 0, dy: 0 });
  const metres = radiusKm * 1000;
  // Largest zoom where the circle still fits with some map around it.
  const target = Math.min(width, height) * 0.38;
  const z = width ? Math.max(3, Math.min(17, Math.floor(Math.log2((156543.03392 * Math.cos((latitude * Math.PI) / 180) * target) / metres)))) : 0;
  const r = width ? metres / metresPerPx(latitude, z) : 0;
  const c = project(latitude, longitude, z);

  // The responder is made once, so it reads the latest values from here.
  // A plain object (not a ref) so the React compiler lets the responder hold it.
  const [live] = useState<{ current: Live }>(() => ({ current: { c, z, width, height, onMove, onDragging, tapX: 0, tapY: 0, setDrag } }));
  useLayoutEffect(() => {
    Object.assign(live.current, { c, z, width, height, onMove, onDragging });
  });
  const [pan] = useState(() => makePan(live));

  const left = c.x - width / 2 - drag.dx;
  const top = c.y - height / 2 - drag.dy;
  const n = 2 ** z;
  const tiles: { key: string; x: number; y: number; uri: string }[] = [];
  if (width) {
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + width) / TILE); tx++) {
      for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + height) / TILE); ty++) {
        if (ty < 0 || ty >= n) continue;
        for (const layer of LAYERS) {
          tiles.push({ key: `${layer}/${z}/${tx}/${ty}`, x: tx * TILE - left, y: ty * TILE - top, uri: tileUrl(layer, z, ((tx % n) + n) % n, ty) });
        }
      }
    }
  }

  return (
    <View
      {...pan.panHandlers}
      onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
      style={[styles.map, { height }]}
      aria-label={`Map of your service area, ${radiusKm} km around your base${onMove ? '. Drag the map or tap to move your base.' : ''}`}
    >
      {tiles.map((t) => (
        <Image key={t.key} source={{ uri: t.uri }} style={[styles.tile, { left: t.x, top: t.y }]} />
      ))}
      {width ? (
        <Animated.View
          key={`${radiusKm}`}
          entering={FadeIn.duration(250)}
          pointerEvents="none"
          style={[styles.circle, { width: r * 2, height: r * 2, borderRadius: r, left: width / 2 - r, top: height / 2 - r }]}
        />
      ) : null}
      <View pointerEvents="none" style={[styles.pinRing, { left: width / 2 - 13, top: height / 2 - 13 }]}>
        <View style={styles.pin} />
      </View>
      <View pointerEvents="none" style={styles.chip}>
        <Text style={styles.chipStrong}>{radiusKm} km</Text>
      </View>
      {onMove ? (
        <Text pointerEvents="none" style={styles.hint}>
          Drag or tap to move
        </Text>
      ) : null}
      <Text pointerEvents="none" style={styles.credit}>
        Esri, HERE, OpenStreetMap
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { borderRadius: 22, overflow: 'hidden', backgroundColor: '#1a1d21' },
  tile: { position: 'absolute', width: TILE, height: TILE },
  circle: { position: 'absolute', backgroundColor: 'rgba(52,199,123,0.14)', borderWidth: 2, borderColor: 'rgba(52,199,123,0.85)' },
  pinRing: { position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(21,128,61,0.45)', alignItems: 'center', justifyContent: 'center' },
  pin: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#fff', borderWidth: 3, borderColor: '#15803D' },
  chip: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', backgroundColor: 'rgba(235,235,235,0.92)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  chipStrong: { fontSize: 12.5, fontWeight: '800', color: '#111' },
  hint: { position: 'absolute', top: 14, right: 12, fontSize: 11.5, fontWeight: '600', color: 'rgba(255,255,255,0.75)' },
  credit: { position: 'absolute', right: 8, bottom: 6, fontSize: 9.5, color: 'rgba(255,255,255,0.6)' },
});
