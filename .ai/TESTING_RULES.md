# Testing Rules: CredSense

This document establishes the testing standards, mock requirements, and verification protocols for **CredSense**.

---

## 1. Parser Validation & Assertions

Because parsing financial data directly impacts financial tracking accuracy, every parser must have robust, non-negotiable test cases.

- **Positive Assertions**: Test with typical bank SMS bodies to ensure that total dues, minimum dues, card digits, currency, and dates are correctly parsed.
- **Negative Assertions**: Test with fraudulent or casual SMS bodies containing financial terms to verify that the classifier correctly identifies them as non-financial.
- **Edge Case Verification**: Test with irregular whitespace, multiple lines, and variations in currency notations (e.g. `INR`, `Rs.`, `Rs`, `RS`).

---

## 2. Zod Schema Verification

- Every parser output must pass through a strict Zod validator schema before being written to SQLite.
- Test cases must verify that corrupt or partial data payloads (such as a missing due date on a statement) are caught by Zod and routed to the `needs_review` log rather than silently breaking the database.

---

## 3. Custom Native Module Simulation

During development and testing in iOS simulators or non-Android environments:

- **The Bridge Fallback rule**: The JS bridge `src/modules/sms-module/index.ts` must provide a high-fidelity mock implementation.
- If `Platform.OS !== 'android'`, the mock implementation must return realistic simulated SMS data threads enabling testing of lists, search, lazy loading, and paginations without physical device dependencies.

---

## 4. Manual Device Verification Protocol

Every feature branch must undergo testing on a physical Android device prior to merge.

- Check Metro console logs for serialization overhead or warning logs.
- Monitor standard Android logcat outputs for native memory spikes.
- Run scroll stress tests (fast scroll on 10k+ mocked messages) to verify frame rates.
