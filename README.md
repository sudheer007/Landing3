# graycommit.com

The marketing site for Graycommit. The homepage is about making the AI subscription people already have earn them money: six jobs that businesses already pay well for (ads, posts, sales pages, emails, books and bids, none needing code), each with a free playbook, and an offer builder that writes the first message to a buyer. The product section sells **Graycommit Go**, a stock research app for Indian and US stocks (web app at `markets.graycommit.com`, Android app `com.graycommit.markets`). Next.js 15 (App Router), Tailwind.

## Run

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npx tsc --noEmit   # type check only
npm test           # offer builder sums and messages, light shapes, sign-up link tracking
```

Node 24 (see `engines` in `package.json`). `npm run lint` needs an ESLint config, which this repo doesn't have yet.

## Rules for every change (not negotiable)

Graycommit is **not registered with SEBI** as an investment adviser or research analyst. The site sells data and research tools only.

- Never say or imply buy, sell or hold; Strong Buy or Strong Sell; our own target prices or stop-losses; signals; "AI Picks", "top picks" or "best stocks"; market-direction calls; guaranteed returns; or a track record of picks.
- Every page shows the SEBI disclaimer (it's in the footer). The pricing cards and each sign-up CTA also show it. The text lives in one place: `SEBI_DISCLAIMER` in `src/lib/site.ts`, used through `src/components/sebi-disclaimer.tsx`.
- The playbooks never promise or estimate earnings, and none of them sells stock research or investment advice. Each says why its job pays well (`why`), never how much. The offer builder only does arithmetic on figures the visitor types, and the coins on the level cards are an illustration: keep both labels. Never present Graycommit Go as a way to make money.
- No made-up numbers, customers, ratings or certifications. Every product claim must be true of the shipped app. App illustrations are schematic (grey bars, not values) until real screenshots replace them.
- Prices (₹499 a month, ₹2,499 a year) live in `PRICES` in `src/lib/site.ts`. Changing a price or adding an offer needs Chairman approval.
- Pro is sold as **Portfolio Watch**. The Pro list in `src/app/pricing/page.tsx` must match the app's paywall list word for word and in order (ScanG-Prod `backend-v2/plan_features.py`, served at `/api/payments/plans`). Portfolio Watch alerts run once a day after the market closes and appear in the app only: never call them real-time, push or email.

## Where things are

| What | File |
| --- | --- |
| Sign-up URL, Play link, contact email, disclaimer, prices | `src/lib/site.ts` |
| Pricing FAQ (the first five also feed the FAQPage JSON-LD, word for word) | `src/lib/faq.ts` |
| Site title, meta tags, Organization JSON-LD | `src/app/layout.tsx` |
| Homepage | `src/app/page.tsx` |
| Scroll story: the picture that stays while the scenes scroll past | `src/components/light-stage.tsx` |
| Playbooks: text for the homepage, `/playbooks/<slug>` and the offer builder | `src/lib/playbooks.ts` |
| Offer builder, its sums and messages | `src/components/offer-builder.tsx`, `src/lib/offers.ts` |
| The four levels | `src/components/levels.tsx` |
| Graycommit Go page / pricing | `src/app/products/graycommit-go/page.tsx`, `src/app/pricing/page.tsx` |
| AI-crawler summary, sitemap, robots | `public/llms.txt`, `public/sitemap.xml`, `public/robots.txt` |
| Retired pages | redirected home in `next.config.ts`. The B2B sales source is deleted; the form-filling agent, DeepSearch and security sources are kept |

## Look and motion

- **Colour has a job.** Blue is the AI working. Warm (peach, coral) is what somebody pays for, and the buttons that lead there. The palette is in `tailwind.config.ts`.
- **The light field** (`src/lib/particles`) is our own WebGL: `shapes.ts` makes each shape as a list of points, `engine.ts` draws them and moves them from one shape to the next, `use-light.ts` runs it on a canvas. It uses no libraries, stops when it's off screen, and draws less on slow devices. To add a playbook, give it a `shape`; to add a shape, draw it in `shapes.ts`.
- **Loading on scroll** is `<Reveal>` in `src/components/reveal.tsx`, plus scroll-driven CSS in `globals.css`. The words are always in the HTML, so search engines, screen readers and visitors without JavaScript get the whole page.
- **Motion is optional.** Every page follows the device's reduced-motion setting, and the scroll story has a pause button.
- Don't change the logo (`public/logo.png`) or the wordmark.

Nothing merges to `main` or deploys without the Chairman's approval.
