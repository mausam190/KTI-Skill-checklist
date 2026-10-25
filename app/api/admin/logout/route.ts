import { revokeAdminSession } from "@/lib/server/admin-auth";
import { adminEndpoint } from "@/lib/server/admin-http";

export const runtime = "nodejs";
export async function POST(request: Request) {
  return adminEndpoint(request, async () => {
    await revokeAdminSession();
    return Response.json({ success: true });
  });
}
