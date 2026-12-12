import { env } from "@repo/env/server";
import Redis from "ioredis";

import { logger } from "@/lib/logger";

// Short-lived cache for endpoints the apps poll every few seconds, so the
// database is asked once per few seconds instead of once per request.
//
// - REDIS_URL set   -> Redis.
// - REDIS_URL empty -> a Map inside this server process.
// If Redis is down the cache is skipped and the database answers directly,
// so a Redis outage slows things down but never breaks the app.

type Entry = { value: string; expiresAt: number };

const memory = new Map<string, Entry>();

const createRedis = (): Redis | null => {
  if (env.REDIS_URL === undefined) {
    return null;
  }
  const client = new Redis(env.REDIS_URL, {
    // Fail fast when Redis is away instead of holding requests back.
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
  });
  let reported = false;
  client.on("error", (error) => {
    if (!reported) {
      reported = true;
      logger.warn(`Redis unavailable, serving without cache: ${error.message}`);
    }
  });
  client.on("ready", () => {
    reported = false;
    logger.info("Redis cache connected");
  });
  return client;
};

const redis = createRedis();

const read = async (key: string): Promise<string | null> => {
  if (redis === null) {
    const hit = memory.get(key);
    if (hit === undefined) {
      return null;
    }
    if (hit.expiresAt <= Date.now()) {
      memory.delete(key);
      return null;
    }
    return hit.value;
  }
  if (redis.status !== "ready") {
    return null;
  }
  try {
    return await redis.get(key);
  } catch {
    return null;
  }
};

const write = async (key: string, value: string, ttlSeconds: number) => {
  if (redis === null) {
    memory.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    return;
  }
  if (redis.status !== "ready") {
    return;
  }
  try {
    await redis.set(key, value, "EX", ttlSeconds);
  } catch {
    // Not cached this time; the next request tries again.
  }
};

/**
 * Returns the cached value for `key`, or runs `load` and keeps its result for
 * `ttlSeconds`. Only for JSON-safe results (no Date, Map, ...).
 */
export const cached = async <T>(
  key: string,
  ttlSeconds: number,
  load: () => Promise<T>
): Promise<T> => {
  const hit = await read(key);
  if (hit !== null) {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- we wrote this JSON ourselves, from a T
    return JSON.parse(hit) as T;
  }
  const value = await load();
  await write(key, JSON.stringify(value), ttlSeconds);
  return value;
};

/** Drops a cached value, e.g. right after the data behind it changed. */
export const invalidateCache = async (key: string) => {
  if (redis === null) {
    memory.delete(key);
    return;
  }
  if (redis.status !== "ready") {
    return;
  }
  try {
    await redis.del(key);
  } catch {
    // Expires on its own within the TTL.
  }
};
