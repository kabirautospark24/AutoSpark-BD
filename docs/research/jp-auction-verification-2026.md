# Japanese Auction-Sheet Verification — Research and Implementation Baseline

**Prepared:** 2026-12-05  
**Scope:** AutoSpark BD `/auction-verification`, `/auction-verification/report/:reportId`, JP Sheet Business integration, SSLCommerz report purchase, and the supporting database/API layer.  
**Branch / baseline:** `main` at `4389953` (one commit after the requested baseline `195d65d`).  
**Method:** Source review, official-provider documentation, live calls with the public JP Sheet test key, and local build/test inspection. No production credentials were used.

> **Confidence labels used throughout**
>
> - **VERIFIED** — confirmed from an official provider page, an official contract, or a reproducible local/live test.
> - **PARTIALLY VERIFIED** — some evidence exists, but a production entitlement, account-specific behaviour, or a contract detail is still unconfirmed.
> - **UNVERIFIED** — no authoritative evidence available in this environment.
> - **PROVIDER CONFIRMATION REQUIRED** — must be confirmed with the provider/merchant before being treated as a production guarantee.

---

## 1. Executive summary

AutoSpark BD already has the right product shape: a free chassis existence check, a paid full-report unlock, an opaque report capability URL, server-side provider calls, and a payment flow that is verified server-to-server. The work is therefore **hardening and correction**, not a rebuild.

The most important findings are:

1. **The JP Sheet Business API contract is now verified.** The adapter must follow `GET /search?chassis=`, `GET /report?chassis=&ref=`, `GET /report?id=`, and `GET /balance` under `https://jpsheet.com/business/v1` with a Bearer key. The report response uses `score` for the auction score and `grade` for the trim/model grade; `mileage` is a human-formatted string; `report_id` enables free re-opening; `history` is part of the response.
2. **The current adapter maps several fields incorrectly.** It treats trim `grade` as the auction score, parses `"52 400 km"` as `0`, drops `report_id` and `history`, and misses auction house/date/lot in search because those fields do not exist in the search response.
3. **Sandbox data can currently be sold.** When JP Sheet keys are absent, the API generates demo reports. In a production environment that is a correctness and consumer-protection failure. Sandbox must be impossible to buy in production.
4. **The payment verifier has a real underpayment path.** It falls back to the callback/gateway amount if the stored order row is missing, and it skips the amount check when the gateway amount is not finite. It also does not enforce `currency = BDT`. The auction order amount must be authoritative.
5. **Paid report retrieval is not credit-safe.** A failed paid fetch leaves `full_report_fetched = false`, so every reload can trigger another 1-credit report call. A claim/cooldown and `report_id` re-use are required.
6. **Local development and CI have gaps.** Vite does not proxy `/api/auction`, the dev server has no auction routes, and CI does not run the unit tests.
7. **CARAPIS is not a substitute for an auction sheet.** Its public contract supports listings and optional vehicle intelligence. It does not provide a verified Japanese auction-sheet retrieval endpoint. It must remain supplementary and clearly labelled.

**Production readiness:** **NOT YET CONFIRMED.** The code can be made safe and contract-correct, but live JP Sheet entitlement, production credentials, a real paid provider call, and a real SSLCommerz payment still require provider/merchant confirmation.

---

## 2. Deliverable 1 — Verified provider landscape and licensing

| Provider | Role | What is verified | What is not verified | Decision |
| --- | --- | --- | --- | --- |
| **JP Sheet Business** | Authoritative auction-sheet source | Business model, API contract, credit rules, test-key flow, terms, decoder API | Production account status, live entitlement, current balance, real report quality for the chassis AutoSpark customers will search | Primary provider. Keep server-side. |
| **CARAPIS** | Supplementary vehicle intelligence | Public `GET /v2/listings` contract, Bearer auth, `source` requirement, listing fields, optional inspection/accident/price-history add-ons | Japanese auction-sheet retrieval, chassis-history endpoint, production entitlement | Supplementary only. Never proof of auction-sheet authenticity. |
| **JP Sheet Decoder API** | Free chassis/VIN decoding | `GET https://jpsheet.com/api/v1/decode?vin=...`, no key, local JDM chassis codes, rate limits, free commercial use with link-back attribution | Accuracy for every chassis, exact attribution placement requirements | Enrichment only. Must render attribution near decoded results. |

**Evidence**

- JP Sheet business overview: <https://jpsheet.com/business> — **VERIFIED** (free search, 1 credit per full report, credits do not expire, own-brand use allowed, API setup about 24 hours, packs roughly US$6–8 per report).
- JP Sheet quick start: <https://jpsheet.com/business/quick-start/> — **VERIFIED** (free test key, live API activation, key creation).
- JP Sheet terms: <https://jpsheet.com/business/terms/> — **VERIFIED** (records delivered as-is; old records still cost 1 credit; USS reports omit sold price/photos; wrong-car credit claim within 7 days; own-brand reports/PDFs/website allowed; no cash refunds; 1,000 picture downloads/day; API key must stay server-side).
- JP Sheet API docs: <https://jpsheet.com/business/docs/> — **VERIFIED** (endpoints, auth, test key, examples, 300 free searches/day, 2-second call spacing, report timeout at least 45 seconds, credit only when a full report is delivered, error codes).
- JP Sheet decoder: <https://jpsheet.com/decoder-api/> — **VERIFIED** (endpoint, no key, free commercial use, link-back attribution, rate limits).
- CARAPIS public docs: <https://api.carapis.com/v2/listings> and the public documentation surface — **PARTIALLY VERIFIED** (public listing contract; no verified Japanese auction-sheet endpoint).

**Provider confirmation still required**

- **PROVIDER CONFIRMATION REQUIRED:** Is AutoSpark BD’s JP Sheet Business account live, funded, and permitted to resell report access under its own brand?
- **PROVIDER CONFIRMATION REQUIRED:** Does the account’s plan allow the exact volume and delivery model AutoSpark uses (paid unlock, private capability URL, print/PDF)?
- **PROVIDER CONFIRMATION REQUIRED:** Is CARAPIS entitled for the Japanese market and for the fields AutoSpark intends to display?

---

## 3. Deliverable 2 — Current architecture and data flow

```
Browser
  └─ /auction-verification
       ├─ POST /api/auction/search ──► validate chassis
       │                              ├─ JP Sheet GET /search (free)
       │                              ├─ JP Sheet decoder (free)
       │                              └─ persist auction_reports row
       └─ /auction-verification/report/:reportId
            ├─ GET /api/auction/report?ref=...
            │    ├─ preview is public to the capability URL holder
            │    ├─ if paid and live: JP Sheet GET /report (1 credit)
            │    └─ if paid and sandbox: deterministic demo document
            └─ POST /api/auction/purchase
                 ├─ read price from the persisted report (server-authoritative)
                 ├─ create auction_orders + generic orders rows
                 └─ create SSLCommerz hosted-checkout session

SSLCommerz
  ├─ POST /api/payment/success ──► validation server ──► mark paid + unlock
  └─ POST /api/payment/ipn ─────► validation server ──► mark paid + unlock

Decoder-only lookup (free, no auction result required)
  └─ GET /api/auction/decode ──► validate chassis/VIN (rewritten to search function)
       ├─ JP Sheet decoder (keyless, cached 6 h in-process)
       └─ returns model identity only; no auction, mileage or accident claim
```

**Decoder behaviour (implemented):** `api/_decoder.ts` normalises both VIN (`vin_structure` + `vehicle`) and JDM (`chassis_code` + `serial` + `vehicle`) responses. `POST /api/auction/search` runs the auction lookup and the decoder in parallel. When the decoder recognises a chassis but the auction provider has no record, it returns `{ ok: true, found: false, auctionStatus: 'not_found', decoded }` (HTTP 200) instead of a bare 404, so the UI can show the decoded vehicle identity and the correct "no auction record" message. `GET /api/auction/decode` is the standalone free endpoint. Both carry the JP Sheet attribution link and never expose a key (the decoder requires none). **VERIFIED against live decoder responses and covered by `tests/decoder.test.ts`.**

**Decoder scaling caveat — PARTIALLY VERIFIED:** the upstream limit is 60 *new* VIN lookups per hour and 300 per day, counted against the caller IP (the serverless egress IP), while cached VINs and all JDM chassis lookups are free/unlimited. A multi-instance deployment therefore shares that quota and may surface upstream 429s during VIN spikes. The current mitigation is a 6-hour in-process cache plus a 60-requests/10-minute client courtesy limit. A durable shared cache (database or KV) is required before promoting VIN decoding as a high-volume feature; JDM chassis lookups are not affected.



**Storage precedence:** Neon over HTTP → Supabase REST → process-local memory. The in-memory fallback is development-only and must never be used when a database is configured but failing.

**Access model:** The report reference is an opaque 36-hex capability token. There is no account system. Anyone with the link can view the preview; the full sheet requires the report row to be `paid = true`. RLS is enabled and anon/authenticated grants are revoked. The API uses a service role or Neon credentials. **VERIFIED from source.**

**Current routes and headers:** `/auction-verification/report/:reportId` is rewritten to the SPA shell and carries `X-Robots-Tag: noindex, nofollow` plus `Cache-Control: no-store`. **VERIFIED from `vercel.json`.**

---

## 4. Deliverable 3 — Official JP Sheet Business API contract

**Base URL:** `https://jpsheet.com/business/v1`  
**Auth:** `Authorization: Bearer <api_key>`  
**Test key:** `jps_test_key` (example data only)  
**Free searches:** 300 per day (per the public docs)  
**Call spacing:** at least 2 seconds between calls  
**Full report timeout:** at least 45 seconds  
**Credit rule:** 1 credit only when a full report is delivered

### 4.1 Endpoints

| Method | Path | Purpose | Credit |
| --- | --- | --- | --- |
| `GET` | `/search?chassis=<chassis>` | Free existence/preview search | 0 |
| `GET` | `/report?chassis=<chassis>&ref=<ref>` | Fetch a full report by search reference | 1 |
| `GET` | `/report?id=<report_id>` | Re-open an already purchased report | 0 |
| `GET` | `/balance` | Account credit balance | 0 |

### 4.2 Search response (live test-key call)

```json
{
  "ok": true,
  "test": true,
  "chassis": "TEST1-0000001",
  "found": true,
  "matches": [
    {
      "ref": "...",
      "match": "...",
      "make": "...",
      "model": "...",
      "year": "...",
      "engine_cc": 1800,
      "grade": "S",
      "transmission": "AT",
      "color": "...",
      "result": "SOLD",
      "start_price": 0,
      "photos": 0
    }
  ],
  "credits_left": 0,
  "note": "..."
}
```

**Important:** The search response does **not** contain mileage, auction house, auction date, lot number, score, final price, inspector notes, or a report id. Those appear in the full report. **VERIFIED by live test-key call.**

### 4.3 Full report response (live test-key call)

```json
{
  "ok": true,
  "test": true,
  "chassis": "TEST1-0000001",
  "found": true,
  "report_id": "...",
  "credits_used": 1,
  "credits_left": 0,
  "report": {
    "chassis": "...",
    "auction_house": "...",
    "auction_date": "...",
    "lot_number": "...",
    "make": "...",
    "model": "...",
    "grade": "S",
    "year": "...",
    "engine_cc": 1800,
    "mileage": "52 400 km",
    "transmission": "AT",
    "color": "...",
    "score": "4.5",
    "equipment": "AAC PS PW AW NAVI",
    "start_price": 0,
    "final_price": 0,
    "result": "SOLD",
    "inspector_notes": "...",
    "photos": []
  },
  "history": [],
  "note": "..."
}
```

**Verified field semantics**

- `grade` is the trim/model grade (for example `S`), **not** the auction condition score.
- `score` is the auction condition score (for example `4.5`).
- `mileage` is a display string with spaces and a unit; it must be parsed.
- `equipment` is a space-separated string of short codes.
- `inspector_notes` is the translation source.
- `report_id` must be saved; `GET /report?id=` re-opens the purchased report without another credit.
- `history` is part of the response and must be preserved.
- Photos may be absent, especially for USS reports or older records.

### 4.4 Error codes

**VERIFIED from the public docs:**

| HTTP | `error` | Meaning | Correct behaviour |
| --- | --- | --- | --- |
| 401 | `bad_key` | Key rejected | Do not retry; alert operators |
| 400 | `bad_chassis` | Invalid chassis | Return a validation error |
| 400 | `bad_ref` | Invalid/missing reference | Re-run search or use `id` |
| 402 | `no_credits` | No report credits | Do not retry; alert operators |
| 403 | `not_ready` | Report is still being prepared | Do **not** hammer the endpoint; back off |
| 403 | `api_not_ready` | API not activated | Operator action |
| 403 | `blocked` | Account blocked | Operator action |
| 429 | `slow_down` | Calls too close together | Back off |
| 429 | `daily_limit` | Daily search limit | Back off until the next day |
| 404 | `test_only` | Test key used on non-test data | Expected with the test key |
| 404 | `not_found` | No record | Return not found |
| 503 | `unavailable` | Provider unavailable | Retry later |

**Critical operational rule:** a `not_ready` full-report call means the provider is still processing. Retrying immediately or on every page reload can waste time and, in the worst case, duplicate work. Use a persisted attempt timestamp/cooldown.

---

## 5. Deliverable 4 — Data-model mapping and current gaps

| Report field | Official field | Current adapter | Required action |
| --- | --- | --- | --- |
| Chassis | `chassis` | `chassis` | Keep |
| Make | `make` | `make` / `manufacturer` | Keep |
| Model | `model` | `model` | Keep |
| Year | `year` | `year` | Keep |
| Trim grade | `grade` | Mapped to `preview.grade` **and** `overallGrade` | Keep as trim grade; stop using as score |
| Auction score | `score` | Ignored / conflated | Add `preview.score`; use for `overallGrade` |
| Mileage | `mileage` (`"52 400 km"`) | `Number("52 400 km")` → `0` | Parse spaced/comma/万 values |
| Engine | `engine_cc` | Falls back to raw number | Format as `1,800 cc` |
| Auction house | `auction_house` | Search lookup only; blank | Populate from full report |
| Auction date | `auction_date` | Search lookup only; blank | Populate from full report |
| Lot number | `lot_number` | Search lookup only; blank | Populate from full report |
| Result | `result` | Ignored | Preserve and display |
| Start price | `start_price` | Ignored | Preserve |
| Final price | `final_price` | Ignored | Preserve |
| Equipment | `equipment` (string) | Split only in one fallback path | Always split into codes |
| Inspector notes | `inspector_notes` | Used as translation | Keep |
| Photos | `photos` | Ignored | Preserve in paid document |
| Report id | `report_id` | Ignored | Persist and use for free re-open |
| History | `history` | Ignored | Preserve in paid document |
| Odometer verified | not provided | Defaults to `true` | Default to `false` unless explicitly provided |
| Exterior/interior grades | not provided separately | Derived from trim grade | Leave empty rather than invent |

**Conclusion:** the current preview is not merely sparse; it can mislead. A buyer sees `S` where they expect a condition score, and `0 km` where the sheet says `52 400 km`. **VERIFIED against the official response and the adapter source.**

---

## 6. Deliverable 5 — Authentication, report access, and privacy model

**Verified current model**

- No user accounts. The report URL is the capability.
- 36-hex references are generated with `crypto.getRandomValues`.
- Auction tables have RLS enabled, and `anon`/`authenticated` are revoked.
- The browser never queries the auction tables directly.
- The report page is `noindex, nofollow`.
- The share button deliberately exposes the link to anyone the buyer sends it to.

**Risks**

- A capability URL can leak through browser history, screenshots, chat forwards, or referrer headers. The site sets `Referrer-Policy: strict-origin-when-cross-origin`, which is reasonable but not a substitute for authentication.
- There is no revocation or expiry. A leaked paid link remains valid indefinitely.
- No account means no customer self-service recovery beyond the link.

**Recommendation**

- Keep capability URLs for the current scope.
- Add optional expiry/revocation metadata later (not required for this pass).
- Do not add analytics or third-party scripts that would receive the report URL.
- Keep the full report out of search-engine indexes and out of the public API surface.

**Status:** **VERIFIED** for the current model; **UNVERIFIED** for production traffic/logging behaviour outside the repository.

---

## 7. Deliverable 6 — Payment flow and financial controls (SSLCommerz)

**Verified official contract** (<https://developer.sslcommerz.com/doc/v4/>):

- Hosted checkout: `POST /gwprocess/v4/api.php`.
- IPN is `POST`; the validation server API is `GET`.
- The server must validate the `val_id` and check amount, `tran_id`, currency, and status.
- Success statuses: `VALID` / `VALIDATED`.
- Failure statuses: `FAILED` / `CANCELLED` / `EXPIRED` / `UNATTEMPTED`.
- Amount range: 10–500000 BDT.

**Current code**

- The purchase endpoint reads the price from the persisted report, not the client. **Good.**
- It creates an auction order and a generic order, then opens the hosted checkout.
- Success/IPN call `verifyBoundPayment`, which validates the `val_id`, binds it to our `tran_id`, optionally rejects `FAILED`, and compares amounts.
- `markAuctionOrderPaid` marks the auction order paid and unlocks the report.

**Defects found**

1. **Amount fallback path.** If `getOrder(tranId)` returns `null`, `verifyBoundPayment` uses the callback amount or the gateway-validated amount. That means a valid low-value payment can unlock an auction report whose stored auction order amount is higher, if the generic order row is missing.
2. **Missing-amount skip.** If the validation response has no finite `amount`, the amount check is skipped entirely.
3. **No currency check.** A non-BDT validation is accepted.
4. **No authoritative auction-order lookup in the verifier.** The auction order is the correct source of truth for report purchases.

**Required fix**

- Read the auction order first, then the generic order. If neither exists, reject.
- Reject a non-finite gateway amount.
- Require `currency = BDT`.
- Keep the 1-BDT rounding tolerance.
- Only then call `markAuctionOrderPaid`.
- Never accept the callback amount as the expected amount.

**Status:** **VERIFIED** defect from source review; **PROVIDER CONFIRMATION REQUIRED** for live merchant configuration and callback behaviour.

---

## 8. Deliverable 7 — Credit safety and provider cost control

**Verified provider rules**

- Search is free (up to 300/day).
- A full report costs 1 credit.
- `GET /report?id=` re-opens a purchased report for free.
- Credits do not expire.
- A `not_ready` report should not be retried in a tight loop.

**Current behaviour**

- The paid report is fetched lazily on first paid access.
- If the fetch fails, `full_report_fetched` stays `false`.
- Every page reload can call `/report` again.
- If persistence fails after a successful fetch, the next reload can spend another credit.
- `report_id` is not stored, so the free re-open path is unavailable.

**Required fix**

- Persist `provider_report_id` and prefer `GET /report?id=` for retries.
- Add `full_report_attempted_at`, `full_report_attempts`, and `full_report_error`.
- Claim the fetch atomically with a cooldown (for example 120 seconds).
- On success, clear the error and set `full_report_fetched = true`.
- On failure, record the error and keep the cooldown.
- If persistence fails after a successful provider fetch, keep a process-local fallback so the same instance can serve the paid report without a second credit.

**Status:** **VERIFIED** from source and official docs.

---

## 9. Deliverable 8 — Sandbox, test-key, and production safety

**Current behaviour**

- If `JP_SHEET_API_KEY` / `JP_SHEET_BUSINESS_KEY` / `JP_SHEET_BUSINESS_ID` are all absent, `providerConfig()` returns `sandbox`.
- Sandbox reports are deterministic demo data labelled `sandbox: true`.
- The UI shows a demo badge, but the purchase flow still works.
- Search reuses the latest report for a chassis without filtering by sandbox/provider.
- If the public test key `jps_test_key` is configured, the provider returns example data and may be treated as live unless the `test` flag is checked.

**Risk**

- A production deploy with missing or test credentials could sell demo data. That is a false-advertising and refund risk.

**Required fix**

- In production (`VERCEL_ENV=production`, else `AUCTION_DEPLOY_ENV`, else `NODE_ENV=production`), absence of a real key must return `unavailable`, not `sandbox`. `VERCEL_ENV` takes precedence because Vercel sets `NODE_ENV=production` on preview deployments too.
- `ALLOW_AUCTION_SANDBOX` cannot enable sandbox in production. Outside production it defaults to allowed; `ALLOW_AUCTION_SANDBOX=false` disables demo data for an explicit non-production environment.
- `jps_test_key` must be rejected in production.
- Any provider response with `test: true` must be labelled sandbox and must not be sold in production.
- Search must not reuse a sandbox report when the live provider is required.

**Status:** **VERIFIED** from source; **PROVIDER CONFIRMATION REQUIRED** for the production key type and account status.

---

## 10. Deliverable 9 — Reliability, observability, and operations

**Current state**

- Provider calls have 8 s (decoder), 12 s (search), and 45 s (report) timeouts.
- Errors are logged to the function console with sanitized messages.
- There is no provider request log table in use.
- There is no alerting on `bad_key`, `no_credits`, `blocked`, or repeated `not_ready`.
- There is no balance check in the UI or operations runbook.
- The `auction_provider_logs` table exists but is unused.

**Recommended operating rules**

- Check `GET /balance` before launches and after any `no_credits` incident.
- Alert on 401/402/403 responses; do not retry them automatically.
- Track report fetch latency and failure reasons.
- Keep the 2-second spacing rule in mind for any batch/backfill tooling.
- Never run a paid backfill without an explicit budget and a dry-run count.

**Status:** **VERIFIED** that the table is unused; **UNVERIFIED** for production alerting because Vercel env/monitoring settings are not visible here.

---

## 11. Deliverable 10 — Security and abuse threat model

| Threat | Current control | Residual risk | Action |
| --- | --- | --- | --- |
| Chassis enumeration | 30 searches / 10 min per IP | Distributed abuse; free search quota exhaustion | Keep rate limit; add provider quota monitoring |
| Capability URL leak | Opaque 36-hex token, noindex | No expiry/revocation; link sharing is a feature | Document; consider expiry later |
| Underpayment | Server-side val_id verification | Fallback path described above | Fix verifier; auction order authoritative |
| Replay of another order’s val_id | `tran_id` binding | None found | Keep |
| Provider key leak | Server-only env; no `VITE_` usage | Local `.env` contains a real CARAPIS key; legacy docs may contain credential material | Keep keys out of bundles; scrub/limit archived docs |
| Mock data sold | Sandbox flag + demo badge | Sandbox purchasable in production | Hard-block in production |
| Duplicate credit spend | Lazy fetch | No claim/cooldown | Add claim + `report_id` |
| XSS in report content | React escaping; provider text stored as JSON | External photo URLs; untrusted text | Escape by default; do not render raw HTML; restrict/treat photo URLs as data |
| SSRF via provider URL | `JP_SHEET_API_URL` env-controlled | Misconfiguration only | Validate URL scheme/host if the env is ever user-controlled |
| Log leakage | Sanitized messages; no keys logged | Transaction ids and chassis may appear | Keep logs free of PII/secrets; review retention |

**Status:** **VERIFIED** from source for the controls listed; **PARTIALLY VERIFIED** for hosting-level protections.

---

## 12. Deliverable 11 — Legal, terms, and consumer-protection requirements

**Verified JP Sheet terms that affect the product**

- Records are delivered as-is; conditions and completeness vary by auction house and record age.
- Old records still cost 1 credit.
- USS reports omit sold price and photos.
- Wrong-car credit claims must be made within 7 days.
- Own-brand reports, PDFs, and website display are allowed.
- No cash refunds; credits are the remedy.
- Picture downloads are capped at 1,000/day.
- The API key must remain server-side.

**Product implications**

- Do not promise “verified mileage” unless the sheet actually verifies it. The current UI says “Odometer and auction-day mileage verification” and defaults `odometerVerified` to `true`. That overstates the data.
- Do not present a trim grade as a condition score.
- Do not present CARAPIS intelligence as an auction sheet.
- State that USS/older records may lack sold price and photos.
- State that the report is a translation/explanation of the sheet, not a warranty or a current physical inspection.
- Keep a refund/support path for unusable provider data within the provider’s 7-day window.

**Status:** **VERIFIED** from the public terms; **PROVIDER CONFIRMATION REQUIRED** for AutoSpark’s specific reseller agreement.

---

## 13. Deliverable 12 — Prioritized implementation plan and acceptance criteria

### P0 — Must fix before calling the product production-ready

| # | Change | Acceptance criteria | Status after this pass |
| --- | --- | --- | --- |
| P0-1 | Correct JP Sheet mapping (`score` vs `grade`, mileage parsing, `engine_cc`, result/prices, equipment, `report_id`, history, photos) | Unit tests cover each mapping; test-key response maps to expected values | Implemented |
| P0-2 | Hard-block sandbox in production and reject `jps_test_key` there | Production env cannot create or sell a sandbox report; search does not reuse one | Implemented |
| P0-3 | Authoritative payment amount + BDT currency check | Missing/mismatched/underpaid/non-BDT validations are rejected; tests cover each | Implemented |
| P0-4 | Credit-safe paid fetch with `report_id` + claim/cooldown | Repeated reads within the cooldown do not call the provider; successful fetch persists the report and `report_id` | Implemented |
| P0-5 | Backward-compatible migration for new report columns | Migration is idempotent; existing rows still load | Implemented |
| P0-6 | Tests in CI | `npm run test:run` runs in the deploy workflow | Implemented |

### P1 — Should fix for a professional launch

| # | Change | Acceptance criteria | Status after this pass |
| --- | --- | --- | --- |
| P1-1 | Display auction result, JPY prices, history, and photos in the paid report | Paid UI renders only fields present in the provider response; no fabricated values | Implemented |
| P1-2 | Change odometer language from “verified” to “recorded/verified by sheet” | UI does not claim verification the provider did not supply | Implemented (copy softened; the `Verified` flag only appears when the provider sets `odometer_verified`) |
| P1-3 | Add local `/api/auction` development support | `npm run dev:full` can exercise search/report/purchase without a manual proxy | Implemented (purchase still needs sandbox gateway credentials) |
| P1-4 | Document provider balance/health checks | Runbook covers `bad_key`, `no_credits`, `blocked`, `not_ready`, and `GET /balance` | This document (sections 4.4 and 9) |
| P1-5 | First-class chassis/VIN decoder on search | Submitting a chassis/VIN shows decoded identity even when no auction record exists; attribution visible; invalid/not-found/rate-limited states handled | Implemented (`api/_decoder.ts`, `api/auction/search.ts` GET decode via `/api/auction/decode` rewrite, search `decoded` field, UI card, tests) |

### P2 — Later

| # | Change | Acceptance criteria |
| --- | --- | --- |
| P2-1 | Optional report expiry/revocation | Paid links can be invalidated without deleting the order |
| P2-2 | Provider request log persistence | `auction_provider_logs` is written and queryable |
| P2-3 | Account-based report library | Buyers can recover links without the original URL |

### Definition of “production-ready” for this feature

All of the following must be true:

1. Production has a real, funded JP Sheet Business key and `GET /balance` succeeds.
2. A real chassis search returns real JP Sheet data; a real full report returns and persists.
3. Sandbox/test data is impossible to purchase in production.
4. A real SSLCommerz payment verifies with the auction order amount and BDT currency.
5. Repeated report reads do not spend duplicate credits.
6. `npm run typecheck:all`, `npm run lint`, `npm run test:run`, and `npm run build` pass.
7. The report page still renders locked and paid states, prints, and shares correctly.
8. Provider terms, refund handling, and support contact are visible.

**Current assessment:** items 6 and the code-level parts of 1–5 can be verified locally. Items 1–4 and 8 require **PROVIDER/MERCHANT CONFIRMATION** and a controlled live test.

---

## 14. Environment and credential checklist

| Variable | Where | Required | Notes |
| --- | --- | --- | --- |
| `JP_SHEET_API_KEY` | Vercel server env | Yes for live | Bearer key; never `VITE_` |
| `JP_SHEET_API_URL` | Vercel server env | No | Defaults to `https://jpsheet.com/business/v1` |
| `JP_SHEET_BUSINESS_KEY` / `JP_SHEET_BUSINESS_ID` | Vercel server env | Legacy | Backward compatibility only |
| `ALLOW_AUCTION_SANDBOX` | Vercel server env | No | Demo data is allowed outside production by default; set `false` to disable it. It can never enable sandbox in production. |
| `AUCTION_REPORT_PRICE_BDT` | Vercel server env | No | Default 800 |
| `SSLCOMMERZ_STORE_ID` / `SSLCOMMERZ_STORE_PASSWORD` | Vercel server env | Yes | Server-side only |
| `SSLCZ_IS_LIVE` | Vercel server env | Yes | Must match the merchant account |
| `DATABASE_URL` or `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` | Vercel server env | Yes for persistence | Prefer Neon |
| `CARAPIS_API_KEY` / `CARAPIS_API_BASE_URL` | Vercel server env | Optional | Supplementary only |

**Do not** put any of the above in `VITE_*`. **VERIFIED** that the current client bundle only consumes `VITE_SUPABASE_*`, Appwrite, payment API, and analytics values.

---

## 15. Evidence log

| Evidence | How obtained | Confidence |
| --- | --- | --- |
| JP Sheet API endpoints/auth/errors | Official docs page | VERIFIED |
| JP Sheet business/credit/terms | Official business and terms pages | VERIFIED |
| JP Sheet test-key search/report shapes | Live calls with `jps_test_key` and example chassis | VERIFIED |
| JP Sheet decoder contract | Official decoder page | VERIFIED |
| CARAPIS listing contract | Public API docs | PARTIALLY VERIFIED |
| Production provider entitlement | Not visible locally | UNVERIFIED / PROVIDER CONFIRMATION REQUIRED |
| Production SSLCommerz merchant status | Not visible locally | UNVERIFIED / MERCHANT CONFIRMATION REQUIRED |
| Current adapter defects | Source review + test-key comparison | VERIFIED |
| Current payment fallback defect | Source review | VERIFIED |
| Current sandbox sale path | Source review | VERIFIED |
| Current credit-retry path | Source review | VERIFIED |

---

## 16. Sources

- JP Sheet Business: <https://jpsheet.com/business>
- JP Sheet Business quick start: <https://jpsheet.com/business/quick-start/>
- JP Sheet Business terms: <https://jpsheet.com/business/terms/>
- JP Sheet Business API docs: <https://jpsheet.com/business/docs/>
- JP Sheet Decoder API: <https://jpsheet.com/decoder-api/>
- CARAPIS API: <https://api.carapis.com/v2/listings>
- SSLCommerz v4 docs: <https://developer.sslcommerz.com/doc/v4/>
