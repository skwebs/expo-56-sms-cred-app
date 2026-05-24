# Database Design: CredSense

This document outlines the SQLite database relational schema, indexing strategies, and data models for the offline-first **CredSense** architecture.

---

## 1. Relational Entity Relationship (ER) Summary

We use **Expo SQLite** to manage user data completely on-device. All tables enforce strict foreign key constraints and cascade rules.

```
+---------------+         +-----------------+
|   accounts    | <-----+ |   credit_cards  |
| (bank levels) |         |  (limit, stack) |
+---------------+         +-----------------+
        |                          |
        |                          v
        |                 +-----------------+         +------------------+
        +---------------> |   statements    | <-----+ |     sms_logs     |
        |                 |  (due totals)   |         | (normalized raw) |
        |                 +-----------------+         +------------------+
        v                          |
+---------------+                  |
| transactions  | <----------------+
| (spent lists) |
+---------------+
```

---

## 2. Table Definitions

### Table 1: `accounts`

Tracks financial institutions (banks, wallets) identified from incoming SMS.

```sql
CREATE TABLE accounts (
  id TEXT PRIMARY KEY NOT NULL,             -- Unique UUID or standardized Bank Code (e.g. 'HDFC')
  name TEXT NOT NULL,                       -- Bank Display Name (e.g. 'HDFC Bank')
  code TEXT UNIQUE NOT NULL,                -- Standard code (e.g. 'HDFCBK')
  created_at INTEGER NOT NULL               -- Epoch Unix millisecond timestamp
);
```

### Table 2: `credit_cards`

Tracks Credit Card profiles detected from statements or transactions.

```sql
CREATE TABLE credit_cards (
  id TEXT PRIMARY KEY NOT NULL,
  account_id TEXT NOT NULL,                 -- FK to accounts
  last_four TEXT NOT NULL,                  -- Card digits (e.g., '1234')
  card_holder TEXT,                         -- Optional user defined holder name
  credit_limit REAL,                        -- Optional overall limit
  card_color TEXT,                          -- Dynamic custom color theme mapping (HSL or hex)
  created_at INTEGER NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
  UNIQUE(account_id, last_four)             -- Ensure card uniqueness per bank
);
```

### Table 3: `sms_logs`

An audit trail storing every single parsed financial SMS to support auditing and correction pipelines.

```sql
CREATE TABLE sms_logs (
  id TEXT PRIMARY KEY NOT NULL,             -- Unique UUID
  sender_id TEXT NOT NULL,                  -- E.g. 'AD-HDFCBK'
  raw_body TEXT NOT NULL,                   -- Unchanged SMS text
  normalized_body TEXT NOT NULL,            -- Whitespace normalized SMS text
  sms_timestamp INTEGER NOT NULL,           -- Direct timestamp from Android carrier
  hash TEXT UNIQUE NOT NULL,                -- SHA-256 for deduplication
  is_financial INTEGER NOT NULL DEFAULT 0,  -- Boolean (0/1)
  classification TEXT,                      -- Category ('debit', 'statement', etc.)
  needs_review INTEGER NOT NULL DEFAULT 0,  -- Triggered if parsing failed
  created_at INTEGER NOT NULL
);
```

### Table 4: `statements`

The primary authority for card outstanding amounts. Created strictly from statement-generated SMS.

```sql
CREATE TABLE statements (
  id TEXT PRIMARY KEY NOT NULL,
  card_id TEXT NOT NULL,                    -- FK to credit_cards
  sms_log_id TEXT NOT NULL,                 -- FK to sms_logs indicating source SMS
  total_due REAL NOT NULL,                  -- Total outstanding Rs.
  minimum_due REAL NOT NULL,                -- Minimum outstanding Rs.
  due_date TEXT NOT NULL,                   -- ISO date string 'YYYY-MM-DD'
  statement_date TEXT NOT NULL,             -- ISO date string 'YYYY-MM-DD'
  is_paid INTEGER NOT NULL DEFAULT 0,       -- Paid indicator
  created_at INTEGER NOT NULL,
  FOREIGN KEY (card_id) REFERENCES credit_cards(id) ON DELETE CASCADE,
  FOREIGN KEY (sms_log_id) REFERENCES sms_logs(id)
);
```

### Table 5: `transactions`

Granular ledger entries extracted from transaction SMS for secondary analytics.

```sql
CREATE TABLE transactions (
  id TEXT PRIMARY KEY NOT NULL,
  account_id TEXT NOT NULL,                 -- FK to accounts
  card_id TEXT,                             -- Optional FK to credit_cards (if card transaction)
  sms_log_id TEXT NOT NULL,                 -- FK to sms_logs
  statement_id TEXT,                        -- Optional FK to statement it belongs to
  amount REAL NOT NULL,                     -- Spent Rs.
  transaction_type TEXT NOT NULL,           -- 'debit' or 'credit'
  category TEXT NOT NULL DEFAULT 'other',   -- Spend category (e.g. 'dining', 'travel')
  merchant TEXT,                            -- Extracted merchant details (e.g. 'Starbucks')
  transaction_date INTEGER NOT NULL,        -- Epoch timestamp
  needs_review INTEGER NOT NULL DEFAULT 0,  -- Boolean indicator
  created_at INTEGER NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
  FOREIGN KEY (card_id) REFERENCES credit_cards(id) ON DELETE SET NULL,
  FOREIGN KEY (sms_log_id) REFERENCES sms_logs(id),
  FOREIGN KEY (statement_id) REFERENCES statements(id) ON DELETE SET NULL
);
```

---

## 3. Database Indexing Strategy

To maintain low query latencies when displaying lists of over 100k records:

- **`idx_sms_logs_timestamp`**: `CREATE INDEX idx_sms_logs_timestamp ON sms_logs (sms_timestamp DESC);` (Speeds up threaded list view).
- **`idx_transactions_date`**: `CREATE INDEX idx_transactions_date ON transactions (transaction_date DESC);` (Speeds up the ledger screen loading).
- **`idx_statements_due`**: `CREATE INDEX idx_statements_due ON statements (due_date ASC) WHERE is_paid = 0;` (Quick search for pending credit card bills).
- **`idx_sms_hash`**: `CREATE INDEX idx_sms_hash ON sms_logs (hash);` (Instant duplication matches).
