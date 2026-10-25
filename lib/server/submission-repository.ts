import "server-only";
import { randomUUID } from "node:crypto";
import { getDatabase } from "./database";

export async function reserveSubmission(input: { idempotencyKey: string; payloadHash: string; checklistSlug: string; documentJson: string }) {
  return getDatabase().submission.upsert({
    where: { idempotencyKey: input.idempotencyKey },
    create: { referenceId: randomUUID(), ...input, applicantName: JSON.parse(input.documentJson).applicant.find((field: { label: string }) => field.label === "Full name")?.value ?? "" },
    update: {},
  });
}

export async function claimEmail(referenceId: string) {
  const result = await getDatabase().submission.updateMany({
    where: { referenceId, OR: [
      { emailStatus: { in: ["pending", "failed"] } },
      { emailStatus: "sending", emailLeaseAt: { lt: new Date(Date.now() - 5 * 60_000) } },
    ] },
    data: { emailStatus: "sending", emailLeaseAt: new Date(), emailAttempts: { increment: 1 } },
  });
  return result.count === 1;
}

export async function finishEmail(referenceId: string, sent: boolean) {
  await getDatabase().submission.update({
    where: { referenceId },
    data: { emailStatus: sent ? "sent" : "failed", emailLeaseAt: null, ...(sent ? { emailedAt: new Date() } : {}) },
  });
}

export async function isConfirmedSubmission(referenceId: string) {
  const record = await getDatabase().submission.findUnique({ where: { referenceId }, select: { emailStatus: true } });
  return record?.emailStatus === "sent";
}
