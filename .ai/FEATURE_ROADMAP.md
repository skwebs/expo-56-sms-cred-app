# Feature Roadmap: CredSense

This roadmap details the chronological stages of development for the **CredSense** SMS Financial Intelligence application.

---

## Roadmap Overview

```
Phase 0 [Foundation] ➔ Phase 1 [Native Module] ➔ Phase 2 [Inbox UI] ➔ Phase 3 [Threading]
                                                                          ↓
Phase 7 [Parser Engine] ➔ Phase 6 [CRED Stack] ➔ Phase 5 [CC Intel] ➔ Phase 4 [Classifier]
      ↓
Phase 8 [Local Database] ➔ Phase 9 [Insights] ➔ Phase 10 [Cloud Sync]
```

---

## Milestone Breakdown

### PHASE 0: Project Foundation (Current Phase)

- **Goal**: Establish core standards, code quality checks, unified tab structure, and baseline documentation.
- **Milestones**:
  - Project configurations & folder layout structured.
  - Quality controls (ESLint, Prettier, Husky, conventional commits) setup.
  - Native Tabs layout with 5 core tabs configured.
  - Shopify FlashList integrated.
  - Custom Native SMS module bridge interfaces typed.

### PHASE 1: Custom Native SMS Module

- **Goal**: Build a Kotlin native module to fetch Android messages using cursor pagination.
- **Milestones**:
  - Native permissions handler.
  - Kotlin custom module with paginated `getMessages(limit, offset, filters)`.
  - Integration verification with real device console logging.

### PHASE 2: Inbox Message UI

- **Goal**: Construct a high-performance SMS thread inbox resembling Google Messages.
- **Milestones**:
  - Shopify FlashList thread render.
  - Search, lazy loading, and paginated scroll behaviors.
  - Dynamic date headers ("Today", "Yesterday").

### PHASE 3: Threading & Conversations

- **Goal**: Thread financial conversations by individual Bank Sender IDs.
- **Milestones**:
  - Thread detail screens.
  - Swipe actions (Archive, Mark Read).

### PHASE 4: Financial Detection Engine

- **Goal**: Implement high-confidence classification to label incoming SMS as financial or transactional.
- **Milestones**:
  - Core classifier rules.
  - Test case assertions for varied bank messages.

### PHASE 5: Credit Card Intelligence

- **Goal**: Construct the core engine matching Statement SMS to active credit cards.
- **Milestones**:
  - Card profile mappings.
  - Strict Statement-only billing calculations.

### PHASE 6: CRED-Style Cards Stack

- **Goal**: Premium stack UI visualize credit cards and dues.
- **Milestones**:
  - Curated HSL glassmorphism cards deck.
  - Swipable cards selector with total outstanding, minimum outstanding, and due alerts.

### PHASE 7: Detailed Parser Engine

- **Goal**: Construct a dynamic parser registry mapping Sender IDs to custom structural parser extractors.
- **Milestones**:
  - Banks parser registry (HDFC, SBI, ICICI, etc.).
  - Structured extraction with confidence mapping.

### PHASE 8: Relational Local Database

- **Goal**: Setup Expo SQLite to persist cards, transactions, and statements offline.
- **Milestones**:
  - SQLite migrations and schema layouts.
  - Repository queries for transactions and cards.

### PHASE 9: Analytics & Insights

- **Goal**: Data visualization of expenditures.
- **Milestones**:
  - Spent distributions, billing cycle calendar alerts.

### PHASE 10: Optional Backend Sync

- **Goal**: Cloud database backup using a Next.js API, Prisma ORM, and PostgreSQL.
- **Milestones**:
  - Secure synchronization pipeline.
