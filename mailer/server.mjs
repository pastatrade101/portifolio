// Quote form → email for the portfolio at pastatrade101.com.
//
// The contact page posts its four fields (name, email, business, need) to POST /send-quote.
// This sends one email through Resend to MAIL_TO and to the business inbox (info@pastatrade101.com),
// with Reply-To set to the visitor, so a reply from either inbox goes straight to them. The Resend key lives only in the server's env file, never in
// the static site. No dependencies: Node 22's fetch and FormData do the work.
//
// Env: RESEND_API_KEY, MAIL_TO (required; several addresses may be comma-separated); MAIL_ALSO (default
// info@pastatrade101.com, added to every email; set it empty to stop), MAIL_FROM, ALLOWED_ORIGINS, PORT,
// DRY_RUN=1 (optional).

import http from 'node:http';

const KEY = process.env.RESEND_API_KEY || '';
const list = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);
const MAIN_TO = list(process.env.MAIL_TO);
// every quote also reaches the business inbox, whatever the server's env file says (one copy each, no repeats)
const TO = [...new Set([...MAIN_TO, ...list(process.env.MAIL_ALSO ?? 'info@pastatrade101.com')].map((x) => x.toLowerCase()))];
const FROM = process.env.MAIL_FROM || 'Pastory Joseph website <quotes@pastatrade101.com>';
const PORT = Number(process.env.PORT || 8080);
const DRY_RUN = process.env.DRY_RUN === '1';
const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://pastatrade101.com,https://www.pastatrade101.com')
  .split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);

if (!MAIN_TO.length || (!KEY && !DRY_RUN)) {
  console.error('[quote-mail] RESEND_API_KEY and MAIL_TO are required');
  process.exit(1);
}

// Five requests an hour from one address is plenty for a person and stops a script.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  const over = recent.length >= MAX_PER_WINDOW;
  if (!over) recent.push(now);
  hits.set(ip, recent);
  return over;
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, list] of hits) if (!list.some((t) => now - t < WINDOW_MS)) hits.delete(ip);
}, 10 * 60 * 1000).unref();

const MAX_BODY = 64 * 1024;
const LIMITS = { name: 120, email: 200, business: 300, need: 5000 };
const LABELS = { industry: 'Kind of business', name: 'Name', email: 'Email', business: 'Business and current website', need: 'What the site must do' };
const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// fetch() sends multipart FormData; without JavaScript the form falls back to text/plain lines.
async function parse(req) {
  const type = String(req.headers['content-type'] || '');
  const buf = await readBody(req);
  if (/^text\/plain/i.test(type)) {
    const out = new Map();
    for (const line of buf.toString('utf8').split(/\r?\n/)) {
      const i = line.indexOf('=');
      if (i > 0) out.set(line.slice(0, i), line.slice(i + 1));
    }
    return out;
  }
  if (/^application\/json/i.test(type)) return new Map(Object.entries(JSON.parse(buf.toString('utf8') || '{}')));
  const form = await new Response(buf, { headers: { 'content-type': type } }).formData();
  return new Map([...form.entries()].filter(([, v]) => typeof v === 'string'));
}

function send(res, wantsJson, status, message) {
  if (wantsJson) {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ ok: status < 300, message }));
    return;
  }
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quote request</title><body style="font:18px/1.5 system-ui,sans-serif;max-width:36rem;margin:4rem auto;padding:0 1rem"><p>${esc(message)}</p><p><a href="/contact/">Back to the contact page</a></p></body>`);
}

const server = http.createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  if (req.method === 'GET' && path === '/health') return send(res, true, 200, 'ok');
  if (path !== '/send-quote') return send(res, true, 404, 'Not found.');
  if (req.method !== 'POST') return send(res, true, 405, 'Use POST.');

  const wantsJson = /application\/json/i.test(String(req.headers.accept || ''));
  const origin = String(req.headers.origin || '').replace(/\/+$/, '');
  if (origin && !ORIGINS.includes(origin)) return send(res, wantsJson, 403, 'Not allowed.');

  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (limited(ip)) return send(res, wantsJson, 429, 'Too many requests. Please try again in an hour, or write by email.');

  let fields;
  try {
    fields = await parse(req);
  } catch (err) {
    return send(res, wantsJson, err.status || 400, 'The form could not be read.');
  }

  const v = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    v[key] = String(fields.get(key) || '').trim();
    if (!v[key] || v[key].length > max) return send(res, wantsJson, 422, `Check the field "${LABELS[key]}".`);
  }
  // the kind of business (step 1); optional so a page cached before the two steps still sends
  v.industry = String(fields.get('industry') || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 80);
  v.name = v.name.replace(/[\r\n]+/g, ' ');
  v.business = v.business.replace(/[\r\n]+/g, ' ');
  if (!EMAIL_RE.test(v.email)) return send(res, wantsJson, 422, 'Check the email address.');

  const subject = `Quote request${v.industry ? ` · ${v.industry}` : ''}: ${v.business} (${v.name})`.slice(0, 200);
  const keys = [...(v.industry ? ['industry'] : []), ...Object.keys(LIMITS)];
  const text = keys.map((k) => `${LABELS[k]}:\n${v[k]}`).join('\n\n') +
    '\n\nSent from the contact form on pastatrade101.com. Reply to this email to answer them.';
  const html = `<h2 style="font-family:system-ui,sans-serif">New quote request</h2>` +
    keys.map((k) => `<p style="font-family:system-ui,sans-serif"><strong>${LABELS[k]}</strong><br>${esc(v[k]).replace(/\n/g, '<br>')}</p>`).join('') +
    `<p style="font-family:system-ui,sans-serif;color:#666">Sent from the contact form on pastatrade101.com. Reply to this email to answer them.</p>`;

  if (DRY_RUN) {
    console.log(`[quote-mail] dry run: would send "${subject}" to ${TO.join(', ')}`);
    return send(res, wantsJson, 200, 'Your quote request is in. I reply by email.');
  }

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: TO, reply_to: v.email, subject, text, html }),
      signal: AbortSignal.timeout(15000)
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error(`[quote-mail] Resend refused: ${r.status} ${data.name || ''} ${data.message || ''}`);
      return send(res, wantsJson, 502, 'Not sent. Please try again, or write by email.');
    }
    console.log(`[quote-mail] sent ${data.id}`);
    return send(res, wantsJson, 200, 'Your quote request is in. I reply by email.');
  } catch (err) {
    console.error(`[quote-mail] send failed: ${err.message}`);
    return send(res, wantsJson, 502, 'Not sent. Please try again, or write by email.');
  }
});

server.listen(PORT, () => console.log(`[quote-mail] listening on :${PORT}${DRY_RUN ? ' (dry run)' : ''}`));
