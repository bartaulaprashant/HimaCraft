import { redis } from "../../config/redis.js";
import logger from "../../config/logger.js";

const DEFAULT_TTL_SECONDS = 300;

export async function getVersionedCache<T>(
  namespace: string,
  key: string,
  loader: () => Promise<T>,
  ttlSeconds = DEFAULT_TTL_SECONDS,
): Promise<T> {
  let version: string;

  try {
    version =
      (await redis.get(`cache:version:${namespace}`)) ?? "0";
  } catch (error) {
    logger.warn("Redis cache version lookup failed; using database", {
      namespace,
      error,
    });

    return loader();
  }

  const cacheKey = `cache:${namespace}:v${version}:${key}`;

  try {
    const cached = await redis.get(cacheKey);

    if (cached !== null) {
      return JSON.parse(cached) as T;
    }
  } catch (error) {
    logger.warn("Redis cache read failed; using database", {
      namespace,
      key,
      error,
    });
  }

  const result = await loader();

  try {
    await redis.set(
      cacheKey,
      JSON.stringify(result),
      "EX",
      ttlSeconds,
    );
  } catch (error) {
    logger.warn("Redis cache write failed", {
      namespace,
      key,
      error,
    });
  }

  return result;
}

export async function invalidateVersionedCache(
  namespace: string,
): Promise<void> {
  try {
    await redis.incr(`cache:version:${namespace}`);
  } catch (error) {
    logger.warn("Redis cache invalidation failed", {
      namespace,
      error,
    });
  }
}