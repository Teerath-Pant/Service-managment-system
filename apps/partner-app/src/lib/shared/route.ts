// Driving directions for the partner's in-app navigation.
// ponytail: OSRM's public demo server (keyless, roughly 1 request a second, no uptime promise); fine for
// development and light use. For production run your own OSRM, or swap fetchRoute for a paid routing API.
const OSRM = 'https://router.project-osrm.org/route/v1/driving';

export type LatLng = { latitude: number; longitude: number };

export type RouteStep = {
  type: string;
  modifier?: string;
  exit?: number;
  name: string;
  distance: number;
  location: LatLng;
  /** Index of the route point nearest this step's turn. */
  at: number;
};

export type Route = {
  /** Metres and seconds for the whole trip. */
  distance: number;
  duration: number;
  path: LatLng[];
  /** Metres from the start to each path point. */
  along: number[];
  steps: RouteStep[];
};

type OsrmResponse = {
  code: string;
  routes?: {
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
    legs: { steps: { distance: number; name: string; maneuver: { type: string; modifier?: string; exit?: number; location: [number, number] } }[] }[];
  }[];
};

/** Great-circle distance in metres. */
export function distanceM(a: LatLng, b: LatLng) {
  const r = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * r;
  const dLng = (b.longitude - a.longitude) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * r) * Math.cos(b.latitude * r) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

/** Index of the path point nearest `p`, and how far away it is. */
function nearest(path: LatLng[], p: LatLng) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < path.length; i++) {
    const d = distanceM(path[i], p);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return { index: best, metres: bestD };
}

export async function fetchRoute(from: LatLng, to: LatLng, signal?: AbortSignal): Promise<Route> {
  const url = `${OSRM}/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?overview=full&geometries=geojson&steps=true`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Route service error ${res.status}`);
  const body = (await res.json()) as OsrmResponse;
  const r = body.routes?.[0];
  if (body.code !== 'Ok' || !r) throw new Error('No route found');

  const path = r.geometry.coordinates.map(([longitude, latitude]) => ({ latitude, longitude }));
  const along = [0];
  for (let i = 1; i < path.length; i++) along.push(along[i - 1] + distanceM(path[i - 1], path[i]));
  const steps = r.legs[0].steps.map((s) => {
    const location = { latitude: s.maneuver.location[1], longitude: s.maneuver.location[0] };
    return { type: s.maneuver.type, modifier: s.maneuver.modifier, exit: s.maneuver.exit, name: s.name, distance: s.distance, location, at: nearest(path, location).index };
  });
  return { distance: r.distance, duration: r.duration, path, along, steps };
}

/** Where the partner is on the route: how far off it, what is left, and the next turns. */
export function progress(route: Route, me: LatLng) {
  const { index, metres: offBy } = nearest(route.path, me);
  const total = route.along[route.along.length - 1] || route.distance;
  const remaining = Math.max(0, total - route.along[index]) + Math.min(offBy, 50);
  // The first turn still ahead; "depart" is where the route started, so it is never next.
  const n = route.steps.findIndex((s) => s.type !== 'depart' && s.at > index);
  const next = n === -1 ? route.steps[route.steps.length - 1] : route.steps[n];
  const then = n === -1 ? undefined : route.steps[n + 1];
  return {
    offBy,
    remaining,
    eta: total ? (route.duration * remaining) / total : 0,
    next,
    nextIn: next ? Math.max(0, route.along[next.at] - route.along[index]) : 0,
    then,
  };
}

/** "Turn left onto MG Road", from an OSRM step. */
export function instruction(s: RouteStep) {
  const onto = s.name ? ` onto ${s.name}` : '';
  const m = s.modifier ?? '';
  switch (s.type) {
    case 'depart':
      return s.name ? `Head out on ${s.name}` : 'Head out';
    case 'arrive':
      return 'Arrive at the customer';
    case 'roundabout':
    case 'rotary':
    case 'exit roundabout':
    case 'exit rotary':
      return `At the roundabout, take ${s.exit ? `exit ${s.exit}` : 'the exit'}${onto}`;
  }
  if (m === 'uturn') return `Make a U-turn${onto}`;
  if (m === 'straight' || s.type === 'new name' || s.type === 'continue') return s.name ? `Continue on ${s.name}` : 'Continue straight';
  if (s.type === 'fork' || s.type === 'merge' || m.startsWith('slight')) return `Keep ${m.replace('slight ', '')}${onto}`;
  return `Turn ${m}${onto}`;
}

export const formatDistance = (m: number) => (m < 1000 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`);

export function formatDuration(s: number) {
  const min = Math.max(1, Math.round(s / 60));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
}
