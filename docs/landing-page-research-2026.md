# Landing Page Research — AutoSpark BD (2026)

Source research for the landing-page upgrade (hero → curated collection → financial
transparency → import confidence → ownership continuity). Findings were gathered from
2026 automotive dealer-web research and applied to the new home-page sections.

## 1. Research sources

| Area | Source signal | Takeaway |
| --- | --- | --- |
| Premium dealership LP design | vehiso.com dealer-design guide (2026) | Editorial typography, restrained motion, one strong mechanic per section |
| Award-style dealership LP | unicornplatform / roguedigital automotive UX reviews | Clear CTA hierarchy, trust proof near the fold, finance before trust noise |
| Car-buying configurator UX | magebit configurator patterns | Progressive disclosure, live counts, default to most common path |
| Japan → BD import | jpsheet.com / lmcautos BD import regs | 5-step path, RoRo 3–5 weeks, customs 4–7 working days, BRTA, 6–10 weeks end-to-end |
| Dealer finance communication | hireadrian.com award-winning automotive sites | Indicative calculator + hard disclaimer, down payment before tenure |

## 2. What the research recommended for AutoSpark BD

1. **Finance calculator open by default** on the landing page — visitors sizing a budget
   is the #1 intent signal on premium dealer LPs.
2. **Import transparency** placed right after trust strip — JAAI/auction sheet, duty, BRTA
   all reduce perceived risk before the CTA.
3. **Trust proof directly under the hero** — factual capability lines (showroom, service,
   sourcing, documentation), not fabricated reviews.
4. **Clear CTA hierarchy** — one primary action (browse inventory), one secondary
   (book service / finance conversation).
5. **Avoid decorative animation without purpose** — motion earns its place.

## 3. Section architecture applied to the home page

| Order | Section | Purpose | Key interaction |
| --- | --- | --- | --- |
| 01 | Car Matcher | Budget / body / fuel filter | Live count + top matches |
| 02 | Begin | Three entry cards | Inventory / import / service |
| 03 | Finance | Indicative EMI calculator | Down / tenure / rate → EMI + principal/interest split |
| 04 | Brands | Familiar names grid | Link to brand pages |
| 05 | Import | 5-step accessible tab timeline | Duration, deliverables, next step |
| 06 | Standard | Considered buy & maintain pillars | Curated / details / service |
| 07 | Ownership | Asymmetric bento (service, parts, accessories, sell, contact) | Real imagery + routes |
| 08 | Owners | Testimonials from DB | Approved, featured only |
| 09 | SparkPilot | Console-style prompt cards | `openSparkPilot(context)` |
| 10 | FAQ | Accessible accordion | 6 items + contact card |
| 11 | Visit | Showroom info + map | Details + embed |
| 12 | Next step | Final CTA | Inventory / contact |

## 4. Design decisions

- Editorial eyebrow labels (`01 / Matcher` … `০১ / শুরু` for Bengali).
- One red signal accent; hairline grids; Geist/Outfit display type.
- Light/dark themes via design tokens; English/Bengali via language context + `formatPrice`.
- Reduced-motion respected via framer-motion `useReducedMotion` + CSS media queries.
- Range inputs styled via `.as-range` (custom thumb, focus ring).
- All calculators use `calculateEMI` from `src/utils/format.ts` — no duplicated math.

## 5. Known limitations / next steps

- EMI figures are indicative (12.5% indicative rate, 40% down, 60 months default).
- Car matcher matches against curated `carSlides`; DB-driven inventory filtering stays on
  `/inventory`.
- Research doc is descriptive; metrics remain sourced from project data.

> Last updated: 2026-12-01
