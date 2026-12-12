import { resolveMx, resolve4, resolve6 } from 'node:dns/promises';
import { createHash } from 'node:crypto';
const RECIPIENTS = ['trajuan@theweddinggoats.com', 'iesha@theweddinggoats.com'];
const SENDER = 'trajuan@theweddinggoats.com';

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT = 5;
const recentInquiries = globalThis.__weddingGoatsRecentInquiries ||= new Map();
const DUPLICATE_WINDOW = 60 * 60 * 1000;
const rateBuckets = globalThis.__weddingGoatsInquiryRateBuckets || new Map();
globalThis.__weddingGoatsInquiryRateBuckets = rateBuckets;

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function clean(value = '') {
  return String(value).trim();
}

function formatDate(value) {
  if (!value) return 'Not provided';
  const d = new Date(`${value}T12:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric'
  }).format(d);
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (Array.isArray(forwarded)) return forwarded[0] || 'unknown';
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim() || 'unknown';
  return req.headers['x-real-ip'] || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter((timestamp) => now - timestamp < RATE_WINDOW_MS);
  recent.push(now);
  rateBuckets.set(ip, recent);

  if (rateBuckets.size > 1000) {
    for (const [key, values] of rateBuckets.entries()) {
      const active = values.filter((timestamp) => now - timestamp < RATE_WINDOW_MS);
      if (active.length) rateBuckets.set(key, active);
      else rateBuckets.delete(key);
    }
  }

  return recent.length > RATE_LIMIT;
}

function looksLikeHumanName(value) {
  const name = clean(value);
  if (name.length < 2 || name.length > 60) return false;
  if (/https?:\/\/|www\.|@|\d/.test(name)) return false;
  if (!/^[\p{L}][\p{L}\p{M}' .-]*$/u.test(name)) return false;

  const compact = name.replace(/[^A-Za-z]/g, '');
  if (compact.length >= 18) {
    const caseTransitions = (compact.match(/[a-z][A-Z]|[A-Z][a-z]/g) || []).length;
    if (caseTransitions >= 5) return false;
  }
  return true;
}

function isValidWeddingDate(value) {
  const dateText = clean(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) return false;

  const wedding = new Date(`${dateText}T12:00:00Z`);
  if (Number.isNaN(wedding.getTime())) return false;

  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12));
  const latest = new Date(today);
  latest.setUTCFullYear(latest.getUTCFullYear() + 5);

  return wedding >= today && wedding <= latest;
}

function isValidPhone(value) {
  const phone = clean(value);
  if (!phone) return true;
  if (/https?:\/\/|www\.|@/.test(phone)) return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function looksSuspiciousText(value, minLength = 2) {
  const text = clean(value);
  if (text.length < minLength || text.length > 2000) return true;
  if (/https?:\/\/|\[url|<a\s/i.test(text)) return true;
  return false;
}

async function emailDomainStatus(domain) {
  // DNS outages must not cause legitimate inquiries to disappear.
  let timer;
  try {
    return await Promise.race([ (async () => {
      try {
        const mx = await resolveMx(domain);
        if (mx.some(x => x.exchange === '' || x.exchange === '.')) return 'invalid';
        if (mx.length) return 'valid';
      } catch (e) {
        if (!['ENODATA','ENOTFOUND'].includes(e.code)) return 'unknown';
        if (e.code === 'ENOTFOUND') return 'invalid';
      }
      const addresses = await Promise.allSettled([resolve4(domain), resolve6(domain)]);
      if (addresses.some(x => x.status === 'fulfilled' && x.value.length)) return 'valid';
      return addresses.every(x => x.status === 'rejected' && ['ENODATA','ENOTFOUND'].includes(x.reason?.code)) ? 'invalid' : 'unknown';
    })(), new Promise(resolve => { timer = setTimeout(() => resolve('unknown'), 1800); }) ]);
  } finally { clearTimeout(timer); }
}

function spamSignals({yourName, partnerName, weddingDate, vision, emailAddress, formStartedAt, domainStatus}) {
  const reasons = [];
  let score = 0;
  const add = (points, reason) => { score += points; reasons.push(reason); };
  if (clean(yourName).toLowerCase() === clean(partnerName).toLowerCase()) add(15, 'Matching partner names');
  if (Date.parse(weddingDate + 'T23:59:59Z') - Date.now() < 7 * 86400000) add(10, 'Wedding within seven days');
  if (domainStatus === 'invalid') add(40, 'Email domain has no mail routing');
  if (['mailinator.com','yopmail.com','guerrillamail.com','tempmail.com','10minutemail.com'].includes(emailAddress.split('@')[1])) add(40, 'Disposable email domain');
  const elapsed = Date.now() - Number(formStartedAt);
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) add(25, 'Very fast submission');
  if (/\b(guest post|buy backlinks|seo services|increase your rankings|crypto investment|wire transfer|overpayment)\b/i.test(vision)) add(30, 'Possible solicitation or payment scam language');
  return {score,reasons};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let fingerprint;
  let claimed = false;
  let delivered = false;
  try {
    const {
      yourName,
      partnerName,
      email,
      phone,
      weddingDate,
      venueOrCity,
      filmPackage,
      vision,
      planner,
      heard,
      acknowledgement,
      website,
      formStartedAt
    } = req.body || {};

    // Honeypot: silently accept bot submissions without sending email.
    if (clean(website)) return res.status(200).json({ ok: true });

    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return res.status(429).json({ ok: false, error: 'Too many inquiry attempts. Please try again shortly.' });
    }

    const required = [yourName, partnerName, email, weddingDate, venueOrCity, vision, acknowledgement];
    if (required.some((value) => !clean(value))) {
      return res.status(400).json({ ok: false, error: 'Missing required fields' });
    }

    if (!looksLikeHumanName(yourName) || !looksLikeHumanName(partnerName)) {
      return res.status(400).json({ ok: false, error: 'Please enter valid names' });
    }

    const emailAddress = clean(email).toLowerCase();
    if (emailAddress.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailAddress)) {
      return res.status(400).json({ ok: false, error: 'Invalid email address' });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({ ok: false, error: 'Invalid phone number' });
    }

    if (!isValidWeddingDate(weddingDate)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid upcoming wedding date' });
    }

    if (looksSuspiciousText(venueOrCity, 2) || looksSuspiciousText(vision, 10)) {
      return res.status(400).json({ ok: false, error: 'Please check the wedding details and try again' });
    }

    if (clean(acknowledgement) !== 'Confirmed') {
      return res.status(400).json({ ok: false, error: 'Please confirm the inquiry acknowledgement' });
    }

    const domainStatus = await emailDomainStatus(emailAddress.split('@')[1]);
    const risk = spamSignals({yourName, partnerName, weddingDate, vision, emailAddress, formStartedAt, domainStatus});
    fingerprint = createHash('sha256').update(JSON.stringify([emailAddress, clean(yourName).toLowerCase(), clean(partnerName).toLowerCase(), clean(weddingDate), clean(venueOrCity).toLowerCase(), clean(vision).toLowerCase()])).digest('hex');
    const now = Date.now();
    for (const [key, expires] of recentInquiries) if (expires <= now) recentInquiries.delete(key);
    if (recentInquiries.has(fingerprint)) return res.status(200).json({ok:true});
    if (recentInquiries.size < 5000) {
      recentInquiries.set(fingerprint, now + DUPLICATE_WINDOW);
      claimed = true;
    }
    const tenantId = process.env.MICROSOFT_TENANT_ID;
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;

    if (!tenantId || !clientId || !clientSecret) {
      console.error('Missing Microsoft environment variables');
      return res.status(500).json({ ok: false, error: 'Email service is not configured' });
    }

    const tokenResponse = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'https://graph.microsoft.com/.default',
        grant_type: 'client_credentials'
      })
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error('Microsoft token request failed', tokenResponse.status, tokenData?.error);
      return res.status(502).json({ ok: false, error: 'Unable to authenticate email service' });
    }

    const couple = `${clean(yourName)} + ${clean(partnerName)}`;
    const prettyDate = formatDate(clean(weddingDate));
    const subject = `${risk.score >= 25 ? '[Review inquiry] ' : ''}New Wedding Inquiry — ${couple} — ${prettyDate}`;

    const html = `
      <div style="margin:0;padding:32px;background:#f7f3eb;font-family:Arial,Helvetica,sans-serif;color:#1e1d1a;">
        <div style="max-width:700px;margin:0 auto;background:#fffdf9;border:1px solid #ddd5ca;">
          <div style="padding:34px 40px 20px;border-bottom:1px solid #e5ddd2;">
            <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#746d63;margin-bottom:12px;">The Wedding Goats</div>
            <h1 style="font-size:30px;line-height:1.2;font-weight:400;margin:0 0 8px;">New Wedding Inquiry</h1>
            <div style="font-size:16px;color:#5f5951;">${escapeHtml(couple)} · ${escapeHtml(prettyDate)}</div>
          </div>
          <div style="padding:30px 40px;">
            ${risk.score >= 25 ? `<p style="background:#fff0d5;padding:12px;color:#6b4816;"><strong>Possible spam — review before replying.</strong><br>${escapeHtml(risk.reasons.join("; "))}</p>` : ""}
            <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1.5px;margin:0 0 14px;">Couple</h2>
            <p style="margin:0 0 26px;font-size:17px;line-height:1.6;"><strong>${escapeHtml(couple)}</strong></p>

            <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1.5px;margin:0 0 14px;">Contact</h2>
            <p style="margin:0 0 26px;font-size:15px;line-height:1.75;">
              Email: <a href="mailto:${escapeHtml(emailAddress)}">${escapeHtml(emailAddress)}</a><br>
              Phone: ${escapeHtml(clean(phone) || 'Not provided')}
            </p>

            <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1.5px;margin:0 0 14px;">Wedding</h2>
            <p style="margin:0 0 26px;font-size:15px;line-height:1.75;">
              Date: ${escapeHtml(prettyDate)}<br>
              Venue / City: ${escapeHtml(clean(venueOrCity))}<br>
              Planner: ${escapeHtml(clean(planner) || 'Not provided')}
            </p>

            <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1.5px;margin:0 0 14px;">Interested In</h2>
            <p style="margin:0 0 26px;font-size:15px;line-height:1.7;">${escapeHtml(clean(filmPackage) || 'Not sure yet')}</p>

            <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1.5px;margin:0 0 14px;">What They Want to Remember Most</h2>
            <p style="margin:0 0 26px;font-size:15px;line-height:1.75;white-space:pre-wrap;">${escapeHtml(clean(vision))}</p>

            <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1.5px;margin:0 0 14px;">How They Found Us</h2>
            <p style="margin:0;font-size:15px;line-height:1.7;">${escapeHtml(clean(heard) || 'Not provided')}</p>
          </div>
          <div style="padding:20px 40px;background:#eee7dc;color:#625c54;font-size:12px;line-height:1.6;">
            Reply to this email to respond directly to ${escapeHtml(clean(yourName))}.
          </div>
        </div>
      </div>`;

    const graphResponse = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(SENDER)}/sendMail`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: {
          subject,
          body: { contentType: 'HTML', content: html },
          toRecipients: RECIPIENTS.map((address) => ({ emailAddress: { address } })),
          replyTo: [{ emailAddress: { address: emailAddress, name: couple } }]
        },
        saveToSentItems: true
      })
    });

    if (!graphResponse.ok) {
      const graphText = await graphResponse.text();
      console.error('Microsoft sendMail failed', graphResponse.status, graphText.slice(0, 500));
      return res.status(502).json({ ok: false, error: 'Unable to send inquiry email' });
    }

    delivered = true;
    try {
      const key=process.env.CLIENT_PORTAL_DB_KEY;
      if(!key)throw Error('Inquiry database not configured');
      const headers={apikey:key,'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates,return=minimal'};
      if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key;
      const saved=await fetch('https://jjzjqjvdnaeuftptvmyw.supabase.co/rest/v1/twg_inquiries?on_conflict=fingerprint',{method:'POST',headers,signal:AbortSignal.timeout(5000),body:JSON.stringify({fingerprint,couple_name:clean(yourName)+' & '+clean(partnerName),email:emailAddress,phone:clean(phone).slice(0,64),wedding_date:clean(weddingDate),venue:clean(venueOrCity).slice(0,2000),package_name:clean(filmPackage).slice(0,200),vision:clean(vision).slice(0,2000),planner:clean(planner).slice(0,200),referral:clean(heard).slice(0,200),risk_score:risk.score})});
      if(!saved.ok)throw Error('Inquiry database write failed');
    }catch(e){console.error('Inquiry dashboard storage failed',e.message);}
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Inquiry endpoint error', error?.message || error);
    return res.status(500).json({ ok: false, error: 'Unexpected server error' });
  } finally {
    if (claimed && !delivered) recentInquiries.delete(fingerprint);
  }
}
