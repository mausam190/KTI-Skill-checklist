import { adminEndpoint } from "@/lib/server/admin-http";
import { listAdminSubmissions, parseFilters } from "@/lib/server/admin-submissions";

export const runtime = "nodejs";
export async function POST(request: Request) {
  return adminEndpoint(request, async (body) => Response.json(await listAdminSubmissions(parseFilters(body))));
}
