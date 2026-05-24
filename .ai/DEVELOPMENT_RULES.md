# Development Rules: CredSense

This document establishes the strict development rules, policies, and quality standards for all engineers contributing to **CredSense**.

---

## 1. The Core Engineering Commandment

> [!IMPORTANT]
> **NO HACKS. NO TEMPORARY FIXES. NO OUTDATED LIBRARIES.**
> Every line of code added to this project must be clean, maintainable, highly optimized, and architecturally aligned with the long-term production-grade vision. If a feature takes longer to do correctly, we communicate the delay rather than generating technical debt.

---

## 2. Kotlin Native Module Regulations

- **Zero Legacy Wrappers**: We never use outdated or unmaintained third-party SMS packages like `react-native-get-sms-android` or `react-native-sms`.
- **Standard-Compliant Bridge**: We write native Kotlin modules conforming to the latest Expo Autolinking standard.
- **Non-Blocking Operation**: High-latency native IO operations (such as reading the SMS content provider SQLite database) must run on secondary background threads (using Kotlin Coroutines) to keep the React Native JS thread at 60 FPS.
- **Explicit Limits**: Never fetch all messages. Cursor-based pagination is mandatory from day one.

---

## 3. UI and Performance Mandates

- **Virtualization Rule**: `FlatList` is banned for high-density lists. All feed screens (Inbox, Transactions) must use Shopify `FlashList`.
- **Zero Layout Thrashing**: Ensure correct `estimatedItemSize` property allocation on all list components to avoid blank screens or re-renders during high-speed scrolls.
- **Render Minimization**: Every core component must be strictly optimized using standard memoization (`React.memo`, `useCallback`, `useMemo`) to eliminate unnecessary re-renders.
- **Design Accuracy**: UI must feel premium, aligning strictly with curated HSL themes, subtle glassmorphism overlays, and premium shadows. Banal visual styles are strictly prohibited.
