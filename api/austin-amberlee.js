import { createHash, randomUUID } from 'node:crypto';

const screeningUrl = 'https://www.theweddinggoats.com/austin-amberlee';
const checkoutHosts = new Set(['square.link', 'checkout.square.site']);

function renderScreening(res, status = 200, error = '', requestId = randomUUID()) {
  return res.status(status).send(screening
    .replace('TIP_REQUEST_ID', requestId)
    .replace('TIP_OPEN', error ? ' open' : '')
    .replace('TIP_ERROR', error ? '<p role="alert">' + error + '</p>' : ''));
}

async function startTipCheckout(req, res) {
  if (req.headers.origin !== new URL(screeningUrl).origin) {
    return res.status(403).end();
  }

  const form = typeof req.body === 'string' ? Object.fromEntries(new URLSearchParams(req.body)) : req.body;
  const amount = form?.amount;
  const requestId = form?.requestId;
  if (typeof amount !== 'string' || !/^\d{1,7}(?:\.\d{1,2})?$/.test(amount)
      || typeof requestId !== 'string' || !/^[a-f0-9-]{36}$/.test(requestId)) {
    return renderScreening(res, 400, 'Enter a tip amount in dollars and cents.');
  }

  const [dollars, cents = ''] = amount.split('.');
  const amountInCents = Number(dollars) * 100 + Number(cents.padEnd(2, '0'));
  if (amountInCents < 100) {
    return renderScreening(res, 400, 'Enter a tip amount of at least $1.', requestId);
  }

  const accessToken = process.env.SQUARE_ACCESS_TOKEN;
  const locationId = process.env.SQUARE_LOCATION_ID;
  const isProduction = process.env.SQUARE_ENVIRONMENT?.toLowerCase() === 'production';
  const unavailable = 'Square checkout is temporarily unavailable. Please try again later.';
  if (!accessToken || !locationId || !isProduction) {
    return renderScreening(res, 503, unavailable, requestId);
  }

  try {
    const response = await fetch('https://connect.squareup.com/v2/online-checkout/payment-links', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        'Square-Version': '2026-08-19'
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        idempotency_key: createHash('sha256').update('austin-amberlee-tip:' + requestId + ':' + amountInCents).digest('hex').slice(0, 45),
        quick_pay: {
          name: 'Wedding Film Tip | Austin + Amberlee',
          price_money: { amount: amountInCents, currency: 'USD' },
          location_id: locationId
        },
        checkout_options: { allow_tipping: false, redirect_url: screeningUrl }
      })
    });
    if (!response.ok) {
      console.error('Square tip checkout rejected:', response.status);
      return renderScreening(res, 502, unavailable, requestId);
    }

    const result = await response.json();
    const checkoutUrl = new URL(result.payment_link.url);
    if (checkoutUrl.protocol !== 'https:' || !checkoutHosts.has(checkoutUrl.hostname)) {
      return renderScreening(res, 502, unavailable, requestId);
    }

    res.setHeader('Location', checkoutUrl.href);
    return res.status(303).end();
  } catch (error) {
    console.error('Square tip checkout failed:', error.name);
    return renderScreening(res, 502, unavailable, requestId);
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'same-origin');

  if(req.method==='POST' && req.query?.notes==='1'){
    res.setHeader('Content-Type','application/json');
    if(!req.headers['content-type']?.startsWith('application/json') || req.body?.website) return res.status(400).json({});
    const {op,item,owner_key,signature,note}=req.body||{};
    const result=await fetch('https://jjzjqjvdnaeuftptvmyw.supabase.co/rest/v1/rpc/twg_notes',{
      method:'POST',headers:{apikey:'sb_publishable_QPQY6u-wJBKULuaEgsG4lA_KiWCwhN4','Content-Type':'application/json'},
      body:JSON.stringify({book_key:'0e7ad18e2c256d629ca115d88981c4f879fef6d387d4402d',op,item,owner_key,signature,note})
    });
    if(!result.ok)return res.status(400).json({});
    return res.json(await result.json());
  }
  if (req.method === 'GET') return renderScreening(res);
  if (req.method === 'POST') return startTipCheckout(req, res);
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).end();
}

const styles = `<style>
:root{--paper:#f7f3eb;--paper2:#eee7dc;--ink:#1e1d1a;--muted:#746d63;--line:rgba(30,29,26,.14);--accent:#8f7459;--dark:#24211d}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 'DM Sans',system-ui,sans-serif}
main{width:min(100% - 2rem,68rem);margin:auto;padding-bottom:3rem}
header{text-align:center;padding:1.5rem 0;border-bottom:1px solid var(--line);font-size:.75rem;letter-spacing:.22em;text-transform:uppercase}
.intro{text-align:center;padding:clamp(2rem,5vw,4rem) 0 1.25rem}
h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.05}
h1{font-size:clamp(2.7rem,7vw,5.8rem);margin:.12em 0 0}
.kicker{margin:0}
.kicker,.actions a,.actions button,.review-invite a,.tip summary{font-family:inherit;font-size:.68rem;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.note{max-width:39rem;margin:0 auto 2rem;color:var(--ink);text-align:center}
.note h2{font-size:1.65rem;margin:0 0 .5rem}
.signature{font-family:Georgia,serif;font-style:italic;color:var(--muted)}
.screen{position:relative;display:grid;place-items:center;aspect-ratio:3/2;background:var(--paper2);overflow:hidden}
.screen img{width:100%;height:100%;object-fit:cover;filter:saturate(1.17)}
.screen,video{border-radius:1.25rem}
.screen button{position:absolute}
button{min-height:44px;font:inherit;border:1px solid var(--dark);border-radius:999px;padding:.6rem 1.15rem;cursor:pointer}
button{background:var(--dark);color:var(--paper)}
.screen button{display:grid;place-items:center;width:44px;height:44px;padding:0;background:transparent;color:#fff;border:0;border-radius:0;box-shadow:none;filter:drop-shadow(0 1px 3px #0008)}
.screen button svg{width:24px;height:24px}
.screen button:hover{background:transparent;opacity:.8}
.screen button:focus-visible{outline:2px solid var(--paper);outline-offset:4px}
[hidden]{display:none!important}
video{width:min(100%,120svh);aspect-ratio:3/2;display:block;margin-inline:auto;object-fit:contain;background:var(--dark)}
.actions{display:flex;flex-wrap:wrap;justify-content:center;gap:.25rem 1.75rem;margin-top:.9rem}
.actions a,.actions button{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:0;border-radius:0;background:transparent;text-decoration:none}
.actions svg{width:24px;height:24px}
.actions a:hover,.actions button:hover{color:var(--dark)}
.actions a:focus-visible,.actions button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
#share-status{text-align:center;color:var(--muted)}
.review-invite{text-align:center;max-width:32rem;margin:2rem auto 0;padding-top:1.25rem;border-top:1px solid var(--line)}
.review-invite p{margin:0 0 .55rem;color:var(--muted)}
.review-invite a{text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:1px;text-underline-offset:.34em}
.review-invite a:hover{text-decoration-thickness:2px}
.review-invite a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.tip summary{cursor:pointer;display:list-item;width:max-content;margin-inline:auto;text-decoration:underline;text-decoration-color:var(--accent);text-underline-offset:.34em}
.tip form{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.65rem;margin-top:1rem}
.tip input{width:6.5rem;min-height:44px;padding:.55rem;border:1px solid var(--line);border-radius:.35rem;background:#fffdf9;color:var(--ink);font:inherit}
.tip [role="alert"]{margin-top:1rem}

#book{max-width:34rem;text-align:center;margin:2rem auto;border-top:1px solid var(--line);padding-top:2rem}
#book h2{font:normal 2.2rem Georgia,serif;margin:0}
#book form{display:grid;text-align:left;gap:.8rem;margin:1rem auto}
#book input,#book textarea{display:block;width:100%;box-sizing:border-box;background:transparent;border:1px solid var(--accent);color:inherit;font:1rem/1.5 Georgia;padding:.75rem;margin-top:.35rem;border-radius:6px}
#book article{border-top:1px solid var(--line);margin-top:1.5rem;padding:1rem;overflow-wrap:anywhere;break-inside:avoid}
#book article p{white-space:pre-wrap;font:1.2rem/1.55 Georgia}
#book cite{display:block;font:italic 1.6rem "Snell Roundhand","Segoe Script",Georgia,serif;color:#795c42}
#book article button,#keepsake{background:transparent;color:inherit;border:0;text-decoration:underline;font-size:.9rem}
@media print{
main>*:not(.intro):not(:has(#book)):not(#book),main *:has(>#book)>*:not(#book),#book form,#book button,#book>p,.intro .kicker,body>div{display:none!important}
#book{border:none;margin:auto}#book:before{content:"";display:block;height:50mm;background:center/cover url('/assets/images/austin-amberlee-share.jpg');print-color-adjust:exact}
}
</style>`;

const shareMeta = `<meta property="og:type" content="website">
<meta property="og:site_name" content="The Wedding Goats">
<meta property="og:title" content="Austin + Amberlee | The Wedding Goats">
<meta property="og:description" content="Austin and Amberlee’s wedding film screening.">
<meta property="og:url" content="https://www.theweddinggoats.com/austin-amberlee">
<meta property="og:image" content="https://www.theweddinggoats.com/assets/images/austin-amberlee-share.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="800">
<meta property="og:image:alt" content="Austin and Amberlee holding hands during their wedding ceremony">
<meta name="twitter:card" content="summary_large_image">`;

const screening = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Austin + Amberlee | The Wedding Goats</title>
${shareMeta}
${styles}
</head>
<body>
<main>
<header>The Wedding Goats</header>
<section class="intro" aria-labelledby="couple">
  <p class="kicker">Your wedding film</p>
  <h1 id="couple">Austin + Amberlee</h1>
</section>
<section class="note" aria-labelledby="letter">
  <h2 id="letter">Austin and Amberlee,</h2>
  <p>We keep coming back to the way you two looked at each other while holding hands at the altar. We hope this film takes you back to that moment, lets you hear the voices you love, and gives you a chance to notice a few things you missed the first time around.</p>
  <p>Thank you for trusting us to capture your day.</p>
  <p class="signature">The Wedding Goats</p>
</section>
<section class="screen" id="cover" aria-label="Watch the wedding film">
  <img src="/assets/images/austin-amberlee-vows-hd.webp" alt="" width="3240" height="2160">
  <button type="button" id="watch" aria-label="Play wedding film"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5 20 12 7 20.5Z"/></svg></button>
</section>
<section id="player" hidden aria-label="Wedding film">
  <video controls playsinline preload="none" poster="/assets/images/austin-amberlee-vows-hd.webp"></video>
</section>
  <div class="actions">
    <a href="https://www.dropbox.com/scl/fi/tt9otw8g5u83o8rifoqby/Austin-Amberlee.mp4?rlkey=hscwnk2unbe3csvzy6mhigzfm&amp;dl=1" aria-label="Download your film" title="Download your film"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg></a>
    <button type="button" id="write" title="Leave a love note" aria-label="Leave a love note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg></button>
    <button type="button" id="share" aria-label="Share with family" title="Share with family"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2"/></svg></button>
  </div>
  <p role="status" id="share-status"></p>
  <section id="book" aria-labelledby="bookTitle">
    <h2 id="bookTitle">Love Notes</h2>
    <p>What moment made you smile? Leave Austin and Amberlee a memory or a wish for the years ahead.</p>
    <form id="letterForm">
      <label>Your name<input name="signature" autocomplete="name" maxlength="60" required></label>
      <label>Your note<textarea rows="4" name="note" maxlength="600" required></textarea></label>
      <input name="website" hidden tabindex="-1" autocomplete="off">
      <small>Anyone with the film link can read your name and note. Please leave out links and private details.</small>
      <button>Leave a note</button>
    </form>
    <p role="status" id="feedback"></p>
    <button id="keepsake" hidden>Print or save as PDF</button>
    <div id="letters"></div>
  </section>
  <aside class="review-invite" aria-label="Raw wedding footage">
    <p>Want to see more from your wedding day? Raw footage includes unedited clips captured throughout the day. If you’d like a copy, reach out to us for availability, pricing, and delivery details.</p>
    <a href="mailto:trajuan@theweddinggoats.com?subject=Austin%20%2B%20Amberlee%20%E2%80%94%20Raw%20Footage">Ask About Raw Footage</a>
  </aside>
  <aside class="review-invite" aria-label="Google review invitation">
    <p>If you’d like to share what it was like working with us, we’d be grateful for a Google review. It helps other couples find The Wedding Goats.</p>
    <a href="https://maps.app.goo.gl/jxG4RarM5c9pqG1u7" target="_blank" rel="noopener noreferrer">Leave a Google Review</a>
  </aside>
  <aside class="review-invite" aria-label="Optional tip">
    <p>If you’d like to leave a tip, it’s entirely optional, and we sincerely appreciate it.</p>
    <details class="tip"TIP_OPEN>
      <summary>Leave a Tip</summary>
      <form method="post" action="/austin-amberlee">
        <input type="hidden" name="requestId" value="TIP_REQUEST_ID">
        <label for="tip-amount">Amount (USD)</label>
        <input type="number" id="tip-amount" name="amount" min="1" step="0.01" inputmode="decimal" required>
        <button type="submit">Continue to Square</button>
      </form>
      TIP_ERROR
    </details>
  </aside>
</main>
<script>
const player = document.querySelector('#player');
const video = player.querySelector('video');
document.querySelector('#watch').addEventListener('click', () => {
  document.querySelector('#cover').hidden = true;
  player.hidden = false;
  if (!video.src) video.src = 'https://www.dropbox.com/scl/fi/tt9otw8g5u83o8rifoqby/Austin-Amberlee.mp4?rlkey=hscwnk2unbe3csvzy6mhigzfm&raw=1';
  video.focus({preventScroll:true});
  player.scrollIntoView({block:'start'});
  video.play().catch(() => {});
});
document.querySelector('#share').addEventListener('click', async () => {
  const status = document.querySelector('#share-status');
  try {
    await navigator.clipboard.writeText(location.origin + '/austin-amberlee');
    status.textContent = 'Screening link copied.';
  } catch {
    status.textContent = 'Copy the screening link from your browser’s address bar.';
  }
});

{
const el=id=>document.getElementById(id), form=el('letterForm'), feedback=el('feedback');
const owner=new URLSearchParams(location.hash.slice(1)).get('manage')||sessionStorage.getItem('aaBook')||'';
if(location.hash.startsWith('#manage=')){
 sessionStorage.setItem('aaBook',owner);
 history.replaceState(null,'',location.pathname);
}
el('write').onclick=()=>{el('book').scrollIntoView();form.elements.signature.focus({preventScroll:true})};
el('keepsake').onclick=()=>window.print();
async function refresh(op='list',item=null,fields={}){
 const resp=await fetch('/api/austin-amberlee?notes=1',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,item,owner_key:owner,...fields})});
 if(!resp.ok)throw Error();
 const data=await resp.json();
 el('keepsake').hidden=!data.manager||!data.notes.length;
 el('letters').replaceChildren(...data.notes.map(n=>{
 const card=document.createElement('article');
 function add(tag,t){const child=document.createElement(tag);child.textContent=t;card.append(child);return child}
 add('p',n.message);add('cite',(n.loved?'♥  ':'')+n.name);
 if(data.manager)for(const action of ['heart','remove']){
 const btn=add('button',action==='heart'?(n.loved?'Undo heart':'Heart'):'Remove');
 btn.onclick=async()=>{
 if(action==='remove'&&!confirm('Permanently remove this note?'))return;
 btn.disabled=true;
 try{await refresh(action,n.id)}catch{feedback.textContent='Could not update this note. Please retry.';btn.disabled=false}
 }};
 return card;
 }));
}
form.onsubmit=async e=>{
 e.preventDefault();
 const fields=Object.fromEntries(new FormData(form));
 if(!fields.signature.trim()||!fields.note.trim()||/https?:|www[.]/i.test(fields.note+fields.signature)){feedback.textContent='Add your name and a note without links.';return}
 const btn=form.querySelector('button');btn.disabled=true;feedback.textContent='Saving…';
 try{await refresh('add',crypto.randomUUID(),fields);form.reset();feedback.textContent='Thank you! Your note is in the guestbook.'}
 catch{feedback.textContent='We couldn’t confirm your note. Please try again in a minute.'}
 finally{btn.disabled=false}
};
refresh().catch(()=>feedback.textContent='Unable to load notes. Please refresh to try again.');
}
</script>
</body>
</html>
`;
