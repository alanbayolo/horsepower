# Personal Hub — Implementation Plan

> Single-owner personal web app: saved links, shows tracker, music archive, markdown blog, and admin panel.
> Stack: Next.js 15 · Supabase · Tailwind CSS · shadcn/ui · Framer Motion · Vercel

---

## Design System (establish before writing any UI)

### Tokens

```css
/* globals.css */
--background: #0a0a0a;
--surface:     #111111;
--surface-2:   #1a1a1a;
--border:      #262626;
--border-muted:#1c1c1c;
--text:        #ededed;
--text-muted:  #737373;
--text-faint:  #404040;
--accent:      #ededed;   /* pure white accent, used sparingly */
```

### Typography

- **Display / headings:** Geist Mono (`next/font/google` or local) — all lowercase preferred
- **Body:** Inter (`next/font/google`)
- **Scale:** 12 · 14 · 16 · 20 · 28 · 40px — nothing in between

### Motion

Use Framer Motion for all transitions. Default spring: `{ type: "spring", stiffness: 300, damping: 30 }`.
Page transitions: fade + slight Y translate (8px up on enter). List items: stagger 0.04s.
Hover on cards: `scale: 1.01`, border color shift to `--border`.
Respect `prefers-reduced-motion` — wrap all animations in a `useReducedMotion` check.

### Component rules

- No rounded corners larger than `rounded-md` (6px) except modals (`rounded-lg`)
- Borders: always `1px solid var(--border)` — never thicker
- No box shadows. Depth via background color difference only.
- Buttons: ghost by default, filled only for primary destructive actions
- Inputs: `bg-surface border-border text-text placeholder:text-faint`
- No icons in nav — text labels only (Emil Kowalski style)

---

## Database Schema (Supabase / Postgres)

Run these in the Supabase SQL editor.

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Links
create table links (
  id          uuid primary key default uuid_generate_v4(),
  url         text not null,
  title       text,
  description text,
  og_image    text,
  tags        text[] default '{}',
  created_at  timestamptz default now()
);

-- Shows & Movies
create table shows (
  id          uuid primary key default uuid_generate_v4(),
  title       text not null,
  type        text check (type in ('show','movie')) default 'show',
  status      text check (status in ('watched','want_to_watch','watching')) default 'want_to_watch',
  rating      int check (rating between 1 and 10),
  notes       text,
  poster_url  text,
  tmdb_id     int,
  year        int,
  created_at  timestamptz default now()
);

-- Music
create table music (
  id          uuid primary key default uuid_generate_v4(),
  title       text not null,
  artist      text not null,
  album       text,
  year        int,
  notes       text,
  created_at  timestamptz default now()
);

-- Row-Level Security — only authenticated user can write
alter table links enable row level security;
alter table shows enable row level security;
alter table music enable row level security;

-- Public read (optional — remove if you want the whole site private)
create policy "public read links"  on links  for select using (true);
create policy "public read shows"  on shows  for select using (true);
create policy "public read music"  on music  for select using (true);

-- Authenticated write
create policy "auth write links"  on links  for all using (auth.role() = 'authenticated');
create policy "auth write shows"  on shows  for all using (auth.role() = 'authenticated');
create policy "auth write music"  on music  for all using (auth.role() = 'authenticated');
```

Blog posts are MDX files in `/content/posts/` — no DB table needed.

---

## Project Structure

```
/
├── app/
│   ├── layout.tsx              # Root layout: fonts, global nav, theme
│   ├── page.tsx                # Home — recent activity across all modules
│   ├── links/
│   │   └── page.tsx
│   ├── shows/
│   │   └── page.tsx
│   ├── music/
│   │   └── page.tsx
│   ├── blog/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   └── admin/
│       ├── layout.tsx          # Auth guard
│       ├── page.tsx            # Dashboard overview
│       ├── links/page.tsx
│       ├── shows/page.tsx
│       └── music/page.tsx
├── components/
│   ├── ui/                     # shadcn primitives (Button, Input, Dialog…)
│   ├── nav.tsx                 # Top nav: links | shows | music | blog
│   ├── link-card.tsx
│   ├── show-card.tsx
│   ├── music-row.tsx
│   └── prose.tsx               # MDX wrapper with type styles
├── content/
│   └── posts/                  # .mdx files
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # createBrowserClient
│   │   └── server.ts           # createServerClient (RSC / Server Actions)
│   ├── tmdb.ts                 # TMDB search helper
│   └── og.ts                   # OG scrape helper (called from Edge Function)
├── supabase/
│   └── functions/
│       └── scrape-og/          # Edge Function: scrape OG tags on link save
└── content/posts/              # MDX blog posts
```

---

## Phase 1 — Project Bootstrap

**Goal:** Running Next.js 15 app connected to Supabase, deployed to Vercel, with design tokens and global nav in place.

### Steps

1. **Scaffold**
   ```bash
   npx create-next-app@latest personal-hub \
     --typescript --tailwind --eslint --app --src-dir no --import-alias "@/*"
   ```

2. **Install dependencies**
   ```bash
   npm install @supabase/ssr @supabase/supabase-js framer-motion
   npx shadcn@latest init
   npx shadcn@latest add button input textarea dialog badge
   ```

3. **Environment variables** (`.env.local`)
   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   TMDB_API_KEY=
   ```

4. **Supabase clients**
   - `lib/supabase/client.ts` — `createBrowserClient` for Client Components
   - `lib/supabase/server.ts` — `createServerClient` using `cookies()` for RSC and Server Actions

5. **Global layout**
   - Apply Geist Mono + Inter via `next/font`
   - Set `background-color: var(--background)` on `<body>`
   - Add `<Nav>` component: horizontal text links, active state via `usePathname`

6. **Auth setup**
   - Enable Email (magic link) auth in Supabase dashboard
   - Add `/admin/login` page with email input
   - Protect `/admin/*` with a middleware check (`middleware.ts`) that reads the Supabase session cookie

7. **Deploy to Vercel**
   - Connect GitHub repo, add env vars in Vercel dashboard
   - Confirm preview deploy works before moving to Phase 2

---

## Phase 2 — Links Module (build this first)

**Goal:** Save a URL → auto-fetch OG data → display in a clean grid with title, description, image preview, and tags.

### Supabase Edge Function: `scrape-og`

Create at `supabase/functions/scrape-og/index.ts`:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

serve(async (req) => {
  const { url } = await req.json()
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } })
  const html = await res.text()

  const get = (prop: string) =>
    html.match(new RegExp(`<meta[^>]*property=["']${prop}["'][^>]*content=["']([^"']+)["']`, "i"))?.[1] ||
    html.match(new RegExp(`<meta[^>]*content=["']([^"']+)["'][^>]*property=["']${prop}["']`, "i"))?.[1] || ""

  const title       = get("og:title")       || html.match(/<title>([^<]+)<\/title>/i)?.[1] || ""
  const description = get("og:description") || ""
  const og_image    = get("og:image")       || ""

  return new Response(JSON.stringify({ title, description, og_image }), {
    headers: { "Content-Type": "application/json" },
  })
})
```

Deploy: `supabase functions deploy scrape-og`

### Server Action: `addLink`

```typescript
// app/admin/links/actions.ts
"use server"
import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function addLink(formData: FormData) {
  const url = formData.get("url") as string
  const supabase = createServerClient()

  // Call edge function to get OG data
  const ogRes = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/scrape-og`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ url }),
  })
  const og = await ogRes.json()

  await supabase.from("links").insert({
    url,
    title:       formData.get("title")       || og.title,
    description: formData.get("description") || og.description,
    og_image:    og.og_image,
    tags:        (formData.get("tags") as string)?.split(",").map(t => t.trim()).filter(Boolean) || [],
  })

  revalidatePath("/links")
  revalidatePath("/admin/links")
}
```

### Public Links Page

```typescript
// app/links/page.tsx
import { createServerClient } from "@/lib/supabase/server"
import { LinkCard } from "@/components/link-card"

export default async function LinksPage() {
  const supabase = createServerClient()
  const { data: links } = await supabase
    .from("links")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="font-mono text-2xl mb-10 text-text-muted">links</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {links?.map(link => <LinkCard key={link.id} link={link} />)}
      </div>
    </main>
  )
}
```

### `<LinkCard>` Component

- Container: `border border-border bg-surface hover:bg-surface-2 transition-colors rounded-md p-4`
- OG image: `aspect-video object-cover rounded-sm mb-3` — if no image, show a muted placeholder with the domain
- Title: 14px medium
- Description: 12px text-muted, 2-line clamp
- Domain badge: 11px monospace, bottom of card
- Tags: small pill badges using `--surface-2` background
- Wrap in Framer Motion `<motion.div>` with stagger from parent

---

## Phase 3 — Shows & Movies Module

### TMDB Helper

```typescript
// lib/tmdb.ts
const BASE = "https://api.themoviedb.org/3"
const KEY  = process.env.TMDB_API_KEY

export async function searchTMDB(query: string, type: "movie" | "tv") {
  const res = await fetch(`${BASE}/search/${type}?query=${encodeURIComponent(query)}&api_key=${KEY}`)
  const data = await res.json()
  return data.results?.slice(0, 5).map((r: any) => ({
    tmdb_id:    r.id,
    title:      r.title || r.name,
    year:       (r.release_date || r.first_air_date)?.slice(0, 4),
    poster_url: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : null,
  }))
}
```

### Admin: Add Show Flow

1. Text input triggers debounced TMDB search (Server Action or API route)
2. Results appear as a small dropdown — click to pre-fill form fields
3. Fields: title, type (show/movie), status (want to watch / watching / watched), rating (1–10 star picker), notes (textarea)
4. Manual override available for all auto-filled fields

### Public Shows Page

Two sections separated by a thin border:
- **Watched** — grid of poster cards with rating overlay
- **Want to watch** — minimal list, no posters required

Rating display: show as `7/10` in monospace, not stars (cleaner at small size).
Filter bar: All · Shows · Movies (text toggles, no icons).

---

## Phase 4 — Music Archive

No external API needed. Pure manual entry.

### Admin: Add Song Form

Fields: title · artist · album (optional) · year (optional) · notes (optional)

### Public Music Page

Simple table layout — works better than cards for dense data:

```
artist          title              album            year
─────────────────────────────────────────────────────────
Floating Points  LesAlpx           Elaenia           2015
Four Tet         Baby              There Is Love...  2010
```

Columns: artist (bold) · title · album (muted) · year (mono, muted)
Hover: row highlight only, no click action needed unless you want to expand notes
Sort by: date added (default) · artist · year

---

## Phase 5 — Blog

### MDX Setup

```bash
npm install next-mdx-remote gray-matter reading-time
```

### Post Frontmatter Convention

```mdx
---
title: "My first post"
date: "2025-06-22"
description: "A short description for the index."
tags: ["design", "dev"]
---

Content here...
```

### Blog Index Page

Chronological list. Each entry:
- Date in monospace (`Jun 22, 2025`) — muted, left column
- Title — right column, links to post
- No excerpts, no images on index (clean, fast)

### Post Page

`<Prose>` component applies type styles to MDX output:
- h1: 28px Geist Mono
- h2: 20px Geist Mono with top margin
- p: 16px Inter, `leading-relaxed`, max-width 65ch
- code: `bg-surface-2 rounded px-1 font-mono text-sm`
- pre: `bg-surface border border-border rounded-md p-4 overflow-x-auto`
- a: underline, hover color shift

Syntax highlighting: `rehype-pretty-code` with a custom dark theme matching your palette.

---

## Phase 6 — Admin Panel

### Layout

Route: `/admin/*` — protected by middleware session check.
Sidebar nav: Links · Shows · Music (vertical text list, same design language as public nav).
No dashboard stats needed — keep it functional, not pretty.

### Add Forms (per module)

Each module's admin page has:
- A compact add form at the top (collapsed by default, expands on "+" button click)
- A simple list of existing entries below with inline delete
- Edit via clicking an entry → opens a `<Dialog>` with pre-filled form

### Quick-add UX priorities

- **Links:** Paste URL → hit Enter → OG auto-fetches → fields populate → confirm. Total: ~3 keystrokes.
- **Shows:** Type title → select from TMDB dropdown → set status → save. One tab stop per field.
- **Music:** All manual, 5 fields, tab through and save.

### Delete confirmation

Use a `<Dialog>` confirm, not `window.confirm`. Show the item title in the dialog.

---

## Phase 7 — Polish & Motion

Apply these across all pages once content is working:

### Page transitions

```typescript
// components/page-transition.tsx
"use client"
import { motion } from "framer-motion"

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </motion.div>
  )
}
```

Wrap each page's `<main>` in `<PageTransition>`.

### List stagger

```typescript
const container = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } }
const item      = { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }

<motion.ul variants={container} initial="hidden" animate="show">
  {items.map(i => <motion.li key={i.id} variants={item}>…</motion.li>)}
</motion.ul>
```

### Reduced motion

```typescript
import { useReducedMotion } from "framer-motion"
const reduce = useReducedMotion()
// Pass reduce ? {} : animationProps to motion components
```

---

## Deployment Checklist

- [ ] All env vars set in Vercel dashboard
- [ ] Supabase Edge Function deployed (`supabase functions deploy scrape-og`)
- [ ] RLS policies verified (test with anon key — should be read-only)
- [ ] Magic link auth tested end-to-end
- [ ] `middleware.ts` redirects `/admin/*` to `/admin/login` when unauthenticated
- [ ] `og:image` fallback works when scrape returns empty
- [ ] `next.config.ts` image domains include `image.tmdb.org` and `supabase.co`
- [ ] MDX parsing tested with code blocks and frontmatter
- [ ] `prefers-reduced-motion` tested (disable animations in OS settings)

---

## Reference Links

- Next.js 15 docs: https://nextjs.org/docs
- Supabase SSR guide: https://supabase.com/docs/guides/auth/server-side/nextjs
- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- TMDB API: https://developer.themoviedb.org/docs
- shadcn/ui: https://ui.shadcn.com
- Framer Motion: https://www.framer.com/motion
- next-mdx-remote: https://github.com/hashicorp/next-mdx-remote
- rehype-pretty-code: https://rehype-pretty-code.netlify.app