IMPLEMENTATION PLAN — Japanese Car Auction Sheet Verification System
========================================================================

A comprehensive plan for implementing the auction verification feature inside
Auto Spark BD, working within the existing codebase constraints.

---

TABLE OF CONTENTS
-----------------
1. Repository Audit Summary
2. Navigation Integration
3. Page Architecture
4. Backend Provider Adapter
5. Database Schema & Migrations
6. Frontend Components
7. Payment Integration
8. Report Viewing
9. Admin Dashboard
10. Testing & QA

---

1. REPOSITORY AUDIT SUMMARY
--------------------------

Tech Stack:
- React 18 + Vite 5 + TypeScript
- Tailwind CSS v3.4 with design tokens (dark mode)
- react-router-dom v7
- Supabase (PostgreSQL) for data
- Appwrite for payment processing
- SSLCommerz-lts for payment gateway
- framer-motion for animations
- lucide-react for icons

Existing Key Patterns:
- GlassmorphismNavbar + Header for navigation
- Payment flow: frontend → /api/payment/init (SSLCommerz) → redirect → IPN → status check
- Supabase for vehicle data, testimonials
- Environment variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, SSLCOMMERZ_STORE_ID, SSLCOMMERZ_STORE_PASSWORD
- Dark mode toggle in navbar
- Tailwind config with custom color tokens (brand red: #D6001C)

Key Existing Tables (Supabase):
- vehicles (vehicle inventory)
- testimonials
- (no auction-specific tables yet)

Existing Payment Flow:
- CheckoutPage → appwritePaymentApi.initiatePayment() → /api/payment/init (SSLCommerz) → redirect to SSL page → IPN webhook → /api/payment/success/fail
- Status checked via localStorage or /api/payment/status/:tranId (dev-server mock)

---

2. NAVIGATION INTEGRATION
--------------------------

Files to modify:
- src/components/GlassmorphismNavbar.tsx
- src/components/Header.tsx

Changes:
- Add "Auction Verification" nav item to desktop links (after /services or /japan-import)
- Add to mobile menu links
- Use existing brand accent styling
- Subtle verification icon (lucide: Search, MagnifyingGlass, or Car)
- Hover/active states using existing text-primary/primary styling

Desktop placement per prompt: Home | Vehicles | Services | Japan Import | Auction Verification | Contact

---

3. PAGE ARCHITECTURE
--------------------

New route: /auction-verification

Page structure (from top to bottom):
1. Premium hero with chassis search
2. "Why Auction Verification Matters" section
3. Supported Manufacturers cards
4. How It Works steps
5. What You'll Receive preview
6. USS Auction information
7. FAQ accordion
8. Final CTA linking to hero search

---

4. BACKEND PROVIDER ADAPTER
----------------------------

Create: src/api/auctionProvider.ts (or similar server endpoint)

Provider: JP Sheet Business API (https://jpsheet.com/business/docs/)

Expected operations:
- POST /api/auction/search - searchByChassis(chassisNumber)
- POST /api/auction/report - getFullReport(chassisNumber, providerReference)
- GET /api/auction/balance - getProviderBalance
- GET /api/auction/status - getProviderStatus

Key requirements from prompt:
- Server-side only — never expose API keys in browser
- Validate provider responses using runtime schemas (zod)
- Normalize provider responses into stable internal data model
- Implement request timeouts and controlled retries
- Handle insufficient-credit, missing reports, invalid/expired references
- Record provider response metadata
- Avoid logging API credentials or sensitive customer info

Free search endpoint: GET https://jpsheet.com/business/v1/search?chassis=...
Report endpoint: GET https://jpsheet.com/business/v1/report?chassis=&ref=... (1 credit)

Sandbox/test adapter should be available when production credentials not available.

---

5. DATABASE SCHEMA & MIGRATIONS
---------------------------------

New tables (Supabase migrations):

1. auction_searches
   - id, user_id (or session), chassis_number, manufacturer, model, year,
     engine_displacement, exterior_color, transmission, auction_house,
     auction_lot, auction_grade, mileage, created_at
   - Indexes on chassis_number, created_at

2. auction_reports
   - id, search_id, report_id (provider), status, credentials_used,
     provider_reference, retrieved_at, file_url, download_count
   - Foreign key → auction_searches.id

3. auction_orders
   - id, user_id, search_id, amount, currency, status, gateway_txn_id,
     sslcz_tran_id, created_at, updated_at
   - Unique constraint on gateway_txn_id, sslcz_tran_id

4. auction_payments
   - id, order_id, amount, status, payment_method, payment_time,
     gateway_response, raw_response
   - Foreign key → auction_orders.id

5. auction_provider_usage
   - id, provider,credits_used, provider_reference, search_count,
     last_checked_at

6. auction_provider_logs
   - id, provider, endpoint, status, response, error_message,
     request_payload, response_payload, created_at
   - For audit/troubleshooting

7. auction_report_access
   - id, report_id, user_id (or session), accessed_at, ip_address
   - For access tracking and idempotency

8. audit_logs (reused from existing pattern)

Migration approach:
- Use Supabase SQL migrations (not destructive)
- Add foreign key constraints where appropriate
- Indexes on frequently searched columns
- Row-level security policies

---

6. FRONTEND COMPONENTS
-----------------------

New components to create:

1. AuctionVerificationHero — premium search panel within hero
2. ChassisSearchInput — large input with chassis label, search icon, button
3. SearchResultCard — vehicle preview card (States A-E)
4. ManufacturerChip — brand labels (Toyota, Honda, Nissan)
5. FaqAccordion — accessible accordion component
6. Supporting sections (Why It Matters, How It Works, etc.)

Component hierarchy:
- AuctionVerificationPage
  - HeroSection (with ChassisSearchInput)
  - WhySection
  - ManufacturersSection
  - HowItWorksSection
  - WhatYoullReceiveSection
  - USSInfoSection
  - FaqSection
  - FinalCTA

Style requirements:
- Premium dark automotive aesthetic
- Strong typography hierarchy (Geist display, Outfit body)
- Spacious layouts with section-py spacing
- Controlled visual effects (glassmorphism where appropriate)
- Elegant transitions (framer-motion)
- Consistent buttons (EnhancedButton pattern)
- WCAG 2.2 AA contrast
- Reduced-motion support

---

7. PAYMENT INTEGRATION
----------------------

Flow:
1. Chassis search → view preview
2. Select "Unlock Full Auction Report"
3. Price from admin-configurable pricing (NOT hardcoded)
4. Enter customer info (or use existing account)
5. Confirm terms & conditions
6. Proceed to SSLCommerz payment
7. Frontend redirects to SSL payment page
8. Customer completes payment
9. Frontend redirects back to success URL
10. BACKEND: Verify payment status server-side (NOT trust frontend redirect)
11. If payment verified → request full report from provider
12. Display report at /auction-verification/report/[reportId]
13. Provide downloadable PDF
14. Send email with secure link

Key security requirements from prompt:
- Never trust frontend payment-success redirect
- Validate payment status through payment gateway's trusted server-side verification
- Idempotent payment handling
- Safe recovery from interrupted requests
- Do not charge if report not available
- Pricing configurable from admin dashboard

Existing payment infrastructure to reuse:
- /api/payment/init (SSLCommerz init)
- /api/payment/success, /api/payment/fail, /api/payment/cancel
- /api/payment/status/:tranId
- SSLCommerz IPN handler
- Appwrite functions as alternative

---

8. FULL REPORT PAGE
-------------------

Route: /auction-verification/report/[reportId]

Sections:
A. Report header — branding, reference ID, date, vehicle info, auction house/date
B. Original auction sheet — high-res viewer, zoom, responsive, PDF download, preserve original
C. Vehicle information — all fields from provider, only show what's returned
D. Inspection and damage interpretation — accident, scratches, dents, rust, replaced components,
   interior wear, exterior condition, airbag info. Distinguish original vs added content.
E. Vehicle photographs — only when genuinely returned and legally permitted
F. Report authenticity — verification reference, original source, verification timestamp, integrity ID

---

9. ADMIN DASHBOARD INTEGRATION
--------------------------------

New section in existing admin dashboard:
- View all chassis searches
- Search by chassis number
- View matching provider records
- View paid/unpaid orders
- Inspect report-delivery status
- Monitor provider credits
- See provider errors
- Retry eligible failed report requests
- Manage verification pricing
- Review customer requests
- Process refunds
- Export transactions
- Role-based permissions
- Audit logging

---

10. TESTING & ACCEPTANCE CRITERIA
----------------------------------

Tests (vitest + playwright):
1. Valid Toyota chassis search
2. Valid Honda chassis search
3. Valid Nissan chassis search
4. Unsupported manufacturer with valid provider record
5. Invalid chassis input
6. Record not found (STATE C)
7. USS record found
8. Provider timeout
9. Provider insufficient credits
10. Full report successfully retrieved
11. Expired provider reference
12. Successful payment
13. Failed payment
14. Duplicate payment webhook
15. Payment successful but report retrieval failed
16. Unauthorized report access
17. Duplicate report requests
18. Mobile responsiveness (320, 375, 390, 430, 768, 1024, 1440)
19. Existing website regression tests

Sandbox/testing chassis numbers from JP Sheet docs should be used for unit tests
never consume production credits during automated tests.

---

STAGE GATE PROGRESSION
----------------------

Stage 1: Repository audit & architecture discovery ✓ (complete)
Stage 2: Navbar integration + landing page implementation
Stage 3: Backend provider adapter + database integration
Stage 4: Search, preview & report retrieval
Stage 5: Payment & secure report delivery
Stage 6: Admin dashboard
Stage 7: Testing, optimization & deployment

DEFINITION OF DONE checklist:
- New navbar button works ✓
- Verification page accessible at /auction-verification ✓
- Complete hero experience implemented ✓
- Chassis searches call real backend ✓
- Provider adapter operational ✓
- Search results render dynamically ✓
- Payment works through existing infrastructure ✓
- Full reports securely retrievable ✓
- Admin can monitor operations ✓
- All failure states work ✓
- Mobile layout functional ✓
- Existing website functionality intact ✓
- Build, lint & relevant tests pass ✓