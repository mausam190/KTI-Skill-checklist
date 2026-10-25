-- Preserve name filtering for submissions saved before the admin area existed.
UPDATE "Submission"
SET "applicantName" = COALESCE((
  SELECT json_extract(value, '$.value')
  FROM json_each("Submission"."documentJson", '$.applicant')
  WHERE json_extract(value, '$.label') = 'Full name'
  LIMIT 1
), '')
WHERE "applicantName" = '' AND json_valid("documentJson");
