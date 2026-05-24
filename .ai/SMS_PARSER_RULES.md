# SMS Parser Engine Rules: CredSense

This document outlines the strict pipeline, normalization steps, and parsing methodologies for the **CredSense** financial classification engine.

---

## 1. The Financial Intelligence Pipeline

Parsing SMS is an asynchronous sequential pipeline. No step may be skipped.

```
Incoming SMS ➔ Normalization ➔ Classification ➔ Parser Selection ➔ Extraction ➔ Zod Validation ➔ Deduplication ➔ DB Write
```

---

## 2. Pipeline Execution Steps

### Step 1: Normalization (`src/parser/normalizer.ts`)

- **White Spaces**: Convert all multiple spaces, tabs, and newlines into single spaces.
- **Trim**: Trim leading and trailing whitespace.
- **Sender Clean-up**: Standardize Sender IDs to extract the bank name. E.g. `VK-HDFCBK` or `AD-HDFCBK` -> `HDFC`.
- **Lowercasing Helper**: Create a secondary lowercase representation of the text strictly for keyword scanning. Keep the original text intact for character matches.

### Step 2: Financial Classification (`src/parser/classifier.ts`)

Inspects the normalized message for core financial intent and returns a Boolean indicating relevance:

- **Spend Keywords**: `spent`, `debit`, `charged`, `swiped`, `payment of`, `transaction of`.
- **Credit Keywords**: `credited`, `received`, `deposited`, `refunded`.
- **Statement Keywords**: `statement generated`, `total amt due`, `min amt due`, `due date`, `outstanding`.

### Step 3: Parser Selection (`src/parser/registry.ts`)

The `ParserRegistry` avoids massive, unmaintainable `if-else` blocks:

```typescript
const parser = ParserRegistry.get(sender); // E.g., returns HdfcParser
```

Each bank class implements a unified `SmsParser` interface:

```typescript
interface SmsParser {
  parse(sms: NormalizedSMS): ParsedStatement | ParsedTransaction | null;
}
```

### Step 4: Structured Extraction

Uses robust Regular Expressions to extract details:

- **Card Last 4 Digits**: Matches formats like `ending in XX1234`, `card no. X1234`, `card ending 1234`.
- **Amounts**: Matches digit formats with commas/periods (e.g. `Rs 24,500.00`, `INR 2,400`, `Rs. 500`).
- **Due Dates**: Standardizes various date representations (e.g. `12/06/2026`, `12-Jun-2026`, `12 Jun '26`) into ISO standard format `YYYY-MM-DD`.

### Step 5: Validation (`src/types/schemas.ts`)

Zod schemas run strict checks:

- Amounts must be greater than or equal to 0.
- Due date must be a valid calendar date in the future of the statement generation date.
- Card ending must consist of exactly 4 digits.

### Step 6: Deduplication

Before writing to SQLite, the engine calculates a unique SHA-256 hash from:
`Sender ID + Timestamp + Cleaned SMS Text`
If the hash already exists in the `sms_logs` table, the write is ignored to prevent duplicate entries from duplicate carrier transmissions.

### Step 7: Priority Rule (Credit Card Dues)

1. **Statement SMS** is the ultimate truth.
2. If no Statement SMS exists in the billing cycle, **Due Reminder SMS** acts as a secondary source.
3. Transaction spent SMS are never used to compute statements.

### Step 8: Fallback Handling (`needs_review`)

If the message is classified as financial but matching fails inside the specific bank parser:

- The original SMS is persisted in `sms_logs`.
- The row status is marked as `needs_review = 1`.
- This allows developers to analyze unmatched formats and refine Regex patterns.
