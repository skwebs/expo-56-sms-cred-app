# API Contracts & Zod Validation: CredSense

This document defines the schemas, synchronization contracts, and JSON payloads for potential future cloud integration of **CredSense**.

---

## 1. Zod Verification Schemas

All data payloads must match these schemas before serialization.

### A. Statement Payload Schema

```typescript
import { z } from 'zod';

export const StatementSyncSchema = z.object({
  id: z.string().uuid(),
  cardLastFour: z.string().length(4),
  bankCode: z.string().min(2).max(10),
  totalDue: z.number().nonnegative(),
  minimumDue: z.number().nonnegative(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  statementDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  isPaid: z.boolean(),
  smsHash: z.string().length(64),
});

export type StatementSyncPayload = z.infer<typeof StatementSyncSchema>;
```

### B. Transaction Payload Schema

```typescript
export const TransactionSyncSchema = z.object({
  id: z.string().uuid(),
  bankCode: z.string().min(2).max(10),
  cardLastFour: z.string().length(4).optional(),
  amount: z.number().positive(),
  transactionType: z.enum(['debit', 'credit']),
  category: z.string().default('other'),
  merchant: z.string().optional(),
  transactionDate: z.number().int().positive(), // Millisecond Unix Epoch
  smsHash: z.string().length(64),
});

export type TransactionSyncPayload = z.infer<typeof TransactionSyncSchema>;
```

---

## 2. Dynamic Backup API Payload

For exporting or synchronizing to the cloud:

- **Endpoint**: `POST /api/v1/sync`
- **Request Payload**:

```json
{
  "device_id": "8f8b34c2-78d1-4cf1-a6e5-22d71b3cc767",
  "sync_timestamp": 1782297120000,
  "statements": [
    {
      "id": "e441c2de-769b-433b-8ea9-42b7cf537b83",
      "cardLastFour": "1234",
      "bankCode": "HDFC",
      "totalDue": 24500.0,
      "minimumDue": 1240.0,
      "dueDate": "2026-06-12",
      "statementDate": "2026-05-20",
      "isPaid": false,
      "smsHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    }
  ],
  "transactions": []
}
```

- **Response Contract (200 OK)**:

```json
{
  "status": "success",
  "synced_statements_count": 1,
  "synced_transactions_count": 0,
  "server_timestamp": 1782297121000
}
```
