# Security & Privacy Rules: CredSense

This document establishes the security, privacy, and encryption protocols for **CredSense**.

---

## 1. Local-First Privacy Core

Because CredSense reads sensitive financial SMS messages containing bank data and transaction balances:

- **The Absolute Local Sandbox rule**: By default, no transaction details, card numbers, dues, or raw SMS messages are ever transmitted to any external server.
- **Metadata Exclusions**: If telemetry is enabled, all raw transaction strings, card last-4 digits, and balances must be strictly stripped out of event payloads before transmission.

---

## 2. On-Device Credentials & SecureStore

- **Sensitive Configs**: Any access tokens, backend synchronization keys, or user configuration values must be saved inside **Expo SecureStore**, which is backed by hardware-backed Keychains (iOS Keychain and Android Keystore).
- **Database Isolation**: The SQLite file itself is stored in the app's protected system directory, inaccessible by secondary third-party apps on unrooted systems.

---

## 3. Strict Android Permissions Protocol

- **Dynamic Permission Request**: The application must request `RECEIVE_SMS` and `READ_SMS` permissions gracefully.
- **Permissions UX**: We must build an onboarding flow explaining _why_ the app requires these permissions, clearly showing that all parsing and processing occur locally on-device. No silent background request is permitted until the user interacts with the onboarding dashboard.
- **Graceful Degradation**: If the user denies SMS permission, the application must load into a manual mode, allowing users to manually create card stacks and transactions without crashing.
