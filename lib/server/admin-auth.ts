import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { getDatabase } from "./database";

const configSchema = z.object({
  ADMIN_USERNAME: z.string().min(1).max(100),
  ADMIN_PASSWORD: z.string().min(16).max(256),
  ADMIN_SESSION_SECRET: z.string().min(32),
  ADMIN_ALLOW_LOCAL_HTTP: z.enum(["true", "false"]).default("false"),
  APP_ORIGIN: z.url(),
});
const SESSION_SECONDS = 8 * 60 * 60;

export function adminConfig() {
  const result = configSchema.safeParse(process.env);
  if (!result.success) throw new Error("Admin configuration unavailable.");
  const config = result.data;
  const origin = new URL(config.APP_ORIGIN);
  const localHttp = config.ADMIN_ALLOW_LOCAL_HTTP === "true" && origin.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
  if (origin.protocol !== "https:" && !localHttp) throw new Error("Admin requires HTTPS.");
  return { ...config, origin: origin.origin, secure: !localHttp, cookieName: localHttp ? "kti-admin-local" : "__Host-kti-admin" };
}

function digest(value: string, secret: string) { return createHmac("sha256", secret).update(value).digest(); }
function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
function authVersion(config: ReturnType<typeof adminConfig>) {
  return digest(JSON.stringify([config.ADMIN_USERNAME, config.ADMIN_PASSWORD]), config.ADMIN_SESSION_SECRET).toString("hex");
}

export function credentialsMatch(username: string, password: string) {
  const config = adminConfig();
  const usernameMatches = timingSafeEqual(digest(username, config.ADMIN_SESSION_SECRET), digest(config.ADMIN_USERNAME, config.ADMIN_SESSION_SECRET));
  const passwordMatches = timingSafeEqual(digest(password, config.ADMIN_SESSION_SECRET), digest(config.ADMIN_PASSWORD, config.ADMIN_SESSION_SECRET));
  return usernameMatches && passwordMatches;
}

export async function adminSession() {
  try {
    const config = adminConfig();
    const token = (await cookies()).get(config.cookieName)?.value;
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const session = await getDatabase().adminSession.findUnique({ where: { tokenHash: tokenHash(token) } });
    return session && session.expiresAt > new Date() && session.authVersion === authVersion(config) ? session : null;
  } catch { return null; }
}

export async function requireAdmin() {
  if (!await adminSession()) {
    const { redirect } = await import("next/navigation");
    redirect("/admin/login");
  }
}

export async function createAdminSession() {
  const config = adminConfig();
  const db = getDatabase();
  const jar = await cookies();
  const oldToken = jar.get(config.cookieName)?.value;
  if (oldToken) await db.adminSession.deleteMany({ where: { tokenHash: tokenHash(oldToken) } });
  await db.adminSession.deleteMany({ where: { expiresAt: { lte: new Date() } } });
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_SECONDS * 1000);
  await db.adminSession.create({ data: { tokenHash: tokenHash(token), authVersion: authVersion(config), expiresAt: expires } });
  jar.set(config.cookieName, token, { httpOnly: true, secure: config.secure, sameSite: "strict", path: "/", maxAge: SESSION_SECONDS, expires });
}

export async function revokeAdminSession() {
  const config = adminConfig();
  const jar = await cookies();
  const token = jar.get(config.cookieName)?.value;
  if (token) await getDatabase().adminSession.deleteMany({ where: { tokenHash: tokenHash(token) } });
  jar.set(config.cookieName, "", { httpOnly: true, secure: config.secure, sameSite: "strict", path: "/", maxAge: 0 });
}

/** Single configured administrator: global budget prevents guessing through rotating addresses. */
export async function allowAdminLogin() {
  const config = adminConfig();
  const now = Date.now();
  const windowMs = 15 * 60_000;
  const window = Math.floor(now / windowMs);
  const expiresAt = new Date((window + 1) * windowMs);
  const key = digest(`admin-login:${window}`, config.ADMIN_SESSION_SECRET).toString("hex");
  await getDatabase().rateLimitBucket.deleteMany({ where: { expiresAt: { lte: new Date(now) } } });
  const bucket = await getDatabase().rateLimitBucket.upsert({ where: { key }, create: { key, expiresAt }, update: { count: { increment: 1 } } });
  return { allowed: bucket.count <= 10, retryAfter: Math.ceil((expiresAt.getTime() - now) / 1000) };
}
