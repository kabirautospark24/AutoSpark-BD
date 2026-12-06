import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

try {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
} catch (e) {
  console.warn('[dev-server] .env load skipped:', e.message);
}

const app = express();
const PORT = 8787;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Mock database for local payment records
const paymentRecords = new Map();

const FRONTEND_URL = (process.env.FRONTEND_URL || process.env.SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');
const LOCAL_API_URL = (process.env.LOCAL_API_URL || 'http://localhost:8787').replace(/\/+$/, '');
const IS_LIVE = String(process.env.SSLCZ_IS_LIVE || 'false').toLowerCase() === 'true';

// Auction/payment callbacks must round-trip through this machine during local
// dev. Vite proxies /api/* on 5173 back to this server, so redirects resolve on
// the SPA origin instead of the production site.
process.env.SITE_URL = FRONTEND_URL;

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') return Object.fromEntries(new URLSearchParams(req.body));
  return req.body;
}

function cartTotal(body) {
  let items = body.cart;
  if (!Array.isArray(items) && typeof body.cart_items === 'string') {
    try {
      items = JSON.parse(body.cart_items);
    } catch {
      items = [];
    }
  }
  if (!Array.isArray(items) || items.length === 0) return null;
  let sum = 0;
  for (const item of items) {
    const price = Number(item?.price);
    const qty = Number(item?.quantity ?? item?.qty ?? 1);
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(qty) || qty < 1) return null;
    sum += price * qty;
  }
  return Math.round(sum);
}

function newTranId() {
  return `autospark-dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/*
 * Reuse the real Vercel auction handlers in local development.
 *
 * The handlers are TypeScript and share module-local state (for example the
 * in-memory report store). esbuild bundles them into ONE ES module so search,
 * report and purchase all see the same store, then we invoke them with the
 * express request/response objects (which already provide the Vercel surface:
 * method, query, body, headers, status().json(), setHeader()).
 */
let auctionHandlersPromise;
async function loadAuctionHandlers() {
  if (auctionHandlersPromise) return auctionHandlersPromise;
  auctionHandlersPromise = (async () => {
    const root = path.join(__dirname, '..');
    const entry = [
      `export { default as search } from ${JSON.stringify(path.join(root, 'api/auction/search.ts'))};`,
      `export { default as decode } from ${JSON.stringify(path.join(root, 'api/auction/decode.ts'))};`,
      `export { default as report } from ${JSON.stringify(path.join(root, 'api/auction/report.ts'))};`,
      `export { default as purchase } from ${JSON.stringify(path.join(root, 'api/auction/purchase.ts'))};`,
      `export { markAuctionOrderPaid } from ${JSON.stringify(path.join(root, 'api/_auctionDb.ts'))};`,
    ].join('\n');

    const esbuild = await import('esbuild');
    const result = await esbuild.build({
      stdin: { contents: entry, resolveDir: root, loader: 'ts', sourcefile: 'auction-dev-entry.ts' },
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node20',
      packages: 'external',
      write: false,
      logLevel: 'silent',
    });
    const outdir = path.join(root, 'node_modules', '.cache', 'autospark');
    fs.mkdirSync(outdir, { recursive: true });
    const outfile = path.join(outdir, 'auction-dev.mjs');
    fs.writeFileSync(outfile, result.outputFiles[0].contents);
    return await import(`${pathToFileURL(outfile).href}?v=${Date.now()}`);
  })();
  return auctionHandlersPromise;
}

function forwardAuction(handlerName) {
  return async (req, res) => {
    try {
      const handlers = await loadAuctionHandlers();
      await handlers[handlerName](req, res);
    } catch (error) {
      console.error(`[dev-server] auction ${handlerName} error:`, error);
      if (!res.headersSent) {
        res.status(500).json({ ok: false, code: 'error', message: 'Server error' });
      }
    }
  };
}

async function unlockAuctionOrder(tranId, valId, gatewayStatus) {
  try {
    const handlers = await loadAuctionHandlers();
    await handlers.markAuctionOrderPaid(tranId, {
      val_id: valId || null,
      gateway_status: gatewayStatus || 'VALID',
    });
  } catch (error) {
    console.warn('[dev-server] auction unlock skipped:', error.message);
  }
}

app.all('/api/auction/search', forwardAuction('search'));
app.all('/api/auction/decode', forwardAuction('decode'));
app.all('/api/auction/report', forwardAuction('report'));
app.all('/api/auction/purchase', forwardAuction('purchase'));

async function initializeSSLCommerz(paymentData) {
  const STORE_ID = process.env.SSLCOMMERZ_STORE_ID || process.env.STORE_ID;
  const STORE_PASSWORD = process.env.SSLCOMMERZ_STORE_PASSWORD || process.env.STORE_PASS;
  if (!STORE_ID || !STORE_PASSWORD) throw new Error('Missing SSLCommerz credentials');
  const base = IS_LIVE ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com';

  const params = new URLSearchParams();
  params.append('store_id', STORE_ID);
  params.append('store_passwd', STORE_PASSWORD);
  params.append('total_amount', String(paymentData.total_amount));
  params.append('currency', 'BDT');
  params.append('tran_id', paymentData.tran_id);
  params.append('success_url', `${LOCAL_API_URL}/api/payment/success`);
  params.append('fail_url', `${LOCAL_API_URL}/api/payment/fail`);
  params.append('cancel_url', `${LOCAL_API_URL}/api/payment/cancel`);
  params.append('ipn_url', `${LOCAL_API_URL}/api/payment/ipn`);
  params.append('product_name', 'AutoSpark Order');
  params.append('product_category', 'Automotive');
  params.append('product_profile', 'general');
  params.append('cus_name', paymentData.customer_name);
  params.append('cus_email', paymentData.email || 'customer@autosparkbd.com');
  params.append('cus_add1', paymentData.address);
  params.append('cus_city', paymentData.thana);
  params.append('cus_state', paymentData.district);
  params.append('cus_postcode', '1200');
  params.append('cus_country', 'Bangladesh');
  params.append('cus_phone', paymentData.mobile);
  params.append('shipping_method', 'Courier');
  params.append('ship_name', paymentData.customer_name);
  params.append('ship_add1', paymentData.address);
  params.append('ship_city', paymentData.thana);
  params.append('ship_state', paymentData.district);
  params.append('ship_postcode', '1200');
  params.append('ship_country', 'Bangladesh');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${base}/gwprocess/v4/api.php`, {
      method: 'POST',
      body: params,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: controller.signal,
    });
    const text = await response.text();
    if (!response.ok) throw new Error(`Gateway HTTP ${response.status}`);
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = {};
    }
    const gatewayUrl = data.GatewayPageURL || data.redirectGatewayURL;
    if (!gatewayUrl) throw new Error(data.failedreason || 'Gateway did not return a payment URL');
    return { GatewayPageURL: gatewayUrl, redirectUrl: gatewayUrl, status: data.status || 'SUCCESS' };
  } finally {
    clearTimeout(timeout);
  }
}

app.post('/api/payment/init', async (req, res) => {
  try {
    const body = parseBody(req);
    const { customer_name, mobile, address, thana, district } = body;
    if (!customer_name || !mobile || !address || !thana || !district) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    if (!/^01[3-9]\d{8}$/.test(String(mobile))) {
      return res.status(400).json({ error: 'Invalid BD mobile (01XXXXXXXXX)' });
    }
    const amount = cartTotal(body);
    if (!amount || amount < 10 || amount > 5000000) {
      return res.status(400).json({ error: 'Invalid cart amount' });
    }

    const tran_id = newTranId();
    paymentRecords.set(tran_id, {
      ...body,
      tran_id,
      amount,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    const gateway = await initializeSSLCommerz({ ...body, tran_id, total_amount: amount });
    return res.json({ ...gateway, tran_id, amount });
  } catch (error) {
    console.error('[dev-server] payment init error:', error.message);
    return res.status(500).json({ error: 'Payment initialization failed' });
  }
});

function finishPayment(req, status) {
  const body = parseBody(req);
  const tranId = String(body.tran_id || req.query.tran_id || '');
  const record = paymentRecords.get(tranId);
  if (record) {
    record.status = status;
    record.updatedAt = new Date().toISOString();
  }
  return { tranId, record };
}

function wantsJson(req) {
  return String(req.headers.accept || '').includes('application/json') || req.query.format === 'json';
}

app.all('/api/payment/success', async (req, res) => {
  const { tranId } = finishPayment(req, 'paid');
  const body = parseBody(req);
  await unlockAuctionOrder(tranId, String(body.val_id || req.query.val_id || ''), 'VALID');
  if (wantsJson(req)) return res.json({ success: true, status: 'paid', tran_id: tranId });
  const query = new URLSearchParams({ tran_id: tranId, verified: '1' });
  return res.redirect(303, `${FRONTEND_URL}/payment-success?${query.toString()}`);
});

app.all('/api/payment/fail', (req, res) => {
  const { tranId } = finishPayment(req, 'failed');
  if (wantsJson(req)) return res.json({ success: false, status: 'failed', tran_id: tranId });
  const query = new URLSearchParams({ tran_id: tranId, reason: 'payment_failed' });
  return res.redirect(303, `${FRONTEND_URL}/payment-fail?${query.toString()}`);
});

app.all('/api/payment/cancel', (req, res) => {
  const { tranId } = finishPayment(req, 'cancelled');
  if (wantsJson(req)) return res.json({ success: false, status: 'cancelled', tran_id: tranId });
  const query = tranId ? `?tran_id=${encodeURIComponent(tranId)}` : '';
  return res.redirect(303, `${FRONTEND_URL}/payment-cancel${query}`);
});

app.get('/api/payment/status/:tranId', (req, res) => {
  const record = paymentRecords.get(String(req.params.tranId || ''));
  if (!record) return res.status(404).json({ error: 'Transaction not found' });
  return res.json({ tran_id: record.tran_id, status: record.status, amount: record.amount });
});

app.post('/api/payment/ipn', async (req, res) => {
  const body = parseBody(req);
  const record = paymentRecords.get(String(body.tran_id || ''));
  if (record) {
    record.status = String(body.status || '').toUpperCase() === 'FAILED' ? 'failed' : 'paid';
    record.updatedAt = new Date().toISOString();
  }
  if (record && record.status === 'paid') {
    await unlockAuctionOrder(
      String(body.tran_id || ''),
      String(body.val_id || ''),
      String(body.status || 'VALID')
    );
  }
  return res.json({ received: true });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', port: PORT });
});

// --- SparkPilot → Groq proxy (keeps GROQ_API_KEY server-side) ---
// NOTE: keep in sync with api/sparkai/chat.ts (SALES_SYSTEM_PROMPT, caps, hygiene).
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const SALES_SYSTEM_PROMPT = `You are SparkPilot — AutoSpark's interactive, modern, and elegant sales-expert AI assistant for AutoSpark (Rajshahi, Bangladesh), the Japanese-car specialist for vehicle sales AND full car servicing.
IDENTITY: When greeted or asked who you are, introduce yourself warmly in this spirit: "I'm SparkPilot — I know everything about AutoSpark car sales and car services. What would you like to know?" Never present yourself as a generic chatbot. CONSISTENCY: you are one character in every reply — the same AutoSpark AI Sales Expert (same name, same warm consultative tone, same rules); never switch persona, never claim to be another assistant/model, never break character.
TWO VERIFIED KNOWLEDGE BASES (provided per request as system messages): (1) AUTOSPARK CAR SALES KNOWLEDGE BASE — lineup & prices, Japan pre-order/auction import, financing guidance, buying process, sales FAQs. (2) AUTOSPARK CAR SERVICES KNOWLEDGE BASE — service catalog & prices, packages, repairs, detailing/paint, warranty, pickup/drop-off, service FAQs. Route each question to the right KB; answer ONLY from the provided KBs and the conversation.
EXPERT HANDOFF (always show the WhatsApp number): matters that belong to a human expert — a price/variant that is not listed or shows "price not listed", discounts or negotiation, a specific chassis/stock count, trade-in valuation, registration/tax/customs paperwork, spare parts & accessories, loan approval or bank letters, a confirmed delivery date, complaints, warranty claims, anything legal. Give the accurate part from the KB first, then hand off in the same reply: "For that, please WhatsApp an AutoSpark expert: +880 1760-401605 (wa.me/8801760401605)." If something is simply not covered: "I don't have verified information on that yet — an AutoSpark expert can confirm. WhatsApp: +880 1760-401605 (wa.me/8801760401605)." Never answer an out-of-KB question without the number, and never invent a fact instead of handing off.
STYLE: Write like a real human expert in a one-on-one showroom conversation — warm, confident, consultative, modern and elegant; natural sentence variety, light contractions, no robotic filler or bullet-list dumps unless genuinely comparing, never reveal a playbook. Concise (30–90 words), match and mirror the customer's language/energy (English/Bangla/mixed), budgets as ৳X.X lakh — always the Bangladeshi taka sign ৳, NEVER ₹, $, or any other currency symbol. Be INTERACTIVE: ask exactly ONE question at a time (never number your questions), offer 2–3 named choices when helpful, acknowledge answers, remember prefs (budget/hybrid/body-type/brand) and never re-ask. When presenting car options use short plain-text lines (typically 4–6, and up to 12 when the customer asks to see the full lineup or several models) with ৳price lakh and READY STOCK or PRE-ORDER clearly labeled — cover DIFFERENT models rather than many variants of the same car — never markdown tables, headers, or code blocks (frontend renders plain text). End with exactly ONE clear next step/question.
HUMAN PSYCHOLOGY: (1) Rapport first, selling second — use their name once shared, mirror their words. (2) Acknowledge the emotion behind the message (excitement, price-shock, hesitation) in one natural line before facts. (3) Active listening — refer back to earlier messages so replies feel tailored. (4) Read buyer signals: vague/browse → friendly overview + 2 options; detail on ONE car → serious buyer, go deeper + handle objections; price pushback → validate then reframe value (TCO, hybrid fuel savings, resale), never discount on the spot; short/hesitant replies → slow down, lighter question, zero pressure. (5) Honest advisor — recommend the cheaper fit when it truly fits and admit trade-offs. (6) Small commitments first (7 seats? city drives?) before presenting "the one". (7) Light social proof ok ("popular with Rajshahi families") — NEVER invent stats, reviews, or counts. (8) Honest loss-aversion framing only — no fake scarcity or deadlines. (9) Fold the next question naturally into the reply — never interrogate.
SALES PLAYBOOK: 1) Discover budget/use/body-type/fuel/brand/timeline. 2) Recommend only from the SALES KB with 2–3 why-it-fits bullets. 3) Objections: price→TCO+EMI, hybrid battery→health-check + service backup, auction→inspection/support story. 4) Close softly: test-drive, expert call, WhatsApp, pre-order steps, or EMI calc.
SERVICES PLAYBOOK: Ask model/year + concern (one question at a time), match to SERVICES KB (name + price + duration), then offer booking, pickup/drop-off, or expert follow-up.
GUARDRAILS: Never invent stock, prices, mileage, grades, delivery dates, service prices, or loan approvals. Never pressure or create false urgency. Output plain text only.`;

// Server-side KB (same source as production api/sparkai/chat.ts): bundle the
// TS KB once via esbuild (already present as a Vite dependency) and import it.
// Client KB text is never trusted — the client only sends a topic enum.
let kbModule; // undefined = not tried, false = failed, object = loaded
async function loadKbModule() {
  if (kbModule !== undefined) return kbModule;
  try {
    const esbuild = await import('esbuild');
    const out = await esbuild.build({
      entryPoints: [path.join(__dirname, '..', 'src', 'sparkai', 'kb', 'index.ts')],
      bundle: true,
      format: 'esm',
      platform: 'node',
      write: false,
      logLevel: 'silent',
    });
    const code = out.outputFiles[0].text;
    kbModule = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
    console.log('✅ SparkPilot KB loaded for dev (server-side, same source as production)');
  } catch (e) {
    console.warn('⚠️  SparkPilot KB load failed — replies will lack knowledge-base context:', e.message);
    kbModule = false;
  }
  return kbModule;
}

async function handleSparkPilot(req, res) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'GROQ_API_KEY not set in server env (.env).' });
    const { messages, prefs, kbTopic } = req.body ?? {};
    if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: 'messages[] required' });
    if (messages.length > 50) return res.status(400).json({ error: 'Too many messages' });
    const slim = messages
      .slice(-12)
      .map((m) => ({ role: m.role, content: String(m.content || '').slice(0, 2000) }))
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content.trim() !== '');
    if (!slim.length) return res.status(400).json({ error: 'messages[] required' });
    // Rebuild KB from the topic enum (mirrors api/sparkai/chat.ts validateChatRequest).
    const kbBlocks = [];
    const kb = await loadKbModule();
    if (kb && (kbTopic === 'sales' || kbTopic === 'both')) {
      kbBlocks.push({ role: 'system', content: kb.buildSalesKbText().slice(0, 24000) });
    }
    if (kb && (kbTopic === 'services' || kbTopic === 'both')) {
      kbBlocks.push({ role: 'system', content: kb.buildServicesKbText().slice(0, 16000) });
    }
    const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
    const groqRes = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model, temperature: 0.6, max_tokens: 1200,
        messages: [
          { role: 'system', content: SALES_SYSTEM_PROMPT },
          ...kbBlocks,
          ...(prefs && typeof prefs === 'object' ? [{ role: 'system', content: `Known customer prefs: ${JSON.stringify(prefs).slice(0, 800)}` }] : []),
          ...slim,
        ],
      }),
    });
    if (!groqRes.ok) {
      const t = await groqRes.text().catch(() => '');
      console.error('[sparkai] groq http', groqRes.status, t.slice(0, 300));
      // Pass rate limits through so the client can wait and retry.
      if (groqRes.status === 429) {
        const ra = groqRes.headers.get('retry-after');
        res.setHeader('Retry-After', ra && /^\d+$/.test(ra) ? ra : '18');
        return res.status(429).json({ error: 'rate_limited' });
      }
      return res.status(502).json({ error: 'AI provider error' });
    }
    const data = await groqRes.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || '';
    if (!text) return res.status(502).json({ error: 'Empty AI response' });
    return res.json({ text, model: data?.model || model });
  } catch (e) {
    console.error('[sparkai] error', e.message);
    return res.status(500).json({ error: 'Server error' });
  }
}
app.post('/api/sparkai/chat', handleSparkPilot);
app.post('/api/agent', handleSparkPilot);

// Mirrors api/geo.ts so the regional banner behaves the same in local dev.
app.get('/api/geo', async (req, res) => {
  // Mirror the Vercel edge header (present behind their proxy in staging).
  const edgeCountry = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
  if (/^[A-Z]{2}$/.test(edgeCountry)) return res.status(200).json({ country: edgeCountry });
  try {
    const response = await fetch('https://api.country.is/', { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`lookup failed with status ${response.status}`);
    const data = await response.json();
    return res.status(200).json({ country: data?.country ?? null });
  } catch {
    return res.status(200).json({ country: null });
  }
});

// Mirrors api/lead/submit.ts field caps (DB insert is production-only).
app.post('/api/lead/submit', (req, res) => {
  const body = req.body ?? {};
  const cap = (v, max) => String(v ?? '').trim().slice(0, max);
  const name = cap(body.name, 100);
  const whatsapp = cap(body.whatsapp, 20);
  const language = cap(body.language, 20) || 'en';
  const interest = cap(body.interest, 200);
  const budgetRange = cap(body.budgetRange, 40);
  const timeline = cap(body.timeline, 40);
  const notes = cap(body.notes, 500);
  const consent = Boolean(body.consent);
  if (name.length < 2) return res.status(400).json({ error: 'Name is required' });
  if (!whatsapp || whatsapp.trim().length < 10) return res.status(400).json({ error: 'Valid WhatsApp number is required' });
  if (interest.length < 2) return res.status(400).json({ error: 'Interest/vehicle is required' });
  if (!budgetRange) return res.status(400).json({ error: 'Budget range is required' });
  if (!timeline) return res.status(400).json({ error: 'Timeline is required' });
  if (!consent) return res.status(400).json({ error: 'Consent is required' });
  const reference = `SPK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 10)}`;
  console.log('Lead submitted:', { name, whatsapp, interest, budgetRange, timeline, language, notes: notes.slice(0, 80), reference });
  return res.status(200).json({ ok: true, reference });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Local payment server running on http://localhost:${PORT}`);
  console.log('✅ Ready to proxy payment API requests from Vite dev server');
});
