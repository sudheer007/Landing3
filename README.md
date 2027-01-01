# graycommit.com

The marketing site for **Graycommit Go**, a stock research app for Indian and US stocks (web app at `markets.graycommit.com`, Android app `com.graycommit.markets`). Next.js 15 (App Router), Tailwind.

## Run

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npx tsc --noEmit   # type check only
```

Node 24 (see `engines` in `package.json`). `npm run lint` needs an ESLint config, which this repo doesn't have yet.

## Rules for every change (not negotiable)

Graycommit is **not registered with SEBI** as an investment adviser or research analyst. The site sells data and research tools only.

- Never say or imply buy, sell or hold; Strong Buy or Strong Sell; our own target prices or stop-losses; signals; "AI Picks", "top picks" or "best stocks"; market-direction calls; guaranteed returns; or a track record of picks.
- Every page shows the SEBI disclaimer (it's in the footer). The pricing cards and each sign-up CTA also show it. The text lives in one place: `SEBI_DISCLAIMER` in `src/lib/site.ts`, used through `src/components/sebi-disclaimer.tsx`.
- No made-up numbers, customers, ratings or certifications. Every product claim must be true of the shipped app. App illustrations are schematic (grey bars, not values) until real screenshots replace them.
- Prices (₹499 a month, ₹2,499 a year) live in `PRICES` in `src/lib/site.ts`. Changing a price or adding an offer needs Chairman approval.
- Pro is sold as **Portfolio Watch**. The Pro list in `src/app/pricing/page.tsx` must match the app's paywall list word for word and in order (ScanG-Prod `backend-v2/plan_features.py`, served at `/api/payments/plans`). Portfolio Watch alerts run once a day after the market closes and appear in the app only: never call them real-time, push or email.

## Where things are

| What | File |
| --- | --- |
| Sign-up URL, Play link, contact email, disclaimer, prices | `src/lib/site.ts` |
| Pricing FAQ (the first five also feed the FAQPage JSON-LD, word for word) | `src/lib/faq.ts` |
| Title, meta tags, JSON-LD | `src/app/layout.tsx` |
| Homepage: "Your own quant firm", a drawn floor of AI agents that works one question about a sample of money (static page; the floor is a drawing and the page says so; the sums use the world model; not in the app; carries its own copy of the disclaimer and the site links) | `public/firm/`, shown at `/` by a rewrite in `next.config.ts`; sums and words tested in `tests/firm.test.js` |
| The homepage before it (31 Dec 2026 to 1 Jan 2027): one simulated world, 2027 to 2050. Kept, not shown | `public/world/`; sums tested in `tests/world.test.js` |
| The app page (the homepage until 31 Dec 2026) / pricing | `src/app/product/page.tsx`, `src/app/pricing/page.tsx` |
| AI-crawler summary, sitemap, robots | `public/llms.txt`, `public/sitemap.xml`, `public/robots.txt` |
| Retired pages (old products and the old sales business) | redirected home in `next.config.ts`; their source is kept until the Chairman decides to delete it |

Nothing merges to `main` or deploys without the Chairman's approval.
