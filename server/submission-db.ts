type Statement = {
  bind(...values: (string | number)[]): Statement
  first<T>(): Promise<T | null>
  run(): Promise<unknown>
}

export type SubmissionDatabase = {
  prepare(sql: string): Statement
  batch(statements: Statement[]): Promise<unknown>
}

// Keep db/schema.sql as the equivalent manual reference for existing deployments.
const schema = [
  `CREATE TABLE IF NOT EXISTS submission_receipts (
    id TEXT PRIMARY KEY,
    fingerprint TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    advisor_sent INTEGER NOT NULL DEFAULT 0,
    copy_sent INTEGER NOT NULL DEFAULT 0
  )`,
  'CREATE INDEX IF NOT EXISTS receipt_expiry ON submission_receipts (created_at)',
  `CREATE TABLE IF NOT EXISTS submission_limits (
    ip_hash TEXT NOT NULL,
    bucket INTEGER NOT NULL,
    count INTEGER NOT NULL,
    PRIMARY KEY (ip_hash, bucket)
  )`,
  'CREATE INDEX IF NOT EXISTS limit_expiry ON submission_limits (bucket)',
]

export function initializeSubmissionDatabase(db: SubmissionDatabase) {
  return db.batch(schema.map(sql => db.prepare(sql)))
}
