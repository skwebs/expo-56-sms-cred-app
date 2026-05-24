# Project Context: CredSense

This document outlines the background, purpose, target audience, and current development state of **CredSense**, a production-grade SMS Financial Intelligence and Credit Card Intelligence application built on Expo SDK 56.

---

## 1. Vision & Purpose

Most expense trackers require tedious manual input or rely on insecure screen-scraping techniques. **CredSense** is designed as a local-first, privacy-respecting financial assistant that parses transactional and billing SMS directly on-device using a custom Kotlin-based native module. It acts as:

1. **An SMS Reader**: A high-performance messages thread organizer.
2. **A Credit Card Billing Authority**: Track total dues, minimum dues, and due dates solely using official SMS statements (the Source of Truth).
3. **An Expense Analyst**: Categorize transactions and provide interactive dashboards.
4. **An Offline-First Companion**: Local SQLite database with strict device encryption and SecureStore keys.

---

## 2. Technical Context & Stack

CredSense is developed as a long-term production mobile app under a disciplined, zero-hack codebase standard.

### Frontend Technologies

- **Expo SDK 56 (Stable)**: Core platform framework with predictive back gestures and typed routes enabled.
- **React Native / TypeScript**: Strict compiler settings to eliminate type errors.
- **Expo Router**: File-based routing using high-performance Native Tabs (`unstable-native-tabs`).
- **Zustand & TanStack Query**: State management for persistent local caches and asynchronous queries.
- **React Hook Form & Zod**: Form management and schema validations.
- **Shopify FlashList**: High-performance layout virtualization capable of loading 100k+ messages without UI lag.
- **Expo SQLite & Expo Secure Store**: Local encrypted relational storage.
- **Custom Native Android Module**: A custom Kotlin module implementing highly optimized cursor pagination directly queryable from the Android SMS Content Provider.

### Code Quality Tools

- **ESLint & Prettier**: Static analysis and auto-formatting configuration.
- **Husky & lint-staged**: Pre-commit lint and type-checking enforcement.
- **commitlint**: Standardized conventional commits (`feat:`, `fix:`, etc.).

---

## 3. Brand Identity

The app's brand parameters have been approved as follows:

- **App Production Name**: `CredSense`
- **Package Identifier**: `com.credsense.app`
- **Expo Slug**: `credsense-app`
- **Launcher Display Name**: `CredSense`
- **Repository Name**: `credsense-mobile-app`
