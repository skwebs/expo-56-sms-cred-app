# State Management Rules: CredSense

This document establishes the state boundaries, synchronization rules, and caching protocols for **CredSense**.

---

## 1. Global UI & Offline Configurations (Zustand)

We use **Zustand** for lightweight, persistent client state.

- **Scope**: Theme settings, active card selection, search filter queries, onboarding completion status, and archiving lists.
- **Persistence**: Persisted locally using Zustand's `persist` middleware with `AsyncStorage` or an Expo Secure Store adapter for sensitive attributes.
- **Performance**: UI components must subscribe to atomic selectors (e.g. `const activeCard = useCardStore(s => s.activeCard)`) to avoid triggering global re-renders on minor config changes.

---

## 2. Asynchronous SQLite Fetching (TanStack Query)

We use **TanStack Query (React Query)** to manage asynchronous queries mapping to the local SQLite database.

- **Separation of Concerns**: UI screens never call SQLite queries inside `useEffect`. Instead, repository layers write CRUD functions, which are wrapped inside React Query hooks (e.g. `useStatementsQuery`).
- **Cache Management**: Specify standard invalidation strategies. For example, when a new SMS is parsed and written to the database:
  - Invalidate the `threads` cache key.
  - Invalidate the `statements` cache key.
  - Invalidate the `transactions` ledger cache key.

---

## 3. Optimistic Updates

To maintain an instantaneous, premium UI response:

- Actions like archiving an SMS thread or marking a card statement as "paid" must update the React Query cache optimistically.
- The UI transitions immediately, while the SQLite database write processes asynchronously in the background. If the database update fails, React Query restores the previous cache state.
