import { appendFileSync } from "node:fs";
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { SMTPServer } from "smtp-server";

const directory = process.env.E2E_DATA_DIR!;
await mkdir(directory, { recursive: true });
const databaseFile = path.join(directory, "submissions.db");
await writeFile(databaseFile, "", { flag: "wx" });
const smtp = new SMTPServer({
  logger: false, disabledCommands: ["STARTTLS"],
  onAuth(auth, _session, callback) {
    if (auth.username !== "test-user" || auth.password !== "test-password") return callback(new Error("Authentication failed"));
    callback(null, { user: "test-user" });
  },
  onData(stream, _session, callback) {
    const chunks: Buffer[] = [];
    stream.on("data", (chunk: Buffer) => chunks.push(chunk));
    stream.on("end", async () => {
      try {
        const bytes = Buffer.concat(chunks);
        const reference = /Message-ID: <([0-9a-f-]{36})@/i.exec(bytes.toString())?.[1];
        if (!reference) return callback(new Error("Missing reference"));
        try { await access(path.join(directory, `${reference}.reject`)); return callback(new Error("Simulated SMTP rejection")); } catch { /* Normal delivery. */ }
        await writeFile(path.join(directory, `${reference}.eml`), bytes);
        callback();
      } catch { callback(new Error("Test mail capture unavailable")); }
    });
  },
});
await new Promise<void>((resolve) => smtp.listen(0, "127.0.0.1", resolve));
// smtp-server exposes its underlying net.Server at runtime.
const smtpPort = (smtp as unknown as { server: { address(): { port: number } } }).server.address().port;
const environment = {
  ...process.env,
  DATABASE_URL: `file:${databaseFile.replaceAll("\\", "/")}`,
  APP_ORIGIN: "http://127.0.0.1:3100",
  SUBMISSION_SECRET: "synthetic-test-secret-with-at-least-32-characters",
  SMTP_HOST: "127.0.0.1", SMTP_PORT: String(smtpPort), SMTP_SECURE: "false", SMTP_LOCAL_TEST: "true",
  SMTP_USER: "test-user", SMTP_PASSWORD: "test-password",
  SMTP_FROM: "checklists@example.test", RECRUITING_EMAIL: "recruiting@example.test",
  CLIENT_IP_HEADER: "x-test-client-ip", SUBMISSION_RATE_LIMIT: "50",
  ADMIN_USERNAME: "test-admin", ADMIN_PASSWORD: "synthetic-admin-password-only",
  ADMIN_SESSION_SECRET: "synthetic-admin-secret-with-at-least-32-characters", ADMIN_ALLOW_LOCAL_HTTP: "true",
};
const migrate = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], { env: environment, stdio: "inherit", windowsHide: true });
if (migrate.status !== 0) { smtp.close(); process.exit(1); }
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3100"], { env: environment, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
for (const stream of [app.stdout, app.stderr]) stream?.on("data", (chunk: Buffer) => appendFileSync(path.join(directory, "server.log"), chunk));
const stop = () => { app.kill(); smtp.close(); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
app.on("exit", (code) => { smtp.close(); process.exit(code ?? 0); });
