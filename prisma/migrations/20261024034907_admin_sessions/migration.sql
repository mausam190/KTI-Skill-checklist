-- CreateTable
CREATE TABLE "AdminSession" (
    "tokenHash" TEXT NOT NULL PRIMARY KEY,
    "authVersion" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Submission" (
    "referenceId" TEXT NOT NULL PRIMARY KEY,
    "idempotencyKey" TEXT NOT NULL,
    "payloadHash" TEXT NOT NULL,
    "checklistSlug" TEXT NOT NULL,
    "applicantName" TEXT NOT NULL DEFAULT '',
    "documentJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "emailStatus" TEXT NOT NULL DEFAULT 'pending',
    "emailAttempts" INTEGER NOT NULL DEFAULT 0,
    "emailLeaseAt" DATETIME,
    "emailedAt" DATETIME
);
INSERT INTO "new_Submission" ("checklistSlug", "createdAt", "documentJson", "emailAttempts", "emailLeaseAt", "emailStatus", "emailedAt", "idempotencyKey", "payloadHash", "referenceId") SELECT "checklistSlug", "createdAt", "documentJson", "emailAttempts", "emailLeaseAt", "emailStatus", "emailedAt", "idempotencyKey", "payloadHash", "referenceId" FROM "Submission";
DROP TABLE "Submission";
ALTER TABLE "new_Submission" RENAME TO "Submission";
CREATE UNIQUE INDEX "Submission_idempotencyKey_key" ON "Submission"("idempotencyKey");
CREATE INDEX "Submission_emailStatus_createdAt_idx" ON "Submission"("emailStatus", "createdAt");
CREATE INDEX "Submission_checklistSlug_createdAt_idx" ON "Submission"("checklistSlug", "createdAt");
CREATE INDEX "Submission_createdAt_idx" ON "Submission"("createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");
