import "server-only";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client";

// Keep provider-specific configuration here. Repositories only use Prisma's model API.
const globalDatabase = globalThis as unknown as { ktiDatabase?: PrismaClient };

export function getDatabase() {
  if (!globalDatabase.ktiDatabase) {
    const url = process.env.DATABASE_URL;
    if (!url?.startsWith("file:")) throw new Error("Database configuration unavailable.");
    globalDatabase.ktiDatabase = new PrismaClient({
      adapter: new PrismaBetterSqlite3({ url }),
      log: [],
      errorFormat: "minimal",
    });
  }
  return globalDatabase.ktiDatabase;
}
