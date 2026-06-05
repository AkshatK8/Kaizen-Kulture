import { createClient, type RedisClientType } from "redis";

/**
 * Vercel Redis provides REDIS_URL (redis:// or rediss://).
 * Reuse one client per warm serverless instance.
 */

export class MissingRedisError extends Error {
  code = "MISSING_REDIS" as const;
  constructor() {
    super("REDIS_URL is not set");
    this.name = "MissingRedisError";
  }
}

let client: RedisClientType | undefined;
let connectPromise: Promise<RedisClientType> | undefined;

function getClient(): Promise<RedisClientType> {
  if (!process.env.REDIS_URL) {
    return Promise.reject(new MissingRedisError());
  }

  if (client && client.isOpen) {
    return Promise.resolve(client);
  }

  if (connectPromise) {
    return connectPromise;
  }

  const c: RedisClientType = createClient({ url: process.env.REDIS_URL });
  c.on("error", (e: unknown) => {
    console.error("[redis]", e instanceof Error ? e.message : e);
  });

  connectPromise = c
    .connect()
    .then(() => {
      client = c;
      connectPromise = undefined;
      return c;
    })
    .catch((e) => {
      connectPromise = undefined;
      client = undefined;
      throw e;
    });

  return connectPromise;
}

export async function lRange(key: string, start: number, stop: number): Promise<string[]> {
  const c = await getClient();
  return c.lRange(key, start, stop);
}

export async function rPush(key: string, element: string): Promise<number> {
  const c = await getClient();
  return c.rPush(key, element);
}
