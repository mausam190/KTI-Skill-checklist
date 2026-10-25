import "dotenv/config";
import { defineConfig } from "prisma/config";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";
// Prisma CLI and the runtime adapter must resolve relative SQLite paths identically.
const url = databaseUrl.startsWith("file:") ? `file:${path.resolve(databaseUrl.slice(5)).replaceAll("\\", "/")}` : databaseUrl;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url },
});
