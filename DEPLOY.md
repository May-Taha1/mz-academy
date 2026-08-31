# Publishing MZ Academy

## Recommended: Vercel

Next.js is built by Vercel, so deployment is essentially zero-configuration.

### Steps

1. **Put the code on GitHub** (private repo is fine)
   ```bash
   cd "C:\Users\aaa\Desktop\mz-ai-academy"
   git init
   git add .
   git commit -m "MZ Academy"
   ```
   Create an empty repo on github.com, then follow its "push an existing repository" commands.

2. **Import into Vercel** — sign in at vercel.com with GitHub, click **Add New → Project**, pick the repo. Framework is auto-detected as Next.js; leave every build setting at its default.

3. **Add the environment variables** (Settings → Environment Variables). Without the first two the site builds but cannot reach the database:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://xyobkipdeyovupdnllgk.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon key from `.env.local` |
   | `NEXT_PUBLIC_SPLINE_SCENE` | the `.splinecode` URL from `.env.local` (optional — omit and the sign-in page falls back to its built-in animation) |

   Copy the exact values straight from your local `.env.local` file — do not retype them.

4. **Deploy.** You get a live URL like `mz-academy.vercel.app`. Add a custom domain later under Settings → Domains.

5. **In Supabase** → Authentication → URL Configuration, set **Site URL** to the live URL and add it to **Redirect URLs**. This makes password-reset and confirmation emails point at the real site instead of localhost.

### Cost
Vercel's **Hobby** tier is free and easily handles ~100 teachers. Note its terms restrict it to non-commercial use — for an institutional platform, **Pro at $20/month** is the compliant tier. Start on Hobby to test; upgrade before wide rollout.

---

## Alternatives

| Platform | Free tier | Notes |
|---|---|---|
| **Cloudflare Pages** | Very generous, commercial use allowed on free | Best free option; Next.js needs the `@cloudflare/next-on-pages` adapter |
| **Netlify** | 100 GB bandwidth/month | Solid Next.js support, similar flow to Vercel |
| **Render** | Free tier available | Free instances sleep when idle — first visit is slow |

For the least friction, use Vercel. For the lowest cost with commercial terms, use Cloudflare Pages.

---

## Can you edit while it is published?

**Yes — this is the important part.** All content lives in Supabase, not in the code:

- **Adding courses, materials, quizzes, users, assignments, approving certificates** → done through the Admin Panel on the live site. Changes appear immediately for everyone. **No redeploy.**
- **Editing data directly in Supabase** (Table Editor) → also live immediately.
- **Only design or feature changes to the code** require a redeploy — and that is just a `git push`, which Vercel rebuilds automatically in about a minute.

---

## Supabase limits to watch

Currently on the **free** plan:

- **500 MB database** — fine; this data is small.
- **1 GB file storage** — the real constraint. Video files are large. Keep hosting videos on YouTube (unlisted) and paste the link, and reserve uploads for PPTs, PDFs and images. Uploaded external certificates are small.
- **50,000 monthly active users** — far beyond ~100 teachers.
- **⚠️ Free projects pause after 7 days of no activity.** A paused project makes the site fail to log in until you un-pause it from the dashboard. If the platform is used seasonally (e.g. quiet over a school break), this will bite. **Supabase Pro ($25/month) removes pausing** and raises storage to 100 GB.

**Realistic budget for a live rollout:** $20 (Vercel Pro) + $25 (Supabase Pro) = **$45/month**. Or $0–25/month if you use Cloudflare Pages and accept the pause behaviour on Supabase free.

---

## Before going live — checklist

- [ ] Enable **leaked password protection**: Supabase → Authentication → Policies
- [ ] Decide on email confirmation: Supabase → Authentication → Providers → Email. If **enabled**, teachers must click a link in their inbox before their first sign-in; if **disabled**, they can sign in immediately after setting a password.
- [ ] Set **Site URL** and **Redirect URLs** to the production domain
- [ ] Test the full flow once on the live URL: register → enroll → watch → quiz → certificate
- [ ] Consider removing the `test1@test.com` account from the roster
