// The bits of a React Query `Query` this needs, so it fits any query type.
type PollQuery = { state: { dataUpdateCount: number; data: unknown } };

type Seen = { updateCount: number; data: unknown; idle: number };

// Per query: how many fetches in a row came back with the same data.
const seen = new WeakMap<object, Seen>();

/**
 * `refetchInterval` that backs off while nothing changes: it starts at
 * `baseMs`, doubles after every 3 unchanged results, up to `maxMultiplier`
 * times the base, and goes back to `baseMs` as soon as the data changes.
 *
 * React Query already pauses interval refetches while the tab is in the
 * background, so a hidden tab costs nothing.
 */
export const pollEvery =
  (baseMs: number, maxMultiplier = 4) =>
  (query: PollQuery): number => {
    const { dataUpdateCount, data } = query.state;
    const previous = seen.get(query);
    let idle = previous?.idle ?? 0;

    // Count only when a fetch finished since the last call; this function is
    // also called on re-renders.
    if (previous === undefined) {
      seen.set(query, { updateCount: dataUpdateCount, data, idle });
    } else if (previous.updateCount !== dataUpdateCount) {
      idle = previous.data === data ? previous.idle + 1 : 0;
      seen.set(query, { updateCount: dataUpdateCount, data, idle });
    }

    return baseMs * Math.min(maxMultiplier, 2 ** Math.floor(idle / 3));
  };
