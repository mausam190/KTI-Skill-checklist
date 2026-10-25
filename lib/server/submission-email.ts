import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { buildChecklistPdf } from "../checklist-pdf";
import type { ChecklistDocument } from "../checklist-document";
import type { SubmissionConfig } from "./submission-config";

export async function emailChecklist(document: ChecklistDocument, referenceId: string, config: SubmissionConfig) {
  const logo = await readFile(path.join(process.cwd(), "public/images/kti-health-logo.png"));
  const pdf = Buffer.from(buildChecklistPdf(document, logo).output("arraybuffer"));
  const localTest = config.SMTP_LOCAL_TEST === "true";
  const transport = nodemailer.createTransport({
    host: config.SMTP_HOST, port: config.SMTP_PORT,
    secure: config.SMTP_SECURE === "true",
    requireTLS: !localTest, ignoreTLS: localTest,
    auth: { user: config.SMTP_USER, pass: config.SMTP_PASSWORD },
    logger: false, debug: false,
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 30_000,
    disableFileAccess: true, disableUrlAccess: true,
  });
  try {
    const result = await transport.sendMail({
      from: config.SMTP_FROM, to: config.RECRUITING_EMAIL,
      messageId: `<${referenceId}@${config.SMTP_FROM.split("@")[1]}>`,
      subject: `KTI Health skills checklist - ${referenceId}`,
      text: `A completed skills checklist is attached.\nConfirmation reference: ${referenceId}`,
      attachments: [{ filename: `${document.slug}-skills-checklist.pdf`, content: pdf, contentType: "application/pdf" }],
    });
    if (!result.accepted.length || result.rejected.length) throw new Error("Email was not accepted.");
  } finally { transport.close(); }
}
