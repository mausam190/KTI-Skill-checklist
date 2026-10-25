import { z } from "zod";
import { allowAdminLogin, credentialsMatch, createAdminSession } from "@/lib/server/admin-auth";
import { adminEndpoint } from "@/lib/server/admin-http";

export const runtime = "nodejs";
export async function POST(request: Request) {
  return adminEndpoint(request, async (body) => {
    const rate = await allowAdminLogin();
    if (!rate.allowed) return Response.json({ message: "Too many sign-in attempts. Try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
    const input = z.object({ username: z.string().max(100), password: z.string().max(256) }).strict().safeParse(body);
    if (!input.success || !credentialsMatch(input.data.username, input.data.password)) return Response.json({ message: "Invalid username or password." }, { status: 401 });
    await createAdminSession();
    return Response.json({ success: true });
  }, true);
}
