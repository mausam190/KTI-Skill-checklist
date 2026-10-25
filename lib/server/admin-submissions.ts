import "server-only";
import { Prisma, type Submission } from "../../generated/prisma/client";
import { getDatabase } from "./database";
import { adminFiltersSchema, csvCell, sectionAverages, type AdminFilters } from "../admin-submissions";
import type { ChecklistDocument } from "../checklist-document";
import { AdminRequestError } from "./admin-http";

export function parseFilters(body: unknown) {
  const result = adminFiltersSchema.safeParse(body);
  if (!result.success) throw new AdminRequestError(400, "Check the filters and date range.");
  return result.data;
}

function where(filters: AdminFilters): Prisma.Sql {
  const until = filters.to ? new Date(`${filters.to}T00:00:00.000Z`) : undefined;
  until?.setUTCDate(until.getUTCDate() + 1);
  const conditions: Prisma.Sql[] = [];
  if (filters.checklist) conditions.push(Prisma.sql`"checklistSlug" = ${filters.checklist}`);
  // Prisma's SQLite contains filter omits ESCAPE. Bind an explicit, portable LIKE
  // expression so percent, underscore and backslash in names stay literal.
  if (filters.name) conditions.push(Prisma.sql`LOWER("applicantName") LIKE LOWER(${`%${filters.name.replace(/[\\%_]/g, "\\$&")}%`}) ESCAPE ${"\\"}`);
  if (filters.from) conditions.push(Prisma.sql`"createdAt" >= ${new Date(`${filters.from}T00:00:00.000Z`)}`);
  if (until) conditions.push(Prisma.sql`"createdAt" < ${until}`);
  return conditions.length ? Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}` : Prisma.empty;
}

export async function listAdminSubmissions(filters: AdminFilters) {
  const db = getDatabase();
  const filter = where(filters);
  const [counts, records] = await db.$transaction([
    db.$queryRaw<{ total: bigint }[]>(Prisma.sql`SELECT COUNT(*) AS "total" FROM "Submission" ${filter}`),
    db.$queryRaw<Pick<Submission, "referenceId" | "applicantName" | "checklistSlug" | "createdAt" | "emailStatus">[]>(Prisma.sql`
      SELECT "referenceId", "applicantName", "checklistSlug", "createdAt", "emailStatus" FROM "Submission" ${filter}
      ORDER BY "createdAt" DESC, "referenceId" ASC LIMIT 25 OFFSET ${(filters.page - 1) * 25}`),
  ]);
  return { total: Number(counts[0].total), page: filters.page, pageSize: 25, items: records.map((record) => ({ ...record, createdAt: record.createdAt.toISOString() })) };
}

export async function exportAdminSubmissions(filters: AdminFilters) {
  const records = await getDatabase().$queryRaw<Submission[]>(Prisma.sql`SELECT * FROM "Submission" ${where(filters)} ORDER BY "createdAt" DESC, "referenceId" ASC LIMIT 1001`);
  if (records.length > 1000) throw new AdminRequestError(400, "Export is limited to 1,000 submissions. Narrow the date or checklist filters.");
  // One row per section preserves a stable column set across arbitrary checklist domains.
  const rows: (string | number)[][] = [["Reference ID", "Submitted (UTC)", "Checklist", "Applicant name", "Email", "Phone", "Email status", "Section", "Rated skills", "Total skills", "Average rating"]];
  for (const record of records) {
    const document = JSON.parse(record.documentJson) as ChecklistDocument;
    const field = (label: string) => document.applicant.find((entry) => entry.label === label)?.value ?? "";
    const summaries = sectionAverages(document);
    for (const section of summaries.length ? summaries : [{ title: "", count: 0, total: 0, average: null }]) {
      rows.push([record.referenceId, record.createdAt.toISOString(), document.title, field("Full name"), field("Email"), field("Phone"), record.emailStatus, section.title, section.count, section.total, section.average?.toFixed(2) ?? ""]);
    }
  }
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
