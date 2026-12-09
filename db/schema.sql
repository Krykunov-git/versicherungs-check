CREATE TABLE IF NOT EXISTS submission_receipts (
  id TEXT PRIMARY KEY,
  fingerprint TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  advisor_sent INTEGER NOT NULL DEFAULT 0,
  copy_sent INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS receipt_expiry ON submission_receipts (created_at);

CREATE TABLE IF NOT EXISTS submission_limits (
  ip_hash TEXT NOT NULL,
  bucket INTEGER NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (ip_hash, bucket)
);
CREATE INDEX IF NOT EXISTS limit_expiry ON submission_limits (bucket);
