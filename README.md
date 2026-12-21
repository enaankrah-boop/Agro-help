# Agrohelp — Ghana Farm Advisor

A mobile-first chat that asks a farmer 5 simple questions and recommends what to grow, raise or make, with reasons, a confidence level and first steps.

Built from the Stitch designs and the "Farm advisory chat assistant: core specification" doc.

## Run it

Needs Node.js 18.18 or newer, and PostgreSQL 13 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # engine, validation and database tests (no Postgres needed for tests)
npm run build      # production build
```

The app works without a database; it just saves on the phone. To turn on the server side:

### Set up Postgres (once)

1. In psql (Windows: Start → "SQL Shell (psql)"; Mac: `psql postgres`):
   ```sql
   CREATE USER agrohelp WITH PASSWORD 'pick-a-password';
   CREATE DATABASE agrohelp OWNER agrohelp;
   ```
2. Copy `.env.example` to `.env.local` (next to `package.json`) and fill it in:
   ```
   DATABASE_URL=postgresql://agrohelp:pick-a-password@localhost:5432/agrohelp
   SESSION_SECRET=any-long-random-text-of-at-least-32-characters
   ```
   Never commit or share this file. It is in `.gitignore`.
3. Create the tables:
   ```bash
   npm run db:migrate
   ```
4. `npm run dev`, choose **Yes, remember**, and go through the chat. To browse the data: `npm run db:studio`.

Changing the tables later: edit `src/db/schema.ts`, run `npm run db:generate` (writes a new SQL file in `drizzle/`), then `npm run db:migrate`.

Going online: create a hosted Postgres (e.g. Neon), put its connection string in your host's environment variables as `DATABASE_URL`, set a new `SESSION_SECRET`, and run `npm run db:migrate` once against it.

Open it in Chrome DevTools phone view (390px wide) to see it as farmers will.

## What's inside

```
src/
  app/
    page.tsx              Welcome + language + consent        (Stitch: welcome)
    chat/                 5-question intake, quick replies     (Stitch: chat)
    results/              Recommendation cards, Simple/Detailed (Stitch: results)
    option/[id]/          Option detail + first-steps checklist (Stitch: maize)
    expert/               Talk to an expert (referrals)        (new, same style)
    my-farm/              Saved details, plans, download/delete (Stitch: my_farm)
    check-in/[id]/        Follow-up check-in                   (Stitch: check_in)
    api/recommend/        POST endpoint, same engine, for WhatsApp/SMS later
  components/ui.tsx       Shared pieces: Bubble, ChoiceButton, MessageBar, badges, Sheet...
  config/app.config.ts    Everything per-deployment: zones, budget bands, weights, referrals
  lib/
    engine.ts             Filter → score → rank → confidence → explanation (spec Section 3)
    catalogue.ts          The options the app may recommend (SAMPLE DATA)
    intake.ts             The 5 questions and answer matching
    store.tsx             App state + consent-based saving
    speech.ts             Listen (text-to-speech) and mic (speech-to-text) where the phone supports it
  db/
    schema.ts             Tables: farmers, plans, check_ins, events
    repo.ts               Every query, always filtered by the farmer's id
  lib/session.ts          Anonymous farmer cookie (signed, httpOnly)
  lib/validation.ts       Checks everything the browser sends (zod)
  app/api/me/             GET restore · DELETE "Delete my data" · sync/ POST save
  app/api/events/         Success-measure events (spec Section 7)
drizzle/                  Generated SQL migrations (read 0000_init.sql to see the tables)
tailwind.config.ts        Design tokens copied from the Stitch design system
```

## What is stored, and when (spec Section 6)

| Farmer chose | On the phone | On the server |
| --- | --- | --- |
| Just this chat | `sessionStorage`, gone when the tab closes | Nothing |
| Yes, remember | `localStorage` | `farmers`, `plans`, `check_ins`, `events` |

- No names, phone numbers or exact GPS are collected. Location is the town the farmer typed.
- "Delete my data" deletes the farmer row; `ON DELETE CASCADE` removes everything linked to it.
- Every `events` row stores `catalogue_version`, so any advice can be traced back to the data used.

### Useful queries for the weekly review

```sql
-- Funnel: started → completed → saw options → saved a plan (last 30 days)
SELECT type, count(DISTINCT farmer_id) AS farmers
FROM events WHERE created_at > now() - interval '30 days'
GROUP BY type ORDER BY farmers DESC;

-- Which options get chosen most
SELECT enterprise_id, count(*) FROM events WHERE type = 'plan_saved' GROUP BY 1 ORDER BY 2 DESC;

-- Was the advice useful?
SELECT useful, count(*) FROM check_ins WHERE useful IS NOT NULL GROUP BY 1;
```

## How a recommendation is made

1. **Filter:** drop anything that can't work: wrong zone, needs water beyond rain, costs more than the budget, needs more land.
2. **Score** what's left on 6 factors (fit, affordability, market, time to income, risk, labour), weighted by the farmer's goal. Weights are in `app.config.ts`.
3. **Rank** and keep 3, with at most 2 of the same type and at least one low-risk option.
4. **Confidence:** Low if 2+ answers were skipped; High only if nothing was skipped and the option clearly beats the next one.
5. **Explain** from the scores. No AI invents facts. An LLM can be added later to rephrase, never to decide.

## Before any real farmer uses it

- [ ] **Agronomist review of `src/lib/catalogue.ts`.** Every entry is a draft. Fill `reviewedBy` / `reviewedOn`, then set `showSampleDataBanner: false`.
- [ ] **Referral contacts.** Add phone-verified numbers per district in `app.config.ts → referrals`. They are empty on purpose.
- [ ] **Budget bands and zones.** Confirm the ₵ ranges and town lists match reality.
- [ ] **Privacy notice and terms** reviewed for Ghana's Data Protection Act (Act 843).
- [ ] **Twi.** The picker is there, but copy is English only for now.
- [ ] **Field test** with 5 farmers on cheap Android phones.

## Notes

- **Fonts:** Andika, Atkinson Hyperlegible and Fragment Mono are self-hosted via `@fontsource`. Material Symbols load from Google, subset to the icons in use. If you add an icon, add its name to the `icon_names` list in `src/app/layout.tsx` (keep it alphabetical).
- **Voice:** Listen and mic use the browser's built-in speech features. They are hidden or fall back to typing where unsupported. Browser voices don't speak Twi.
- **Not included by design:** pesticide or medicine names and doses, exact seed rates and prices. Those must come from the extension officer, the product label, or a dated price source.
