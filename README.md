# MZ Academy

A bilingual (English/Arabic) professional-development platform for ADNOC Schools staff — course catalogue across six categories, video/document materials, exit quizzes, certificates, and an admin panel for managing everything without touching code.

Built with [Next.js](https://nextjs.org) (App Router) and [Supabase](https://supabase.com) (auth, database, storage).

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The dev server needs the environment variables described below in `.env.local`.

## Environment variables

Create `.env.local` in the project root (never commit this file — it's git-ignored):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xyobkipdeyovupdnllgk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<the anon/publishable key from Supabase → Settings → API>

# Optional — a published Spline .splinecode scene shown on the sign-in page.
# Leave blank to fall back to the built-in animated background.
NEXT_PUBLIC_SPLINE_SCENE=
```

## Deployment

See [DEPLOY.md](./DEPLOY.md) for the full step-by-step guide to publishing on Vercel, including which environment variables to set there and the Supabase settings to update once you have a live URL.

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- Supabase (Postgres, Auth, Storage, Row-Level Security)
- Framer Motion
- react-three-fiber / drei (landing-page glass hero)
- jsPDF (certificate generation)
