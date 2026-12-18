import { db } from "@repo/db";
import { sql } from "drizzle-orm";

type DistanceRow = { id: string; km: number; within: boolean };

const EARTH_RADIUS_METERS = 6_371_000;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line distance between two points on the earth, in meters (haversine). */
export function metersBetween(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number }
) {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * Distance (km, 1 decimal) from a partner's base point to each address, and
 * whether it is inside the radius the partner chose. A partner who has not set
 * a location, or an unknown address, is simply missing from the result.
 */
export async function partnerDistanceToAddresses(
  partnerId: string,
  addressIds: string[]
) {
  const result = new Map<string, { distanceKm: number; within: boolean }>();

  if (addressIds.length === 0) {
    return result;
  }

  const rows = await db.execute<DistanceRow>(sql`
    select
      a.id as id,
      round((st_distance(pl.location, a.location) / 1000)::numeric, 1)::float8 as km,
      st_dwithin(pl.location, a.location, pl.service_radius_km * 1000) as within
    from addresses a
    join partner_locations pl on pl.partner_id = ${partnerId}
    where a.id in (${sql.join(
      addressIds.map((id) => sql`${id}::uuid`),
      sql`, `
    )})
  `);

  for (const row of rows) {
    result.set(row.id, { distanceKm: row.km, within: row.within });
  }

  return result;
}
