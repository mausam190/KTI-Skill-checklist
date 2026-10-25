import "server-only";
import { adminConfig, adminSession } from "./admin-auth";
import { isTrustedMutation } from "../request-security";

export const PRIVATE_HEADERS = { "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" };
export class AdminRequestError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function adminEndpoint(request: Request, handler: (body: unknown) => Promise<Response>, login = false) {
  try {
    if (!login && !await adminSession()) return Response.json({ message: "Please sign in again." }, { status: 401, headers: PRIVATE_HEADERS });
    if (!isTrustedMutation(request, adminConfig().origin)) throw new AdminRequestError(403, "Request origin is not allowed.");
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") throw new AdminRequestError(415, "Send a JSON request.");
    const reader = request.body?.getReader();
    if (!reader) throw new AdminRequestError(400, "Invalid request.");
    const chunks: Uint8Array[] = [];
    let length = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > 4096) { await reader.cancel(); throw new AdminRequestError(413, "Request is too large."); }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    let body: unknown;
    try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw new AdminRequestError(400, "Invalid request."); }
    const response = await handler(body);
    for (const [key, value] of Object.entries(PRIVATE_HEADERS)) response.headers.set(key, value);
    return response;
  } catch (error) {
    return Response.json({ message: error instanceof AdminRequestError ? error.message : "Admin service is temporarily unavailable." }, { status: error instanceof AdminRequestError ? error.status : 503, headers: PRIVATE_HEADERS });
  }
}
