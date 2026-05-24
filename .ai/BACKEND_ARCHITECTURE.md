# Backend Architecture: CredSense

This document establishes the architecture, database layout, and schema requirements for the future-phase Next.js backend of **CredSense**.

---

## 1. Architectural Vision

The future backend serves as a secure, secondary cloud-backup synchronization database, ensuring that users can access their parsed credit card statements and transaction logs across multiple devices if authenticated.

```
CredSense Client App
       ↓ (HTTPS TLS 1.3 POST)
Next.js App Router Serverless API (Vercel)
       ↓ (Prisma Client)
Neon DB (PostgreSQL Cloud)
```

---

## 2. Tech Stack

- **Framework**: Next.js App Router (latest stable release).
- **Database**: Neon DB (Fully managed Serverless PostgreSQL).
- **ORM**: Prisma ORM.
- **Hosting**: Vercel.
- **Validation**: Zod (Enforces identical contracts shared between frontend and backend).

---

## 3. Database Schema Layout (Prisma Schema)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id         String     @id @default(uuid())
  email      String     @unique
  createdAt  DateTime   @default(now())
  cards      Card[]
  statements Statement[]
}

model Card {
  id         String     @id
  userId     String
  user       User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  bankCode   String
  lastFour   String
  limit      Float?
  color      String?
  createdAt  DateTime   @default(now())
  statements Statement[]

  @@unique([userId, bankCode, lastFour])
}

model Statement {
  id            String   @id
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  cardId        String
  card          Card     @relation(fields: [cardId], references: [id], onDelete: Cascade)
  totalDue      Float
  minimumDue    Float
  dueDate       DateTime
  statementDate DateTime
  isPaid        Boolean  @default(false)
  smsHash       String   @unique
  createdAt     DateTime @default(now())
}
```

---

## 4. Key Security & Verification Protocols

- **Authentication**: Enforce HTTPS standard JWT authentication (via Firebase Auth or Clerk) verified inside Next.js Middleware.
- **Data Scoping**: Every API request must map queries strictly using the verified `userId` retrieved from the JWT token. Direct client-side insertion of foreign key fields is strictly denied.
- **Row-Level Consistency**: Synchronized items contain identical unique UUIDs computed on-client, avoiding double record insertion on network retries.
