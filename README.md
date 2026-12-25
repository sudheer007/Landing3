# graycommit.com

The marketing site for Graycommit. The homepage is about the AI subscription people already pay for, ChatGPT or Claude or another, that mostly sits idle. Graycommit puts it to work on two things businesses pay for every month: **content** first, then **ads**. The page tells it with the scroll instead of describing it: a giant robot sits in front of the moon while three monthly payments go by, it gets a job and turns one conversation into twenty posts, then another and turns one sentence into twenty ads, and in the fourth month the visitor is the one who gets paid. Then the visitor puts their own AI to work with a ready-made job to paste, a free playbook for each, and a first message to a client. The product section sells **Graycommit Go**, a stock research app for Indian and US stocks (web app at `markets.graycommit.com`, Android app `com.graycommit.markets`). Next.js 15 (App Router), Tailwind.

## Run

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npx tsc --noEmit   # type check only
npm test           # offer builder sums and messages, the story's order and pictures, sign-up link tracking
```

Node 24 (see `engines` in `package.json`). `npm run lint` needs an ESLint config, which this repo doesn't have yet.

## Rules for every change (not negotiable)

Graycommit is **not registered with SEBI** as an investment adviser or research analyst. The site sells data and research tools only.

- Never say or imply buy, sell or hold; Strong Buy or Strong Sell; our own target prices or stop-losses; signals; "AI Picks", "top picks" or "best stocks"; market-direction calls; guaranteed returns; or a track record of picks.
- Every page shows the SEBI disclaimer (it's in the footer). The pricing cards and each sign-up CTA also show it. The text lives in one place: `SEBI_DISCLAIMER` in `src/lib/site.ts`, used through `src/components/sebi-disclaimer.tsx`.
- The playbooks never promise or estimate earnings, and none of them sells stock research or investment advice. Each says why its job pays well (`why`), never how much. The offer builder only does arithmetic on figures the visitor types: keep its two notes. Never present Graycommit Go as a way to make money.
- "April. You got paid." in the homepage story is made up and never gets an amount, a client or a number of jobs. The note at the foot of the story (`.stage-note`, "no income promises") stays on screen with it.
- ChatGPT, Claude and Gemini are named in plain text only: no logos, and nothing that suggests a partnership. The page says Graycommit isn't connected to OpenAI, Anthropic or Google, and never asks for anyone's login.
- No made-up numbers, customers, ratings or certifications. The one exception is the perfume, its founder and the ads for a gym and a café, which are examples and say so on the page: never give them results, and never swap in a real brand. Every product claim must be true of the shipped app. App illustrations are schematic (grey bars, not values) until real screenshots replace them.
- Prices (₹499 a month, ₹2,499 a year) live in `PRICES` in `src/lib/site.ts`. Changing a price or adding an offer needs Chairman approval.
- Pro is sold as **Portfolio Watch**. The Pro list in `src/app/pricing/page.tsx` must match the app's paywall list word for word and in order (ScanG-Prod `backend-v2/plan_features.py`, served at `/api/payments/plans`). Portfolio Watch alerts run once a day after the market closes and appear in the app only: never call them real-time, push or email.

## Where things are

| What | File |
| --- | --- |
| Sign-up URL, Play link, contact email, disclaimer, prices | `src/lib/site.ts` |
| Pricing FAQ (the first five also feed the FAQPage JSON-LD, word for word) | `src/lib/faq.ts` |
| Site title, meta tags, Organization JSON-LD | `src/app/layout.tsx` |
| Homepage | `src/app/page.tsx` |
| The scroll story: page, timeline, motion, film, styles | `story.tsx`, `beats.ts`, `conduct.ts`, `film.ts`, `story.css` in `src/components/story` |
| The robot standing still, and where its cursor is in every frame | `robot.tsx`, `cursor.json` in `src/components/story` |
| "Put yours to work": the job to paste, and the AIs it opens | `src/components/launcher.tsx`, `src/lib/ais.ts` |
| The example: twenty ads and twenty posts for a made-up perfume | `src/lib/example.ts` |
| "Change a word": the sentence, its 24 pictures and their lines | `src/components/change-a-word.tsx`, `src/lib/scenes.ts` |
| The pictures, and the scripts that make them | `public/film`, `film/` |
| Playbooks: text for the homepage, `/playbooks/<slug>` and the offer builder | `src/lib/playbooks.ts` |
| Offer builder, its sums and messages | `src/components/offer-builder.tsx`, `src/lib/offers.ts` |
| Graycommit Go page / pricing | `src/app/products/graycommit-go/page.tsx`, `src/app/pricing/page.tsx` |
| AI-crawler summary, sitemap, robots | `public/llms.txt`, `public/sitemap.xml`, `public/robots.txt` |
| Retired pages | redirected home in `next.config.ts`. The B2B sales source is deleted; the form-filling agent, DeepSearch and security sources are kept |

## Look and motion

- **Black, white and the greys between.** The only colour on the site is the logo's. The values are in `globals.css`. `.light` is the one white panel, for the thing to look at first.
- **The robot is the visitor's AI.** Its face is a text cursor that blinks while it has nothing to do. The film leaves the cursor out and the page draws it, so it can blink.
- **The box is your part.** What you type, hand over and send is always in the same dark box (`.box`), and what comes out is above it.
- **Content comes before ads**, everywhere.
- **The pictures** in `public/film` are 3D scenes, rendered in black and white by the scripts in `film/` (see `film/README.md`). Every one fades to black at its edges, so it has none on the page. Put new ones on black too.
- **The scroll runs the story.** `film.ts` plays the numbered frames and `conduct.ts` works out every scene from how far the page has scrolled, so it runs both ways and stops when the reader does. When things happen is in `T` in `beats.ts`.
- **It's an ordinary page first.** Without JavaScript or room (`LIVE_QUERY`), and for anyone who asks their device for less motion, the same scenes stand still, one after another. Only `.live` pins them.
- The example ads speak in Gloock, and nothing else does.
- Lines that draw themselves are `<Reveal>` in `src/components/reveal.tsx` with `.rule` on each item. The words are always there. Titles that arrive word by word are `<Headline>`; `.drift` and `.loom` move pictures and boxes with the scroll. All three stand still in browsers without scroll-driven animations.
- Don't change the logo (`public/logo.png`) or the wordmark.

Nothing merges to `main` or deploys without the Chairman's approval.
