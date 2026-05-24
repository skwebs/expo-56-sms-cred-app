# Product Requirements Document: CredSense

This document establishes the functional and non-functional requirements for the **CredSense** application, with a strict emphasis on performance, aesthetic design, and billing truth.

---

## 1. Credit Card Billing: Source of Truth Rule

The most important rule of the CredSense product engine is:

> [!IMPORTANT]
> **STATEMENT SMS ONLY.**
> The system must NEVER estimate or calculate credit card statements or dues by guessing from individual transaction/spending messages.

### The Truth Spectrum

Credit card dues are extracted strictly from these SMS types:

1. **Statement Generated SMS**: E.g., _"Your HDFC Credit Card statement for account ending 1234 has been generated. Total Amt Due: Rs 24,500.00, Min Amt Due: Rs 1,240.00, Due Date: 12-06-2026."_
2. **Total Due SMS**: Explicit notifications detailing current outstanding balances.
3. **Minimum Due SMS**: Official alerts for minimum payments required.
4. **Due Date Reminders**: Reminders referencing the deadline for payment.

Individual transaction alerts (e.g., _"Swiped Rs 500 at Starbucks"_) are useful _only_ for secondary analytics (spending velocity, categorizations) and must never overwrite or compute the official billing balance.

---

## 2. Core Modules & Tab Views

### Tab 1: Inbox (Google Messages / MIUI Inspired)

- **High-Performance FlashList**: Must handle up to 100k+ SMS records with seamless scrolling.
- **Sender Thread Grouping**: Threads grouped by individual financial institutions (e.g., `AD-HDFCBK`, `VK-SBIINB`).
- **Search & Filters**: Fuzzy-text search matching sender name or body.
- **Sticky Date Separators**: Grouping by "Today", "Yesterday", "Last Week", "May 2026".
- **Interactive Elements**: Swipe-left/right to archive, unread dot indicators, sender avatar generation.
- **Lazy Loading**: Native cursor-based pagination (e.g., fetch 50 messages at a time).

### Tab 2: Cards (CRED Inspired)

- **Premium Card Layout**: High-fidelity credit card stack featuring modern HSL color palettes, micro-shadows, and glassmorphism.
- **Outstanding Visualizer**: Clear presentation of Total Due, Minimum Due, and Days Remaining.
- **Statement Attribution**: Tag showing the exact date/source of the SMS statement used to fetch the displayed balance.
- **Spend Analytics integration**: Shows credit limit utilization and card-wise spending velocity.

### Tab 3: Transactions

- **Categorized Ledger**: Standardized transaction rows (Date, Amount, Category icon, Card used).
- **Search**: Quick filter by category, card, or merchant.
- **Actionable Entries**: Tap to edit categorizations or add custom manual corrections.

### Tab 4: Insights

- **Interactive Charts**: Category distributions and spending trends over time.
- **Due Alerts**: Visual calendar showing upcoming card statement dates and due dates.
- **Savings/Optimizations**: Recommends which card to use based on cashback or billing cycles.

### Tab 5: More

A clean, non-cluttered settings menu containing sub-features:

- **Accounts & Bank Profiles**: List of detected bank institutions.
- **Parser Rules & Diagnostics**: Developer view showing which SMS parsing rules matched.
- **Category Manager**: Edit transaction category buckets.
- **Import/Export**: Local JSON backup and restore capabilities.
- **Developer Tools**: Simulate test SMS triggers, clean local database, reload assets.
