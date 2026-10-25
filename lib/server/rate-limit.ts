import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { getDatabase } from "./database";
import type { SubmissionConfig } from "./submission-config";

const WINDOW_MS = 15 * 60_000;

export async function checkSubmissionRate(request: Request, config: SubmissionConfig) {
  // Only trust a single address in a header overwritten by an explicitly configured proxy.
  const header = config.CLIENT_IP_HEADER ? request.headers.get(config.CLIENT_IP_HEADER)?.trim() : undefined;
  const address = header && isIP(header) ? header : "shared";
  const now = Date.now();
  const window = Math.floor(now / WINDOW_MS);
  const expiresAt = new Date((window + 1) * WINDOW_MS);
  const key = createHmac("sha256", config.SUBMISSION_SECRET).update(`rate:${window}:${address}`).digest("hex");
  const db = getDatabase();
  await db.rateLimitBucket.deleteMany({ where: { expiresAt: { lte: new Date(now) } } });
  const bucket = await db.rateLimitBucket.upsert({
    where: { key }, create: { key, expiresAt }, update: { count: { increment: 1 } },
  });
  return { allowed: bucket.count <= config.SUBMISSION_RATE_LIMIT, retryAfter: Math.max(1, Math.ceil((expiresAt.getTime() - now) / 1000)) };
}
