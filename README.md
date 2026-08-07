# مركز منال الجمال — Beauty Journal

مجلة أخبار التجميل والعناية بالبشرة، مع موقع مركز منال الجمال في طرابلس، ليبيا.

A bilingual-ready (currently Arabic RTL) news magazine and clinic site built with
Next.js 15, TypeScript and Tailwind CSS.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase keys
npm run dev
```

Open <http://localhost:3000>.

The site runs **without** Supabase configured — it falls back to the seed
content in `src/data/`, so `npm run build` and local development always work.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | for live data | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | for live data | Public anon key (safe in the browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | seeding only | **Server-side only.** Bypasses row level security |
| `NEXT_PUBLIC_BASE_URL` | production | Canonical origin, e.g. `https://manalaljamal.com` |

`NEXT_PUBLIC_BASE_URL` drives canonical URLs, the sitemap, RSS and structured
data — set it in production or those will point at the default domain.

## Database setup

Run the migrations in `supabase/migrations/` in filename order (Supabase CLI, or
paste into the SQL editor). Then seed the articles:

```bash
npm run seed:articles
```

To grant someone access to `/admin`, create the user in Supabase Auth and add a
row to `admin_users`:

```sql
INSERT INTO public.admin_users (user_id, role)
VALUES ('<auth-user-uuid>', 'admin');
```

Access control lives in row level security, not in the UI — a signed-out visitor
cannot read bookings even by calling the API directly.

## Structure

```
src/
  app/
    news/                 magazine index, article pages, category pages, RSS
    admin/                dashboard + article editor (noindex)
    services/, booking/, about/, contact/, esthemax/
    sitemap.ts, robots.ts
  components/             shared UI; article-card, article-body, site chrome
  data/                   seed articles + service catalogue (offline fallback)
  lib/                    supabase clients, article/service queries, SEO helpers
supabase/migrations/      schema + row level security
```

## Publishing articles

1. Sign in at `/admin/login`.
2. Go to **إدارة المقالات** → **مقال جديد**.
3. Write the body in simplified Markdown: `##` headings, `-` lists, `>` quotes,
   `**bold**`, `[text](url)`.
4. A future publish date keeps the article hidden until then.

Article pages are statically generated and revalidate every 10 minutes, so new
posts appear without a redeploy.

## SEO

Built in: per-page canonical URLs and metadata, OpenGraph/Twitter cards,
JSON-LD (`NewsArticle`, `BeautySalon`, `WebSite`, `BreadcrumbList`, `ItemList`,
`FAQPage`), a dynamic `sitemap.xml` covering every article and service, an RSS
feed at `/news/rss.xml`, and `robots.txt` excluding `/admin`.

After deploying, submit the sitemap in
[Google Search Console](https://search.google.com/search-console).

## Commands

```bash
npm run dev            # development server
npm run build          # production build
npm run typecheck      # tsc --noEmit
npm run lint           # eslint
npm run seed:articles  # seed Supabase from src/data/articles.ts
```

## Notes

- Seed articles are editorial placeholder copy, not sourced reporting. Replace
  them with your own before launch.
- Design tokens live in `src/app/globals.css` (`--c-*` variables) and
  `tailwind.config.ts`. Both light and dark themes read from the same scale.
