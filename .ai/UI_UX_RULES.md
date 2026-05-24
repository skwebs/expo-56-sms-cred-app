# UI/UX Design System Rules: CredSense

This document establishes the UI/UX tokens, styling guides, and premium aesthetic requirements for the **CredSense** client application.

---

## 1. Aesthetic Objective

To distance ourselves from plain, uninspired template designs, CredSense is built around **Curated HSL Harmonies**, **Dynamic Glassmorphism**, and **Seamless Layout Animations**. The design must immediately convey premium financial intelligence.

---

## 2. Color System: The "Slate Glow" Palette

We implement curated color sets, completely avoiding generic web hues (e.g. standard `#ff0000`).

### Light Mode Design Tokens

- **Base Canvas**: `hsl(210, 20%, 98%)` (Soft gray-blue white)
- **Surface Panel**: `hsl(0, 0%, 100%)` (Pure white)
- **Glow Accent**: `hsl(215, 80%, 50%)` (Electric cobalt)
- **Text Primary**: `hsl(210, 30%, 10%)` (Rich charcoal)
- **Text Secondary**: `hsl(210, 15%, 45%)` (Muted slate)

### Dark Mode Design Tokens (Default Production Focus)

- **Base Canvas**: `hsl(220, 25%, 6%)` (Deep space obsidian)
- **Surface Panel**: `hsl(220, 20%, 11%)` (Rich dark slate)
- **Glow Accent**: `hsl(210, 90%, 60%)` (Radiant cyan-blue)
- **Secondary Accent**: `hsl(265, 80%, 65%)` (Neon purple statement glow)
- **Text Primary**: `hsl(210, 10%, 95%)` (Slightly warm off-white)
- **Text Secondary**: `hsl(210, 10%, 70%)` (Slightly warm slate gray)

---

## 3. Typography & Typography Scale

Instead of system default fonts, the typography scale emphasizes Outfit or Inter (system aliases resolved dynamically in `src/constants/theme.ts`):

- **`title`**: Size `28`, Weight `Bold`, LineHeight `36` (Used for onboarding, premium card totals).
- **`subtitle`**: Size `20`, Weight `SemiBold`, LineHeight `26` (Header sizes).
- **`body`**: Size `16`, Weight `Normal`, LineHeight `22` (Standard transaction/SMS rows).
- **`small`**: Size `13`, Weight `Normal`, LineHeight `18` (Date tags, metadata, labels).

---

## 4. UI Layout Rules

### Rule A: CRED-Style Cards stack

- **Composition**: Relies on a stack layout where card assets overlap using negative margin-top values.
- **Appearance**: Glassmorphism using `expo-glass-effect` with subtle thin borders (`borderWidth: 1`, `borderColor: 'rgba(255,255,255,0.08)'`) and linear gradients.
- **Glow**: Subtle bottom box shadows representing card branding color.

### Rule B: Google Messages-Style Inbox

- **Avatar Generation**: Create high-quality, circular monogram placeholders based on Sender IDs (e.g., "HD" for HDFC, "SB" for SBI) utilizing harmonized background HSL ranges.
- **Thread Rows**: Unread messages display an explicit, colored glowing dot near the timestamp and highlight text in bold weight.
- **Swipe Triggers**: Swiping must show clean micro-animations for archiving (Green background with trash or archive icon).
