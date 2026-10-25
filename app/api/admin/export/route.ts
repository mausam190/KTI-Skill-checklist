import { adminEndpoint } from "@/lib/server/admin-http";
import { exportAdminSubmissions, parseFilters } from "@/lib/server/admin-submissions";

export const runtime = "nodejs";
export async function POST(request: Request) {
  return adminEndpoint(request, async (body) => new Response(await exportAdminSubmissions(parseFilters(body)), { headers: {
    "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="kti-submissions.csv"',
  } }));
}
