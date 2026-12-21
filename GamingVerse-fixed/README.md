# GameVerse — Play. Compete. Win.

A full-stack, responsive esports tournament platform built with **Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Lucide React, and Supabase**.

## Visual Identity
- **Charcoal Backgrounds**: `#171717`, `#222222`, `#292929`
- **Yellow Accents**: `#FFC928`, `#F4B91B`
- **Cream Torn-Paper Cards**: `#FFF2D8` (Token Wallet & Mobile Bottom Navigation)
- **Typography**: Plus Jakarta Sans

## Setup & Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

   > **Note**: When Supabase credentials are not configured, GameVerse automatically runs in **Demo Mode** using clearly labelled demo data in `src/lib/demo-data.ts`.

3. **Run Database Migrations**:
   Execute `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor to create all 19 tables, indexes, and Row Level Security (RLS) policies.

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
