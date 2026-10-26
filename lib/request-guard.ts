import { Redis } from "@upstash/redis";
import { createHash, randomUUID } from "node:crypto";
import { SubmissionError } from "./order";
const locks = new Set<string>();
const buckets = new Map<string, { count: number; reset: number }>();
const redis = () =>
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;
export async function rateLimit(ip: string) {
  const key = `pm:rate:${createHash("sha256").update(ip).digest("hex")}:${Math.floor(Date.now() / 600000)}`;
  const r = redis();
  if (r) {
    const n = await r.incr(key);
    if (n === 1) await r.expire(key, 660);
    if (n > 12)
      throw new SubmissionError(
        "Too many attempts. Please wait 10 minutes before trying again.",
        429,
      );
    return;
  }
  const now = Date.now();
  for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  const bucket = buckets.get(ip);
  if (!bucket || bucket.reset < now)
    buckets.set(ip, { count: 1, reset: now + 600000 });
  else if (++bucket.count > 12)
    throw new SubmissionError(
      "Too many attempts. Please wait 10 minutes before trying again.",
      429,
    );
}
export async function lockRequest(key: string): Promise<() => Promise<void>> {
  const r = redis();
  const lockKey = `pm:lock:${key}`;
  const token = randomUUID();
  if (r) {
    const acquired = await r.set(lockKey, token, { nx: true, ex: 180 });
    if (!acquired)
      throw new SubmissionError(
        "This enquiry is still being processed. Please wait a moment and try again.",
        409,
      );
    return async () => {
      await r.eval(
        'if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end',
        [lockKey],
        [token],
      );
    };
  }
  if (locks.has(key))
    throw new SubmissionError(
      "This enquiry is still being processed. Please wait a moment and try again.",
      409,
    );
  locks.add(key);
  return async () => {
    locks.delete(key);
  };
}
