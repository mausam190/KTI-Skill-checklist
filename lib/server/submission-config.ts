import "server-only";
import { z } from "zod";

const settings = z.object({
  APP_ORIGIN: z.url(),
  SUBMISSION_SECRET: z.string().min(32),
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535),
  SMTP_SECURE: z.enum(["true", "false"]).default("false"),
  SMTP_USER: z.string().min(1),
  SMTP_PASSWORD: z.string().min(1),
  SMTP_FROM: z.email(),
  RECRUITING_EMAIL: z.email(),
  // For a loopback-only mail catcher; never permits remote plaintext SMTP.
  SMTP_LOCAL_TEST: z.enum(["true", "false"]).default("false"),
  CLIENT_IP_HEADER: z.string().regex(/^[a-z0-9-]*$/).default(""),
  SUBMISSION_RATE_LIMIT: z.coerce.number().int().min(1).max(1000).default(10),
});

export function getSubmissionConfig() {
  const parsed = settings.safeParse(process.env);
  if (!parsed.success) throw new Error("Submission configuration unavailable.");
  const config = parsed.data;
  if (config.SMTP_LOCAL_TEST === "true" && !["127.0.0.1", "::1", "localhost"].includes(config.SMTP_HOST)) {
    throw new Error("Local SMTP must use a loopback host.");
  }
  return config;
}

export type SubmissionConfig = ReturnType<typeof getSubmissionConfig>;
