# Examly

A minimal test-practice and study platform for Computer Science & Engineering students.

## Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS, shadcn/ui (Radix UI), Inter typography, full light & dark mode
- **Database:** MongoDB with Mongoose
- **Auth:** NextAuth.js (Google OAuth, JWT sessions)
- **Validation:** Zod

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   Copy `.env.example` to `.env.local` and fill in your MongoDB URI, NextAuth secret, and Google OAuth credentials.

3. Seed core CSE subjects and questions (idempotent):
   ```bash
   MONGODB_URI="your-mongodb-uri" npm run seed
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Create production build
- `npm run typecheck` — Run TypeScript compiler checks
- `npm run lint` — Run ESLint
- `npm run seed` — Populate the 6 core CSE subjects and 42 questions

## Routes

- `/` — Public overview with interactive question preview and syllabus index
- `/signin` — Google OAuth sign-in
- `/dashboard` — Progress metrics, daily goal, weak topics, and recent attempts
- `/practice` — Subject browser and session builder (Study & Exam modes)
- `/practice/[subjectSlug]` — Filterable question bank with bookmarking
- `/tests/[attemptId]` — Active test runner (timer, shortcuts, flagging) and post-submit review
- `/history` — Past attempt log with filters, sorting, resume, and delete
- `/bookmarks` — Saved questions with inline revision notes
- `/settings` — Study defaults, daily goal, and appearance settings
