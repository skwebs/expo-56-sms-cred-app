# System Architecture: CredSense

This document describes the high-level system architecture, data flow, and separation of concerns for the **CredSense** mobile application.

---

## 1. Unified Architecture Pipeline

To ensure high performance, security, and loose coupling, financial intelligence processing in CredSense strictly follows a pipeline pattern. No UI screen ever queries or parses SMS text directly.

```mermaid
graph TD
    A[Android SMS Content Provider] -->|1. Paginated Fetch| B[Kotlin Native Module]
    B -->|2. JS Bridge| C[SMS Normalizer]
    C -->|3. Clean SMS| D[Financial Classifier]
    D -->|4. If Financial| E[Parser Registry]
    E -->|5. Match Bank Rules| F[Extraction Engine]
    F -->|6. Zod Validation| G[Data Validator]
    G -->|7. Hash Deduplicator| H[Offline SQLite Database]
    H -->|8. Zustand Store / TanStack Query| I[UI Render: FlashList]

    style B fill:#3D85C6,stroke:#333,stroke-width:2px,color:#fff
    style H fill:#6AA84F,stroke:#333,stroke-width:2px,color:#fff
    style I fill:#E69138,stroke:#333,stroke-width:2px,color:#fff
```

---

## 2. Layer Definitions

### Layer 1: Native Data Layer (`src/modules`)

- **Purpose**: Accesses the native Android system provider directly via C++ and Kotlin.
- **Component**: Custom Kotlin-based module `SmsModule` utilizing native cursor queries, paginating sets of 50-100 messages, avoiding the loading of 100k+ messages into JS memory at once.

### Layer 2: Parser Processing Pipeline (`src/parser`)

- **Normalizer**: Standardizes white spaces, handles lowercase helpers, and strips noise from sender headers.
- **Classifier**: Detects financial relevance using keywords (e.g., `credited`, `debited`, `statement`, `due`, `UPI`).
- **Registry**: Dynamically retrieves the correct parser class depending on the Sender ID prefix (e.g., `HDFCBK` mapping to `HdfcParser`).
- **Validator**: Enforces schemas using Zod to reject corrupt parsed payloads.

### Layer 3: Offline Relational Store (`src/database`)

- **Engine**: Expo SQLite.
- **Purpose**: Serves as the ultimate local cache, storing cards, accounts, statements, transaction logs, and normalization audit logs.

### Layer 4: State Management & Offline Caching (`src/store`)

- **Zustand**: Syncs global UI state, filters, and offline configuration.
- **TanStack Query (React Query)**: Manages optimistic updates and queries directly mapping to SQLite repository functions.

### Layer 5: UI Presentation (`src/app` & `src/components`)

- **View Layers**: Consists of React Native components utilizing custom styling tokens (`src/constants/theme.ts`) and Shopfiy `FlashList` for low-footprint list rendering.
