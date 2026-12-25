# graycommit.com

The marketing site for Graycommit. The homepage is about making the AI subscription people already have earn them money, with two jobs businesses already pay well for: **ads** and **content**. Each has a free playbook, and an offer builder writes the first message to a buyer. The homepage shows the work instead of describing it: one blue pen sells itself in five full-screen ads, those become a wall of twenty, the wall turns into a month of posts, and at the end the pen signs the message. The product section sells **Graycommit Go**, a stock research app for Indian and US stocks (web app at `markets.graycommit.com`, Android app `com.graycommit.markets`). Next.js 15 (App Router), Tailwind.

## Run

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npx tsc --noEmit   # type check only
npm test           # offer builder sums and messages, the example, the pen's lines, sign-up link tracking
```

Node 24 (see `engines` in `package.json`). `npm run lint` needs an ESLint config, which this repo doesn't have yet.

## Rules for every change (not negotiable)

Graycommit is **not registered with SEBI** as an investment adviser or research analyst. The site sells data and research tools only.

- Never say or imply buy, sell or hold; Strong Buy or Strong Sell; our own target prices or stop-losses; signals; "AI Picks", "top picks" or "best stocks"; market-direction calls; guaranteed returns; or a track record of picks.
- Every page shows the SEBI disclaimer (it's in the footer). The pricing cards and each sign-up CTA also show it. The text lives in one place: `SEBI_DISCLAIMER` in `src/lib/site.ts`, used through `src/components/sebi-disclaimer.tsx`.
- The playbooks never promise or estimate earnings, and none of them sells stock research or investment advice. Each says why its job pays well (`why`), never how much. The offer builder only does arithmetic on figures the visitor types: keep its two notes. Never present Graycommit Go as a way to make money.
- No made-up numbers, customers, ratings or certifications. The one exception is the pen, its brand and its founder, which are an example and say so on the page: never give them results, and never swap in a real brand. Every product claim must be true of the shipped app. App illustrations are schematic (grey bars, not values) until real screenshots replace them.
- Prices (₹499 a month, ₹2,499 a year) live in `PRICES` in `src/lib/site.ts`. Changing a price or adding an offer needs Chairman approval.
- Pro is sold as **Portfolio Watch**. The Pro list in `src/app/pricing/page.tsx` must match the app's paywall list word for word and in order (ScanG-Prod `backend-v2/plan_features.py`, served at `/api/payments/plans`). Portfolio Watch alerts run once a day after the market closes and appear in the app only: never call them real-time, push or email.

## Where things are

| What | File |
| --- | --- |
| Sign-up URL, Play link, contact email, disclaimer, prices | `src/lib/site.ts` |
| Pricing FAQ (the first five also feed the FAQPage JSON-LD, word for word) | `src/lib/faq.ts` |
| Site title, meta tags, Organization JSON-LD | `src/app/layout.tsx` |
| Homepage | `src/app/page.tsx` |
| The scroll story: page, timeline, motion, styles | `story.tsx`, `beats.ts`, `conduct.ts`, `story.css` in `src/components/story` |
| The example: twenty ads and twenty posts for a made-up pen | `src/lib/example.ts` |
| The pen: its shape, how it's drawn, the lines it writes | `src/lib/pen` |
| Playbooks: text for the homepage, `/playbooks/<slug>` and the offer builder | `src/lib/playbooks.ts` |
| Offer builder, its sums and messages | `src/components/offer-builder.tsx`, `src/lib/offers.ts` |
| Graycommit Go page / pricing | `src/app/products/graycommit-go/page.tsx`, `src/app/pricing/page.tsx` |
| AI-crawler summary, sitemap, robots | `public/llms.txt`, `public/sitemap.xml`, `public/robots.txt` |
| Retired pages | redirected home in `next.config.ts`. The B2B sales source is deleted; the form-filling agent, DeepSearch and security sources are kept |

## Look and motion

- **One ink.** The site is white paper and one blue ink (`--ink` in `globals.css`), the colour of the pen. Other colours belong to the example ads (`.world-*` in `story.css`). A section changes ground with `.on-ink`, `.night` or `.sheet`, and everything inside it follows.
- **The pen** (`src/lib/pen`) is our own WebGL, with no libraries: `model.ts` is its shape, `draw.ts` the light and the shadow, `pose.ts` where it can lie, `ink.ts` the lines it writes. `public/pen/pen.webp` is a picture of the same pen, for small ads and for when nothing can move.
- **The scroll runs the story.** `conduct.ts` works out every scene from how far the page has scrolled, so it runs both ways and stops when the reader does. When things happen is in `T` in `beats.ts`; where the pen goes is measured from the page, so changing the words moves the pen too.
- **It's an ordinary page first.** Without JavaScript, WebGL or room (`LIVE_QUERY`), and for anyone who asks their device for less motion, the same scenes stand still, one after another. Only `.live` pins them.
- Lines that draw themselves are `<Reveal>` in `src/components/reveal.tsx` with `.rule` on each item. The words are always there.
- Don't change the logo (`public/logo.png`) or the wordmark.

Nothing merges to `main` or deploys without the Chairman's approval.
