import { createHmac } from "node:crypto";
import { z } from "zod";
import { getChecklistBySlug } from "@/lib/checklists";
import { createChecklistFormSchema } from "@/lib/checklist-form";
import { createChecklistDocument } from "@/lib/checklist-document";
import { getSubmissionConfig } from "@/lib/server/submission-config";
import { checkSubmissionRate } from "@/lib/server/rate-limit";
import { claimEmail, finishEmail, reserveSubmission } from "@/lib/server/submission-repository";
import { emailChecklist } from "@/lib/server/submission-email";
import { isTrustedMutation } from "@/lib/request-security";

export const runtime = "nodejs";

const envelope = z.object({
  checklistSlug: z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  idempotencyKey: z.uuid(),
  website: z.string().max(0),
  skillIds: z.array(z.string().min(1).max(200)).max(1000),
  values: z.unknown(),
}).strict();
const MAX_BYTES = 64 * 1024;

function reply(status: number, body: object, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) { await reader.cancel(); return undefined; }
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch { return null; }
  finally { reader.releaseLock(); }
}

export async function POST(request: Request) {
  // Never log payloads, validation objects, database errors, or SMTP errors.
  try {
    const config = getSubmissionConfig();
    if (!isTrustedMutation(request, config.APP_ORIGIN)) {
      return reply(403, { success: false, message: "This submission origin is not allowed." });
    }
    const rate = await checkSubmissionRate(request, config);
    if (!rate.allowed) return reply(429, { success: false, message: "Too many attempts. Please wait before trying again. Your draft is kept." }, { "Retry-After": String(rate.retryAfter) });
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return reply(415, { success: false, message: "Send a JSON checklist submission." });
    }
    if (Number(request.headers.get("content-length")) > MAX_BYTES) return reply(413, { success: false, message: "Submission is too large." });
    const body = await readBody(request);
    if (body === undefined) return reply(413, { success: false, message: "Submission is too large." });
    const parsed = envelope.safeParse(body);
    if (!parsed.success) return reply(400, { success: false, message: "Invalid submission. Reload the checklist and try again; your draft is kept." });
    const input = parsed.data;
    const checklist = await getChecklistBySlug(input.checklistSlug);
    if (!checklist) return reply(404, { success: false, message: "Checklist not found." });
    const ids = checklist.sections.flatMap((section) => section.skills.map((skill) => skill.id));
    if (ids.length !== input.skillIds.length || ids.some((id, index) => id !== input.skillIds[index])) {
      return reply(409, { success: false, message: "This checklist has changed. Reload it to review the latest skills; your draft is kept." });
    }
    const validated = createChecklistFormSchema(ids.length).strict().safeParse(input.values);
    if (!validated.success) return reply(422, {
      success: false, message: "Complete all required fields, certification, and ratings before submitting.",
      // Do not reflect unknown property names or submitted values in error responses.
    });
    const document = createChecklistDocument(checklist, validated.data);
    const payloadHash = createHmac("sha256", config.SUBMISSION_SECRET)
      .update(JSON.stringify({ slug: checklist.slug, ids, values: validated.data })).digest("hex");
    const record = await reserveSubmission({
      idempotencyKey: input.idempotencyKey, payloadHash, checklistSlug: checklist.slug, documentJson: JSON.stringify(document),
    });
    if (record.payloadHash !== payloadHash) return reply(409, { success: false, message: "This submission key was already used for different answers. Reload and try again." });
    if (record.emailStatus === "sent") return reply(200, { success: true, referenceId: record.referenceId });
    if (!await claimEmail(record.referenceId)) return reply(409, { success: false, message: "This submission is still being processed. Please retry shortly; your draft is kept." }, { "Retry-After": "30" });
    try {
      // Use the saved snapshot if the domain labels changed between attempts.
      await emailChecklist(JSON.parse(record.documentJson), record.referenceId, config);
    } catch {
      await finishEmail(record.referenceId, false);
      return reply(503, { success: false, referenceId: record.referenceId, message: "Your checklist was saved, but email delivery failed. Please retry Submit to complete delivery. Your draft is kept." }, { "Retry-After": "30" });
    }
    await finishEmail(record.referenceId, true);
    return reply(201, { success: true, referenceId: record.referenceId });
  } catch {
    return reply(503, { success: false, message: "Submission is temporarily unavailable. Your draft is kept. Please try again later." });
  }
}
