import { config } from "dotenv";
import { mkdir, open } from "node:fs/promises";
import path from "node:path";

config({ quiet: true });
const url = process.env.DATABASE_URL || "file:./prisma/dev.db";
if (url.startsWith("file:")) {
  const file = path.resolve(url.slice(5));
  await mkdir(path.dirname(file), { recursive: true });
  // Opening in append mode creates a missing SQLite file without changing existing data.
  const handle = await open(file, "a");
  await handle.close();
}
