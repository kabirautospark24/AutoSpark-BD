# Auction-Sheet Verification by Chassis Number — Provider, Pricing, and Integration Strategy

**Prepared:** 2026-12-06  
**Product:** AutoSpark BD `/auction-verification` and `/auction-verification/report/:reportId`  
**Question:** Can we sell “verify any car by chassis number” for Japanese auction cars (USS, TAA, HAA, JU, CAA, NAA, JAA, LAA, Aucnet, regional houses) at around **US$8** per report?  
**Method:** Review of the existing implementation, official provider documentation and terms, live calls against the public JP Sheet test key, and a scan of competing auction-data providers. No production credentials, paid provider calls, or live payment tests were used.

> **Confidence labels**
>
> - **VERIFIED** — confirmed by official documentation, a contract/terms page, or a reproducible local/live test.
> - **PARTIALLY VERIFIED** — evidence exists, but an account-specific behaviour, coverage claim, or contract term is still unconfirmed.
> - **UNVERIFIED** — no authoritative evidence available in this environment.
> - **PROVIDER CONFIRMATION REQUIRED** — must be confirmed in writing with the provider before it is treated as a production guarantee.

---

## 1. Executive answer

**No. The product cannot honestly verify “any car” by chassis number.** It can verify a car only when the chassis/frame number exists in a Japanese auction, dealer, salvage, or export record that the provider can query. A car that never went through a Japanese auction, a private sale, a pre-2007 vehicle, or a non-Japanese car may return **no record**. Even inside Japan, coverage is not uniform: USS records are deliberately limited, and regional/older records are thinner.

The correct customer promise is:

> “Enter a Japanese chassis/frame number and retrieve the original auction record — grade, mileage, auction house/date/lot, result, prices, equipment, inspector notes and past auction history — **where a record exists**.”

The product must also say clearly:

> “No record found does not mean the car is clean. It means no indexed auction record was found.”

### The five decisions that matter

1. **JP Sheet Business is the best Phase 1 provider for a data-only report.** It has a documented API, free chassis search, 1-credit full report, free re-open, explicit own-brand/resale permission, and volume pricing down to **US$6.00/report** at 500 credits. It is already integrated in this repo.
2. **JP Sheet’s Business API is not an image/PDF product.** The documented API returns structured data and a **photo count**, not photo URLs, not the original sheet image, and no documented damage-map object. If the product promise is “the original auction sheet image/PDF,” JP Sheet Business alone cannot deliver that automatically. You must either generate your own branded data report, manually fulfil the image, or contract an image-capable provider.
3. **At BDT 800, the product loses money.** BDT 800 is about **US$6.41** at the current rate (~BDT 124.74/US$). JP Sheet’s cheapest wholesale cost is US$6.00, and most launch-pack costs are US$7.00–7.50. After payment fees and support, BDT 800 is negative. A viable single-report price is roughly **BDT 1,200–1,500** (about US$9.60–12.00), or you must negotiate lower wholesale pricing.
4. **There is no confirmed single low-cost API that covers every listed house including full USS data and Aucnet.** JP Sheet claims broad coverage, but USS is limited; JPcenter explicitly excludes USS data from its unlimited car plan; SheetJP forbids a public “enter any chassis, pay us $8” clone; GlobalVIN requires a business contract. A true “all houses + images + resale” product needs a direct Japanese partner or a multi-provider contract.
5. **Before launch, fix five concrete issues already visible in the current integration:** price-string parsing, photo-count vs photo-URL handling, exact/close match handling, false “odometer/damage map/translation” claims, and the per-chassis reuse revenue leak.

**Production readiness verdict:** **NOT YET.** The architecture is close, but the pricing model, image/translation promise, provider coverage, and live-account validation are not yet proven.

---

## 2. What “verify any car” actually means

| Scenario | Can it verify? | Why | Confidence |
|---|---|---|---|
| Japanese auction car sold at USS/TAA/HAA/JU/CAA/NAA/JAA/LAA/Aucnet/regional house, 2007+ | Usually yes, if the record is indexed | Auction sheet exists and provider queries auction archives | **PARTIALLY VERIFIED / PROVIDER CLAIM** |
| Japanese dealer-stock car that never went to auction | Sometimes | Dealer/export listings may exist, but no inspection sheet | **VERIFIED** (provider limitation) |
| Japanese private sale or dealer-to-dealer trade with no auction | Often no | No auction sheet was ever created | **VERIFIED** (provider limitation) |
| Pre-2007 Japanese car | Hit and miss | Archives are thinner before 2007 | **VERIFIED** (provider limitation) |
| US/Canadian car with 17-character VIN | Not as an auction-sheet check | Separate VIN-history service is required | **VERIFIED** (provider limitation) |
| Car with a mistyped or partial chassis/model code | Dangerous | Provider may return a **close** match for a different car | **VERIFIED** (API contract) |
| USS car | Partial | USS limits data: sold price and photos are not supplied through the API | **VERIFIED** (official terms/docs) |
| Car that had an auction but the record is missing/lost | No | Provider cannot retrieve what it does not hold | **VERIFIED** (provider limitation) |

### Chassis number vs VIN

- Japanese cars use a **frame/chassis number** such as `NZE141-1234567`.
- A 17-character VIN is the US/Canada format. JP Sheet Business accepts a VIN string, but the data it searches is Japanese auction data. Do not sell it as a global VIN history check.
- SheetJP explicitly requires the **full Japanese frame number with a dash**, not a model code alone and not a 17-character VIN.
- A partial model code (for example `NZE141`) can produce a **close** match. That is not proof of the specific car’s identity.

---

## 3. Coverage by auction house — what is actually confirmed

Legend: **✅ claimed/covered** · **⚠️ partial or conditional** · **❓ not independently confirmed** · **❌ not offered**

| House | JP Sheet Business | SheetJP | GlobalVIN Japan | JPcenter | Carapis / TheCarApi | Direct membership |
|---|---|---|---|---|---|---|
| USS | ⚠️ claimed, but sold price/photos withheld by USS | ❓ claimed broad coverage; confirm | ⚠️ claimed (“USS, JU, TAA and others”) | ⚠️ USS **images only**, not data in VIP Cars | ⚠️ Carapis USS on request; TheCarApi lists USS | Members-only; no public API |
| TAA | ✅ claimed | ❓ | ✅ claimed | ✅ explicit | ✅ TheCarApi | Membership |
| HAA / HAA Kobe | ✅ claimed | ❓ | ❓ | ✅ explicit | ❓ | Membership |
| JU | ✅ claimed | ❓ | ✅ claimed | ✅ explicit | ❓ | Membership |
| CAA | ✅ claimed | ❓ | ❓ | ✅ explicit | ✅ TheCarApi | Membership |
| NAA | ✅ claimed | ❓ | ❓ | ⚠️ “other major” | ❓ | Membership |
| JAA | ✅ claimed | ❓ | ❓ | ✅ explicit | ❓ | Membership |
| LAA | ✅ claimed | ❓ | ❓ | ⚠️ “other major” | ❓ | Membership |
| Aucnet | ✅ claimed | ❓ | ❓ | ❓ | ✅ TheCarApi lists AUCNET | Requires Japanese company + secondhand dealer licence |
| Regional houses | ⚠️ claimed; older records hit and miss | ❓ | ❓ | ✅ “120+ auction houses” | ❌ not comprehensive | Membership/proxy |

**What this table means:** the providers make broad coverage claims, but no provider has published a house-by-house, year-by-year hit-rate audit that can be independently checked here. **Do not put “any car” or “100% coverage” in marketing.** Validate with a real sample before launch (see §11).

### Documented coverage limits

- **JP Sheet:** “Our database covers every major Japanese auction from 2007 onward”; “coverage of the major auction houses (USS, TAA, JU, HAA, AUCNET, etc.) from 2007 on is essentially complete”; “older cars are hit and miss”; “a car never sold at Japanese auction has no sheet.” **VERIFIED as provider claim.**
- **JP Sheet USS:** “USS limits its data, so you get the auction sheet and details only — no sold price and no photos.” **VERIFIED.**
- **JP Sheet records:** “Old records count… 1 credit is used and it is not refunded.” **VERIFIED.**
- **JP Sheet wrong car:** “If we deliver a report for a different chassis, tell us within 7 days. We give 1 credit back within 24 hours.” **VERIFIED.**

---

## 4. Provider landscape

### 4.1 JP Sheet Business — current integration

**Official surface:** `https://jpsheet.com/business/v1`  
**Auth:** `Authorization: Bearer <key>`; server-side only.  
**Endpoints:** `GET /search?chassis=`, `GET /report?chassis=&ref=`, `GET /report?id=<report_id>`, `GET /balance`.

| Capability | Reality | Confidence |
|---|---|---|
| Free chassis search | 0 credits; up to 300 searches/day; one call every 2 seconds | **VERIFIED** |
| Full report | 1 credit; only charged when a report is delivered; no record/timeout/error = no credit | **VERIFIED** |
| Free re-open | `GET /report?id=<report_id>` uses 0 credits | **VERIFIED** |
| Search fields | `ref`, `match` (`exact`/`close`), make, model, year, engine_cc, grade, transmission, color, result, start_price, photos (count), credits_left | **VERIFIED** by live test-key call |
| Report fields | auction_house, auction_date, lot_number, make, model, grade, year, engine_cc, mileage, transmission, color, score, equipment, start_price, final_price, result, inspector_notes, photos (count), report_id, history | **VERIFIED** by official docs + test key |
| Photo URLs / original sheet image | **Not in the documented API.** `photos` is a count. No image URL or PDF field. | **VERIFIED from docs; confirm if an undocumented dashboard/export path exists** |
| Damage map object | **Not in the documented API.** `inspector_notes` is text; no structured damage-map object. | **VERIFIED from docs; PROVIDER CONFIRMATION REQUIRED** |
| Translation | 1 credit = 3 translations, dashboard only, **not in the API** | **VERIFIED** |
| Own-brand/resale | “Show the data under your own brand — your own PDFs and links are fine.” | **VERIFIED** |
| Pricing | Single US$8; 50 credits US$7.50 each; 100 US$7.00; 250 US$6.50; 500 US$6.00 | **VERIFIED** |
| Credits | Never expire; no cash refunds; wrong-car credit back within 7 days | **VERIFIED** |
| API activation | About 24 hours; refills up to 24 hours | **VERIFIED** |
| Rate limits | 300 free searches/day; 1 call/2s; report can take up to 30s; set timeout ≥45s | **VERIFIED** |

**What this means for the product:**

- It can power a **data report**: identity, auction house/date/lot, score, mileage, result, start/final price, equipment, inspector notes, history.
- It cannot, by itself, show the **original sheet image**, a **PDF of the original sheet**, or a **panel-by-panel damage map**. You can generate your own branded PDF from the JSON, but that is a data report, not the original document.
- USS reports may have **no final price and no photos**. The UI must hide those fields, not show ¥0.
- Inspector notes are **Japanese**. Do not label them “translated” unless you actually translate them.

**Verdict:** **Best Phase 1 provider for a data-only report, because the contract is explicit about own-brand/resale and the API is already integrated.** Not sufficient alone for an “original sheet image/PDF” premium product.

---

### 4.2 SheetJP — image/PDF-capable, but public-clone restriction

**Official surface:** `https://sheetjp.com/api/v1`  
**Endpoints:** `GET /lookup?chassis=`, `POST /reports`, `GET /reports/<token>`, `GET /account`.

| Capability | Reality | Confidence |
|---|---|---|
| Free lookup | Returns `status`, `purchasable`, `matches`, summary; does not spend a credit | **VERIFIED** |
| Report | Spends 1 credit only on a **sellable strong/green match**; miss returns credit | **VERIFIED** |
| Weak match | `409 not_sellable`; wallet unchanged | **VERIFIED** |
| Report contents | `records` (grade, mileage, auction house, images), `url`, `pdf_url`, `credits_remaining` | **VERIFIED** |
| Reopen | `GET /reports/REPORT_TOKEN`; free | **VERIFIED** |
| Chassis format | Full Japanese frame with dash; not model code alone, not 17-char VIN | **VERIFIED** |
| Pricing | 50 credits US$8/find; 100 US$7.50; 250 US$7.00; no refunds on unused credits | **VERIFIED** |
| Hosted link/PDF | 90 days; a copy you save is not limited | **VERIFIED** |
| Resale | “A report you pay for may be stored, displayed, and resold under your brand.” | **VERIFIED** |
| Public clone restriction | “What you may not build: A public ‘enter any chassis, pay us $8’ page that ranks against SheetJP. That is reselling our retail product with our own data. Terms say no. We will revoke the key.” | **VERIFIED** |

**Verdict:** **Technically the closest fit for an image/PDF report, but legally risky for exactly the consumer product described here.** The API overview says resale is allowed; the blog says a public $8 clone is prohibited. Get **written approval** for the specific AutoSpark flow before integrating. If approved, it solves the image/PDF gap; if not, do not use it.

---

### 4.3 GlobalVIN Japan API — enterprise/white-label option

**Official surface:** `https://globalvin.co/japanese-api`

| Capability | Reality | Confidence |
|---|---|---|
| Chassis lookup | “Verify any Japanese domestic vehicle by its chassis (frame) number” | **PROVIDER CLAIM** |
| Coverage | “Sourced from Japanese auction houses (USS, JU, TAA and others)”; 47 prefectures; 50+ manufacturers | **PROVIDER CLAIM** |
| Data | Grades/alerts, vehicle details, auction record, market comparables, original auction sheet with photos | **PROVIDER CLAIM** |
| Access | Apply; business verification; sales contact | **VERIFIED** |
| Pricing | Developer free + pay-per-use; Business US$500 setup + US$150/mo; Enterprise US$1,750 setup + US$500/mo; per-report quote | **VERIFIED** |
| Resale/white-label | Business/Enterprise branded platform; exact resale terms require contract | **PROVIDER CONFIRMATION REQUIRED** |

**Verdict:** **The strongest candidate if you need original sheet images/photos and a white-label contract.** The per-report price is not public; it may be above the $8 retail target. Requires a sales cycle and business verification.

---

### 4.4 JPcenter — low-cost volume option, with USS gap

**Official surface:** `https://jpcenter.co`  
**Operator:** JP Mandalar Global LLC.

| Capability | Reality | Confidence |
|---|---|---|
| Coverage | 120+ auction houses; 45,000+ cars weekly; TAA, JU, HAA Kobe, CAA, JAA, Arai and other major | **PROVIDER CLAIM** |
| USS | **USS data is not included in VIP Cars**; USS images are sold separately; VIP+ bundles USS/TAA images | **VERIFIED** |
| True Report | Original auction sheet retrieval — grades, inspector notes, damage map; delivered within 6 hours | **PROVIDER CLAIM** |
| Report+ | Extended report with sales history across auctions | **PROVIDER CLAIM** |
| API | “Direct API access to auction data”; from US$188; schema/plan units not public | **PARTIALLY VERIFIED** |
| Pricing | True Report: 1 for US$13–14.95; 12 for US$89 (~US$7.42); 100 for US$480 (~US$4.80) | **VERIFIED from product page** |
| VIP Cars | Unlimited TAA/JU/HAA/CAA/JAA/Arai access from US$13/mo; USS data excluded | **VERIFIED from product page** |
| Resale | “Purchased data, reports and images are for your own use. Reselling, redistributing or scraping our data without written permission is prohibited.” | **VERIFIED** |
| Payment | Cards, PayPal, KBZ Pay; Myanmar-focused support | **VERIFIED** |

**Verdict:** **Potentially the best margin at volume (US$4.80/report at 100), but the API is opaque, USS data is missing, and resale requires written permission.** Good for a back-office/dealer workflow or a negotiated white-label; not a drop-in public consumer API without a contract.

---

### 4.5 Carcheck.jp — cheap legacy option, needs re-validation

| Capability | Reality | Confidence |
|---|---|---|
| API price | US$6/report with a 100-credit top-up | **PARTIALLY VERIFIED** (2022 provider blog) |
| Resale | “You may resell the reports for more than $6 to anyone in the world.” | **PARTIALLY VERIFIED** (2022 blog) |
| Data | ASR basic auction sheet report: basic vehicle info, mileage, photos if available, auction sheet if sold at auction, market price; ASR+ adds MLIT/history checks | **VERIFIED from consumer site** |
| Current API | No public API docs/endpoint found; must contact support | **UNVERIFIED** |
| Retail | ASR US$25; ASR+ US$45 | **VERIFIED** |

**Verdict:** **Worth a diligence call if you need a US$6 cost basis and explicit resale permission.** Do not build on it until the current API, schema, uptime, and image rights are confirmed in writing.

---

### 4.6 Carapis — data partner, not a per-chassis report API

| Capability | Reality | Confidence |
|---|---|---|
| Japan sources | Goo-net, Carsensor, USS export auctions | **VERIFIED** |
| USS | “On request — not in the live feed today”; activation 2–3 weeks; quoted per source | **VERIFIED** |
| Data | Listings, grades, condition detail; normalized schema | **VERIFIED** |
| Per-chassis auction-sheet report | Not a documented turnkey endpoint | **UNVERIFIED / not suitable** |
| Resale | Requires contract | **PROVIDER CONFIRMATION REQUIRED** |

**Verdict:** **Not a drop-in replacement for the report product.** Could support inventory/market intelligence or a future direct data partnership, but not the $8 consumer report on its own.

---

### 4.7 TheCarApi — cheap stored auction feed, not authoritative per-car verification

| Capability | Reality | Confidence |
|---|---|---|
| Japan coverage | USS, ARAI, AUCNET, BAYAUC, CAA | **VERIFIED** |
| Data | Stored offers, inspection sheets, grades, images, price history | **VERIFIED** |
| On-demand detail | “Stored details only; /api/v1/car-details does not support Japan” | **VERIFIED** |
| Pricing | Japan package around €120/mo for 200,000 requests; All Sources €270/mo | **VERIFIED (current page; confirm)** |
| Resale | Data licensing terms require contract | **PROVIDER CONFIRMATION REQUIRED** |

**Verdict:** **Good for browsing inventory or bulk market data; weak for “verify this exact chassis now.”** It is not a substitute for a live auction-sheet retrieval and does not guarantee hammer prices.

---

### 4.8 Direct auction houses — not pragmatic for launch

- **USS:** members-only B2B system; no public website/API; access through membership or proxy/export agents. **VERIFIED.**
- **Aucnet:** requires a company/branch registered in Japan and a Japanese secondhand dealer licence; data is available to approved members via SFTP. **VERIFIED.**
- **TAA/JU/HAA/CAA/regional:** membership/proxy relationships; data licensing and resale restrictions apply. **VERIFIED as industry model.**

**Verdict:** **Do not build a scraper.** The legal, anti-bot, maintenance, and data-rights risk is worse than the margin. A Japanese partner/proxy with membership and written resale rights is the only credible direct route.

---

## 5. What data you can actually put in the report

### 5.1 JP Sheet Business API fields (the current provider)

| Domain | Field | Available? | Notes |
|---|---|---|---|
| Identity | chassis | ✅ | Echo of input |
| Identity | make / model | ✅ | Search + report |
| Identity | year | ✅ | |
| Identity | trim/model grade | ✅ `grade` | Not the auction score |
| Identity | engine_cc | ✅ | Format as `1,800 cc` |
| Identity | transmission | ✅ | |
| Identity | color | ✅ | |
| Identity | body type | ❌ | Not in documented JP Sheet API; decoder may enrich |
| Auction | auction_house | ✅ report | Not in search response |
| Auction | auction_date | ✅ report | Not in search response |
| Auction | lot_number | ✅ report | Not in search response |
| Auction | result | ✅ | `sold`, `not sold`, `available` |
| Auction | start_price | ✅ | String like `800,000 YEN` or empty |
| Auction | final_price | ✅ report | String like `1,150,000 YEN` or empty; USS may omit |
| Condition | score | ✅ report | Auction condition score, e.g. `4.5` |
| Condition | mileage | ✅ report | Human-formatted string, e.g. `52 400 km` |
| Condition | inspector_notes | ✅ report | Japanese text; may be empty |
| Condition | equipment | ✅ report | Space-separated codes |
| Condition | damage map | ❌ documented API | Confirm if dashboard/consumer image exists |
| Condition | exterior/interior grade | ❌ documented API | Not in Business API field list |
| Condition | odometer_verified | ❌ | Do not claim verification |
| Media | photos | ⚠️ count only | `photos: 12`; no URLs |
| Media | original sheet image | ❌ documented API | Confirm dashboard/export path |
| Media | PDF | ❌ documented API | Generate your own from JSON |
| History | history[] | ✅ report | Every auction for the chassis, newest first |
| Provenance | report_id | ✅ report | Free re-open |
| Provenance | ref | ✅ search | Needed for paid report |
| Provenance | credits_left | ✅ | Monitor balance |

### 5.2 What the UI must not claim without evidence

- **“Odometer verified”** — JP Sheet returns mileage **as listed**, not a verified odometer. Remove or reword to “mileage recorded on the auction sheet.”
- **“Panel-by-panel damage map”** — the documented API does not return a structured damage map. Remove the locked-section promise unless an image-capable provider is added.
- **“Translated inspector notes”** — the API returns Japanese `inspector_notes`. Label as “Inspector notes (Japanese)” or add a clearly labelled machine/human translation.
- **“Original auction sheet”** — the API returns data, not the image. Call it an “auction record report” unless the image is actually delivered.
- **“Photos included”** — the API returns a count. Show “12 photos in the auction record” only; do not render an empty gallery as if photos were expected.
- **“Any car” / “100% coverage”** — factually wrong. Use “where a record exists.”

---

## 6. Unit economics at US$8 / BDT 800

**FX assumption:** US$1 ≈ BDT 124.74 (retrieved 2026-12-06). Gateway fee assumption: ~3% (confirm SSLCommerz pricing). Support/refund reserve assumption: US$0.50/report. These are planning assumptions, not provider quotes.

### 6.1 Wholesale cost per report

| Provider / pack | Cost per report | Up-front cash | Notes |
|---|---:|---:|---|
| JP Sheet 50 credits | US$7.50 | US$375 | Easiest pilot |
| JP Sheet 100 credits | US$7.00 | US$700 | |
| JP Sheet 250 credits | US$6.50 | US$1,625 | |
| JP Sheet 500 credits | US$6.00 | US$3,000 | Best JP Sheet cost |
| SheetJP 50 / 100 / 250 | US$8.00 / 7.50 / 7.00 | US$400 / 750 / 1,750 | Public-clone restriction |
| JPcenter True Report 100 | US$4.80 | US$480 | Resale permission + USS gap |
| JPcenter True Report 12 | ~US$7.42 | US$89 | |
| Carcheck 100 credits | US$6.00 | ~US$600 | Current API unconfirmed |

### 6.2 Retail price vs contribution

Contribution = revenue − wholesale − gateway fee − support/refund reserve. It excludes infrastructure, salaries, and marketing.

| Retail price | ≈ US$ | Wholesale US$6.00 | Wholesale US$6.50 | Wholesale US$7.50 | Verdict |
|---:|---:|---:|---:|---:|---|
| BDT 800 | 6.41 | **−0.28** | **−0.78** | **−1.78** | **Loss** |
| BDT 1,000 | 8.02 | +1.28 | +0.78 | **−0.22** | Thin / loss at launch pack |
| BDT 1,200 | 9.62 | +2.83 | +2.33 | +1.33 | Workable |
| BDT 1,250 | 10.02 | +3.20 | +2.70 | +1.70 | Recommended floor |
| BDT 1,500 | 12.03 | +5.17 | +4.67 | +3.67 | Healthy |

**Interpretation:**

- **BDT 800 is not viable** at any normal wholesale cost. It is below or barely above cost before fees.
- **US$8 works only at the 500-credit JP Sheet pack (US$6.00)** and even then leaves roughly **US$1.50** after fees/support — not enough for refunds, chargebacks, or support time.
- **BDT 1,200–1,500** is the realistic single-report range for a sustainable launch.
- If the market will not bear BDT 1,200+, the business needs a cheaper wholesale contract (JPcenter 100-pack at US$4.80, or a direct partner) or a dealer/pack model.

### 6.3 Recommended pricing model

| Product | Price | Cost basis | What is included |
|---|---:|---|---|
| Free chassis check | BDT 0 | JP Sheet free search | Existence, identity, auction house/date, result; no score/mileage/prices |
| Standard auction report | **BDT 1,250** (~US$10) | JP Sheet 500-pack US$6.00 | Score, mileage, auction house/date/lot, result, start/final price, equipment, history, Japanese inspector notes + machine-translation summary with disclaimer |
| Premium image/PDF report | **BDT 1,750–2,000** (~US$14–16) | Image provider US$7–8 + translation | Original sheet image/PDF, damage map, human-reviewed translation, everything in Standard |
| Dealer pack | BDT 12,000–15,000 for 10 reports | JP Sheet 500-pack or negotiated | Bulk lookup, PDF export, priority support |
| Manual/specialist search | BDT 4,000–5,000 | JP Sheet consumer manual search ~US$35–39 | Only for misses; 24–48h; refund if not found |

**Do not** advertise “US$8” in BDT at 800. If you want a US$8 headline, show the USD price and charge the BDT equivalent plus FX/fee buffer, or use it only as a limited pilot with 500-credit pricing and a strict refund cap.

---

## 7. Pragmatic implementation options

### Option A — Launch now with JP Sheet, data-only (recommended)

**What:** Keep the existing JP Sheet integration. Fix the mapping and copy issues. Sell a branded **auction record report**, not the original image. Price at BDT 1,200–1,500. Use the free search as the lead magnet. Add a manual-search upsell for misses.

**Pros:**
- Fastest path; code already exists.
- Explicit own-brand/resale permission.
- Free search + 1-credit report + free re-open is a good cost model.
- No image-provider contract needed.

**Cons:**
- No original sheet image/PDF; no structured damage map; USS price/photos missing.
- Coverage is provider-dependent; not “any car.”
- Thin margin unless priced correctly.

**Best for:** validating demand in Bangladesh within days, not weeks.

### Option B — Launch with an image/PDF provider (premium)

**What:** Contract GlobalVIN (or SheetJP/JPcenter with written approval) to get original sheet images, photos, PDF, and damage map. Use JP Sheet as a fallback/data source, or switch entirely if the per-report cost works.

**Pros:**
- Matches the “auction sheet verification” promise much more closely.
- Higher perceived value; supports BDT 1,750–2,500 pricing.
- Better differentiation from a data-only lookup.

**Cons:**
- Sales/contract cycle; business verification; unknown per-report price.
- SheetJP explicitly prohibits a public $8 clone; JPcenter prohibits resale without written permission.
- More integration work: provider abstraction, image storage/CDN, PDF generation, copyright/attribution.

**Best for:** a premium product where the customer expects the actual sheet.

### Option C — Low-cost volume via JPcenter/Carcheck + written resale rights

**What:** Negotiate written resale/API rights with JPcenter (US$4.80/report at 100) or Carcheck (US$6/report). Use them as the cost base, with JP Sheet as a fallback for USS/Aucnet/regional gaps.

**Pros:**
- Best margin at US$8–10 retail.
- JPcenter includes original sheet/damage map/photos (provider claim).
- Carcheck explicitly allowed resale in its 2022 blog.

**Cons:**
- JPcenter excludes USS data; API schema is opaque; resale needs written permission.
- Carcheck’s current API is undocumented/unconfirmed.
- Two-provider routing adds complexity and inconsistent data quality.

**Best for:** a volume business after a pilot, not the first launch.

### Option D — Direct Japanese partner / build own dataset (long-term)

**What:** Partner with a Japanese exporter/proxy that holds USS/TAA/JU/Aucnet memberships and data rights. Ingest a feed or use their API under a revenue-share/white-label agreement.

**Pros:**
- Potential moat, better coverage, better unit economics at scale.
- Control over data quality and SLAs.

**Cons:**
- Long sales cycle; Japanese entity/licence requirements; legal complexity.
- Not a quick launch.

**Best for:** 6–12 month strategy, not the next sprint.

### Option E — Scrape auction sites (not recommended)

**Why not:** terms-of-service violations, anti-bot arms race, fragile parsers, no resale rights, personal-data risk, and reputational damage. The cost of maintaining scrapers exceeds the margin at US$8.

---

## 8. Recommended architecture

### 8.1 Provider abstraction

Do not hard-code JP Sheet response shapes into the UI. Introduce a narrow provider interface:

```ts
export type AuctionProviderCapabilities = {
  search: boolean;
  fullReport: boolean;
  images: boolean;
  pdf: boolean;
  damageMap: boolean;
  history: boolean;
  ussFinalPrice: boolean;
  resaleAllowed: boolean;
};

export type AuctionProvider = {
  id: string;
  capabilities: AuctionProviderCapabilities;
  search(chassis: string): Promise<PreviewLookup>;
  fetchReport(input: {
    chassis: string;
    providerRef?: string | null;
    providerReportId?: string | null;
  }): Promise<FullReportLookup>;
  mapError(response: Response, data: unknown): ProviderError;
};
```

Then:

- `api/auction/providers/jpSheet.ts`
- `api/auction/providers/sheetJp.ts` (only after written approval)
- `api/auction/providers/globalVin.ts` (only after contract)
- `api/auction/providers/jpCenter.ts` (only after written approval)
- `api/auction/providerRegistry.ts`

The client only sees the normalized `AuctionReportDocument` in `src/lib/auction.ts`. No provider-specific field names, raw payloads, or keys.

### 8.2 Normalized domain model

Add to the report document (or a server-only companion):

| Field | Purpose |
|---|---|
| `provider` / `providerRef` / `providerReportId` | Provenance and free re-open |
| `matchType`: `exact` \| `close` \| `unknown` | Prevents wrong-car sales |
| `matchCandidates[]` | If multiple matches, let the user choose |
| `identity` | make, model, trim grade, year, engine, transmission, color, body |
| `auction` | house, date, lot, result, start/final price, currency |
| `condition` | score, mileage, inspector notes (original language), equipment |
| `damage` | structured notes/map only if provider supplies them |
| `media` | `photoCount`, `photoUrls[]`, `sheetImageUrl`, `pdfUrl` — with availability flags |
| `history[]` | Every auction, newest first, deduped by house/date/lot |
| `provenance` | source URL, retrievedAt, raw payload hash, provider version |
| `capabilities` | What was actually available for this report |
| `cost` | credits spent, US$ cost, provider request id |

### 8.3 Request flow

```
Browser
  └─ POST /api/auction/search
       ├─ validate/normalize chassis
       ├─ provider.search (free)
       ├─ evaluate matchType exact/close
       ├─ persist preview + providerRef + raw hash
       └─ return preview + reportRef + price

Browser
  └─ POST /api/auction/purchase
       ├─ read server-authoritative price
       ├─ create auction_order + generic order
       └─ create SSLCommerz session

SSLCommerz
  └─ POST /api/payment/success
       ├─ server-to-server validation
       ├─ amount + currency check (BDT)
       └─ mark order paid

Browser
  └─ GET /api/auction/report?ref=...
       ├─ if unpaid: preview + locked sections
       ├─ if paid and not fetched:
       │    ├─ claim fetch (idempotency/cooldown)
       │    ├─ provider.fetchReport (1 credit)
       │    ├─ persist raw + normalized
       │    └─ mark fetched
       └─ return full normalized report
```

### 8.4 Database additions

The existing migration `20261205000004_auction_credit_safety.sql` must be applied before deploying the new code because inserts reference `provider_report_id`.

Recommended additive tables/columns for the next phase:

```sql
-- Extend auction_reports
alter table public.auction_reports
  add column if not exists provider_payload jsonb,
  add column if not exists match_type text,
  add column if not exists provider_cost_usd numeric(10,2),
  add column if not exists credits_spent integer not null default 0,
  add column if not exists refund_status text,
  add column if not exists buyer_token text;

-- Provider request/credit ledger
create table if not exists public.auction_provider_requests (
  id bigint generated always as identity primary key,
  report_ref text references public.auction_reports(report_ref) on delete set null,
  provider text not null,
  operation text not null,              -- search | report | reopen | balance
  request_id text,
  status text not null,                 -- ok | not_found | error | rate_limited
  http_status integer,
  error_code text,
  credits_spent integer not null default 0,
  cost_usd numeric(10,2) not null default 0,
  duration_ms integer,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Per-buyer entitlement if you sell per customer rather than per chassis
create table if not exists public.auction_entitlements (
  id bigint generated always as identity primary key,
  report_ref text not null references public.auction_reports(report_ref) on delete cascade,
  tran_id text,
  email text,
  buyer_token text not null,
  granted_at timestamptz not null default now(),
  expires_at timestamptz
);
```

Apply RLS and service-role-only access, matching the existing `auction_reports` model.

### 8.5 Pricing and margin controls

- Keep the price server-authoritative; never trust the client.
- Store the price on the report at creation time; do not reprice an existing unpaid report silently.
- Add `AUCTION_REPORT_PRICE_BDT` with a **minimum floor** (for example 1,200) and a startup check that refuses to boot in production if the price is below the configured wholesale cost + fee floor.
- Track `provider_cost_usd` per report and show a daily margin dashboard.
- Add an FX buffer because wholesale is USD and retail is BDT.

### 8.6 Operations

- Poll `GET /balance` daily; alert at 20% remaining.
- Reconcile sold reports vs credits consumed; alert on mismatch.
- Alert on provider error rate, p95 report latency, and paid-fetch failures.
- Keep a manual fallback: if a paid fetch fails permanently, refund or fulfil manually.
- Use the public test key only in local/preview; never in production. The code already blocks `jps_test_key` in production.

---

## 9. Concrete issues to fix in the current code before launch

These are verified from the current implementation and the live test-key response.

### 9.1 Price parser drops formatted JPY and can show ¥0

JP Sheet returns:

```json
{ "start_price": "800,000 YEN", "final_price": "1,150,000 YEN" }
```

or `""` when the auction does not share the price. The current `optionalNumber()` uses `Number(value)`, which returns `null` for `"800,000 YEN"` and **0** for `""`. That means:
- prices silently disappear, or
- the UI can show **¥0**, falsely implying a zero/free sale.

**Fix:** parse with a regex, strip commas/spaces/currency, return `null` for empty strings, and never coerce empty to 0. Add tests for `"800,000 YEN"`, `"1,150,000 YEN"`, `""`, `0`, and numeric values.

### 9.2 `photos` is a count, not a gallery

The API returns `"photos": 12`, not an array of URLs. The current `pickPhotoUrls()` only handles arrays, so the paid photo gallery is always empty. The UI then says “the provider did not include photographs,” which is misleading.

**Fix:** treat `photos` as `photoCount`. Show “12 photos in the auction record.” Only populate `photos[]` if a provider returns actual URLs. If the product needs images, add an image-capable provider; do not scrape or hotlink.

### 9.3 `match: "close"` is not checked

The search response includes `match: "exact" | "close"`. The current code takes `matches[0]` without checking. A mistyped/partial chassis can return a close match for a **different car**, and the UI presents it as the searched chassis.

**Fix:** default to exact only. If `close`, show a “possible match — confirm identity” step with make/model/year/auction house/photo; do not sell until the user confirms. If multiple matches, show a list and use the selected `ref`. Log the match type.

### 9.4 The UI promises data the API does not provide

Current locked sections include “Odometer and auction-day mileage verification” and “Panel-by-panel damage and repair map.” The documented JP Sheet API returns mileage as listed and no structured damage map. The report also labels Japanese `inspector_notes` as a translation in some places.

**Fix:**
- “Mileage recorded on the auction sheet” (not “verified”).
- Remove or reword the damage-map section unless an image provider supplies it.
- Label inspector notes as Japanese, or add a clearly labelled translation.
- Rename “original sheet photos” to “photo count” unless URLs exist.

### 9.5 Per-chassis reuse can give the report away

`findAuctionReportByChassis()` reuses a paid report by chassis and `/api/auction/search` returns its `reportRef` and `paid: true`. A second customer who searches the same chassis can open the paid report for free. If the business model is “per customer,” this is a revenue leak. If the model is “per chassis, shareable,” it is intentional — but then the price must reflect that and the copy must say so.

**Fix:** decide explicitly:
- **Per-chassis license:** one payment unlocks the chassis report for anyone with the link; price higher; advertise sharing.
- **Per-buyer entitlement:** issue a buyer token tied to the order; do not return another buyer’s paid report; keep the provider credit cached so you do not pay twice.

### 9.6 Sandbox/test-key safety is already improved — keep it

The current code correctly prefers `VERCEL_ENV` over `NODE_ENV`, blocks `jps_test_key` in production, and disables sandbox purchases in production. Keep those guards and add a startup assertion that production cannot run with sandbox allowed.

### 9.7 Other integration gaps

- `providerGetJson` search timeout is 12s; report timeout is 45s. Keep the report timeout at ≥45s; do not retry a report while one is running.
- `history` is parsed but must be deduped and sorted newest first.
- `report_id` is stored but the free re-open path should be used before any paid fetch.
- `equipment` is a space-separated string; split and cap it.
- `mileage` may use `万km`; the parser handles it, but add tests with Japanese-formatted values.
- `grade` (trim) and `score` (auction condition) must stay separate in the UI. Do not label trim grade as “auction score.”

---

## 10. Product copy and positioning

### Recommended headline

> “Japanese Auction Record Verification — by chassis number.”

### Recommended subhead

> “Check whether a Japanese auction record exists. If it does, unlock the grade, mileage, auction house/date/lot, result, prices, equipment, inspector notes and full auction history.”

### Required disclaimers

- “Coverage is not universal. Records are available where the Japanese auction/dealer/salvage source holds them.”
- “No record found does not mean the car has no accident history. It means no indexed auction record was found.”
- “Auction grades are the inspector’s opinion, not a warranty of current condition.”
- “USS records may not include sold price or photos.”
- “Inspector notes are reproduced in Japanese unless a translation is explicitly purchased.”
- “This report is not a mechanical inspection, legal title check, or guarantee of roadworthiness.”
- “Data source: JP Sheet Business / [provider].” (JP Sheet allows own-brand use; attribution is still good practice.)

### What not to say

- “Verify any car.”
- “100% coverage.”
- “Official auction sheet” (unless you actually deliver the image).
- “Odometer verified” (unless the provider explicitly verifies it).
- “Full damage map” (unless the provider returns it).
- “Instant report” for manual/regional searches that require human retrieval.
- “Guaranteed clean” or “no accident” based on a missing record.

---

## 11. Launch validation plan

Do not call the product production-ready until these are measured with a **live, funded provider account** and a representative sample of real Bangladeshi import chassis.

### 11.1 Coverage sample

Collect 100–200 chassis numbers from actual BD dealer/import listings (with permission), stratified across:
- USS, TAA, HAA, JU, CAA, NAA, JAA, LAA, Aucnet, regional houses
- model years 2005–2025
- known no-record cars (private sales, very old cars) as controls
- sedans, SUVs, hybrids, kei cars, commercial vehicles

For each chassis, record:
- found / not found
- exact vs close
- auction house/date/lot present
- score, mileage, result, start/final price present
- inspector notes present
- photo count / image availability
- damage map availability
- latency
- credits spent / errors

### 11.2 Acceptance thresholds (proposal)

| Metric | Target |
|---|---|
| Exact-match hit rate, auction cars 2007+ | ≥ 80% (adjust after pilot) |
| Wrong-car deliveries | **0** |
| Grade + mileage + house + date completeness | ≥ 95% |
| Final price completeness (non-USS) | ≥ 90% |
| Inspector notes completeness | ≥ 70% |
| Paid fetch success on first attempt | ≥ 99% |
| p95 report latency | ≤ 30s |
| Provider error rate | < 2% |
| Refund rate | < 3% |
| Contribution margin per report | > 25% after fees/support |

If the exact-match rate is below the threshold, do not launch with a broad “any Japanese car” claim. Narrow the marketing to the houses/years that actually work, and add manual search for misses.

### 11.3 Payment and refund validation

- Run one live SSLCommerz BDT payment for a real report.
- Verify `val_id`, `tran_id`, amount, currency, and order binding.
- Verify a failed fetch does not charge twice and can be refunded.
- Verify a no-record paid scenario is refunded or not charged.
- Verify a close-match/wrong-car scenario refunds and logs the provider credit claim.

### 11.4 Security validation

- Provider key only in server env; never in `VITE_*`.
- `auction_reports` / `auction_orders` / provider logs RLS service-role-only.
- No raw provider payload or internal cost fields in the client response.
- Rate limits on search/purchase/report.
- Report pages `noindex`; no chassis data in search-engine snippets.
- Webhook signature/validation checked server-to-server.

---

## 12. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Coverage is lower than marketing claims | Refunds, trust damage | Validate sample; narrow claims; manual search upsell |
| Wrong-car close match | Serious consumer harm | Exact-only default; confirmation step; refund |
| USS missing price/photos | Customer disappointment | Conditional UI; explain before purchase |
| No original sheet image from JP Sheet API | Product promise gap | Data-only positioning or image provider |
| Wholesale cost ≥ retail price | Negative margin | Price at BDT 1,200+; volume pack; cheaper provider |
| Provider terms prohibit public resale | Account termination | Written approval; use JP Sheet for Phase 1 |
| Provider outage / credit exhaustion | Paid customers cannot get report | Balance alerts; retry/refund; manual fallback |
| Duplicate credit spend | Margin loss | Claim/cooldown; idempotency; free re-open with `report_id` |
| Per-chassis reuse gives free access | Revenue leak | Choose per-chassis vs per-buyer model explicitly |
| FX movement | Margin erosion | FX buffer; periodic repricing |
| Chargebacks / refunds | Cash loss | Clear terms; refund policy; evidence of delivery |
| Data licensing/attribution | Legal risk | Contract review; attribution; no scraping |
| Personal data in auction records | Privacy risk | Do not expose owner/seller data; RLS; retention policy |

---

## 13. Decisions needed before implementation

1. **Currency and price:** Is the target **US$8** or **BDT 800**? They are not the same. BDT 800 is ~US$6.41 and is below cost at normal packs. Approve a floor of **BDT 1,200–1,500**, or commit to a 500-credit/volume contract.
2. **Deliverable:** Is the product a **data report** (grade, mileage, history, notes) or the **original sheet image/PDF**? JP Sheet Business is data-only. If image/PDF is non-negotiable, choose GlobalVIN/SheetJP/JPcenter and budget for a contract.
3. **Coverage promise:** Are you willing to market “where a record exists” and narrow the house/year claims? Or do you need a provider that can prove full USS + Aucnet + regional coverage first?
4. **Per-chassis vs per-buyer:** Should one payment unlock the report for anyone who searches that chassis, or only the buyer? The current reuse behaviour gives it away to later searchers.
5. **Manual fulfilment:** Are you willing to handle misses/translations manually (JP Sheet dashboard/manual search) for the first 50–100 orders? This improves coverage and margin but adds operations.
6. **Volume:** How many reports per month do you expect? This determines whether to buy 50, 100, 250, or 500 credits, and whether a direct/volume contract is worth pursuing.
7. **Provider access:** Do you already have a live JP Sheet Business key, a funded balance, and `GET /balance` returning credits? If not, that is the first blocker.

---

## 14. Recommended next steps

### This week

1. **Decide price and deliverable.** If data-only, approve BDT 1,250 floor. If image/PDF, start provider conversations in parallel.
2. **Get the live JP Sheet key and fund a 50-credit pilot.** Confirm `GET /balance`, API activation, and one real paid report.
3. **Apply migration `20261205000004_auction_credit_safety.sql`** before deploying the current code.
4. **Fix the five verified issues** in §9: price parsing, photo count, exact/close match, false claims, reuse model.
5. **Run the 100-chassis validation sample.** Do not launch broad marketing until the numbers are in.

### Next 2–4 weeks

6. **Launch data-only at BDT 1,250** with a manual-search upsell.
7. **Request written quotes/permissions** from GlobalVIN, SheetJP, JPcenter, and Carcheck for image/PDF, volume, and resale.
8. **Add the provider abstraction** and a second provider only after the contract and pilot data justify it.
9. **Add credit ledger, balance alerts, margin dashboard, and refund automation.**
10. **Review after 100 reports:** hit rate, refund rate, latency, margin, customer complaints. Renegotiate or switch if needed.

---

## 15. Sources

All sources accessed 2026-12-06. Prices and terms may change; confirm before contracting.

### JP Sheet

- Business overview: <https://jpsheet.com/business/>
- API docs: <https://jpsheet.com/business/docs/>
- Business terms: <https://jpsheet.com/business/terms/>
- Data sources and limits: <https://jpsheet.com/about/data-sources/>
- About/coverage: <https://jpsheet.com/about-us/>
- Money-back guarantee: <https://jpsheet.com/money-back-guarantee/>
- Consumer pricing: <https://jpsheet.com/auction-sheet-packages/>
- Decoder API: <https://jpsheet.com/decoder-api/>
- Auction houses guide: <https://jpsheet.com/japanese-auction-houses-guide/>

### SheetJP

- API access and pricing: <https://sheetjp.com/api-access>
- API overview: <https://sheetjp.com/docs/api>
- Authentication: <https://sheetjp.com/docs/authentication>
- Lookup: <https://sheetjp.com/docs/lookup>
- Reports: <https://sheetjp.com/docs/reports>
- Credits/refunds: <https://sheetjp.com/docs/credits>
- Acceptable use: <https://sheetjp.com/docs/rules>
- Dealer API article (public-clone restriction): <https://sheetjp.com/blog/auction-sheet-api-for-dealer-websites>

### GlobalVIN

- Japan API: <https://globalvin.co/japanese-api>
- Pricing: <https://globalvin.co/pricing>
- API overview: <https://globalvin.co/api>

### JPcenter

- Home/products: <https://jpcenter.co/>
- True Report: <https://jpcenter.co/p/1>
- VIP Cars: <https://jpcenter.co/p/2>
- API Access: <https://jpcenter.co/p/11>
- FAQ: <https://jpcenter.co/faq>
- Terms: <https://jpcenter.co/terms>

### Carcheck.jp

- Consumer site: <https://carcheck.jp/>
- API/reseller blog: <https://blog.carcheck.jp/japan-car-auction-history-api/>
- Reseller article: <https://blog.carcheck.jp/earn-some-money-by-selling-japan-auction-sheet-verification-service/>

### Carapis / TheCarApi

- Carapis USS parser: <https://docs.carapis.com/platforms/east-asia/uss-auction>
- Carapis Japan market: <https://docs.carapis.com/markets/japan>
- TheCarApi Japan: <https://thecarapi.com/sources/japan>
- TheCarApi pricing: <https://thecarapi.com/pricing>

### Direct auction houses

- Aucnet membership requirements: <https://info.aucnet.co.jp/am-exp-en.html>
- USS (members-only context): <https://www.ussnet.co.jp/>
- Aucnet SFTP/data access context: <https://www.zautiq.com/aucnet-addon>

### Internal

- Existing research: `docs/research/jp-auction-verification-2026.md`
- Current adapter: `api/_auction.ts`
- Current persistence: `api/_auctionDb.ts`
- Current endpoints: `api/auction/search.ts`, `api/auction/report.ts`, `api/auction/purchase.ts`
- Current UI: `src/pages/AuctionVerificationPage.tsx`, `src/pages/AuctionReportPage.tsx`
- Required migration: `supabase/migrations/20261205000004_auction_credit_safety.sql`
