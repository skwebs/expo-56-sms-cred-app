# Coding Standards: CredSense

This document outlines the code quality, formatting, and structural guidelines required in the **CredSense** codebase.

---

## 1. TypeScript Standards

We enforce strict TypeScript standards to minimize run-time exceptions and type loopholes.

- **Strict Compiler Options**: `"strict": true` is enabled in `tsconfig.json`.
- **No `any` Type**: The use of `any` is strictly prohibited. If a type is unknown, use `unknown` or define a proper type/interface.
- **Explicit Function Returns**: All exported functions must declare explicit return types.
- **Avoid Non-Null Assertions**: Avoid `!` operator unless absolutely necessary and documented. Prefer checking for `undefined` or `null` explicitly.

---

## 2. Code Quality & Format Rules

- **Styling & Prettier**: We use Prettier to enforce consistent whitespace, line endings, and indentation (2 spaces). Prettier rules are defined in `prettier.config.js`.
- **ESLint Enforcement**: We use standard ESLint plugins extending Expo's core configurations. All lint issues must be resolved; warnings must be kept to a minimum and justified.
- **Import Ordering**: Keep imports clean and organized:
  1. React & React Native imports
  2. Expo-specific libraries
  3. External libraries/packages (e.g. Zustand, TanStack)
  4. Alias imports starting with `@/components`, `@/constants`, `@/hooks`, etc.
  5. Local relative imports (e.g. `./styles`, `../utils`)

---

## 3. React Native Optimization & Memoization

- **Memoized Components**: Component files rendering lists or high-density rows must use `React.memo` to block redundant re-renders.
- **Hook Dependency Integrity**: `useCallback` and `useMemo` hooks must always specify comprehensive dependencies. Avoid empty arrays when using outer-scope mutable variables.
- **State Structuring**: Avoid deep nested state structures where possible. Store flat records in Zustand to optimize subscription updates.
