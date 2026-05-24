# Custom Native Module Rules: CredSense

This document establishes the architecture, threading, and bridging rules for the custom Kotlin-based Android SMS native module.

---

## 1. Why We Build a Custom Native Module

We strictly **avoid** standard outdated npm libraries like `react-native-get-sms-android` or `react-native-sms` because they:

1. Are unmaintained and cause build failures on modern Gradle versions.
2. Load all SMS records into memory synchronously, causing UI freezes and potential Out-Of-Memory (OOM) crashes on devices with large inboxes.
3. Lack standard Expo Autolinking integration.

---

## 2. Kotlin Module Architecture

Our Custom Native Module is implemented in native **Kotlin** using the standard Expo Modules API (`expo-modules-core`).

```
TypeScript JS Layer
       ↓ (Expo Bridge Serializer)
Android Kotlin Module (SmsModule)
       ↓ (Secondary coroutine worker thread)
ContentResolver Cursor Query
       ↓ (Android OS SMS Database)
```

---

## 3. Method Specifications

### `getMessages(options)`

Returns a paginated slice of messages from the Android system provider `content://sms/inbox`.

- **Arguments**:

```typescript
interface FetchSmsOptions {
  limit: number;
  offset: number;
  filters?: {
    sender?: string;
    textContains?: string;
    financialOnly?: boolean;
    sinceTimestamp?: number;
  };
}
```

- **Return Payload**:

```typescript
interface FetchSmsResponse {
  messages: Array<{
    id: string;
    address: string; // Sender ID
    body: string; // SMS text
    date: number; // Timestamp in Unix ms
    read: boolean; // Read indicator
  }>;
  hasMore: boolean;
  nextOffset: number;
}
```

---

## 4. Engineering & Safety Guidelines

- **Non-Blocking Promise resolution**: Cursor operations must execute inside a background coroutine context using `Dispatchers.IO`:

```kotlin
withContext(Dispatchers.IO) {
    // Run ContentResolver query
}
```

- **Native Cursor Management**: Always ensure the Cursor is closed in a `finally` block to prevent native memory leaks:

```kotlin
cursor?.use {
    // Fetch records
}
```

- **Autolinking Setup**: Expo autolinking automatically detects files inside `android/` and hooks the module registration at runtime without needing manual modifications inside the main project build gradle files.
- **Fallbacks**: Provide full mocking interface on non-Android platforms (e.g. Web or iOS simulator) inside `src/modules/sms-module/index.ts`.
