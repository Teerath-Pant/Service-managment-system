// Small-scale launch: one city, one flat visiting charge.
export const SERVICE_AREA = {
  city: "Rudrapur",
  latitude: 28.9755,
  longitude: 79.3942,
  radiusKm: 15,
} as const;

export const VISITING_CHARGE = 150;

/** Earliest visit a customer can ask for, counted from now. */
export const MIN_NOTICE_HOURS = 1;

/** Straight-line distance in km (haversine). */
export const distanceKm = (
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number }
) => {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(to.latitude - from.latitude);
  const dLng = rad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(from.latitude)) *
      Math.cos(rad(to.latitude)) *
      Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
};

export const isInServiceArea = (point: {
  latitude: string | number;
  longitude: string | number;
}) =>
  distanceKm(SERVICE_AREA, {
    latitude: Number(point.latitude),
    longitude: Number(point.longitude),
  }) <= SERVICE_AREA.radiusKm;
