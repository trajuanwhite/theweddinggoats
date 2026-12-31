import { createHash, randomUUID } from 'node:crypto';

const screeningUrl = 'https://www.theweddinggoats.com/carleigh-chance';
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
        idempotency_key: createHash('sha256').update('carleigh-chance-tip:' + requestId + ':' + amountInCents).digest('hex').slice(0, 45),
        quick_pay: {
          name: 'Wedding Film Tip | Carleigh + Chance',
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
.actions{display:flex;flex-wrap:wrap;justify-content:center;gap:.25rem clamp(.5rem,5vw,1.75rem);margin-top:.9rem}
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
#book{border:none;margin:auto}
}
</style>`;

const shareMeta = `<meta property="og:type" content="website">
<meta property="og:site_name" content="The Wedding Goats">
<meta property="og:title" content="Carleigh + Chance | The Wedding Goats">
<meta property="og:description" content="Carleigh and Chance’s wedding film screening.">
<meta property="og:url" content="https://www.theweddinggoats.com/carleigh-chance">
<meta name="twitter:card" content="summary">`;

const screening = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Carleigh + Chance | The Wedding Goats</title>
${shareMeta}
${styles}
</head>
<body>
<main>
<header>The Wedding Goats</header>
<section class="intro" aria-labelledby="couple">
  <p class="kicker">Your wedding film</p>
  <h1 id="couple">Carleigh + Chance</h1>
  <p class="kicker" style="margin-top:1rem">October 24, 2026 · Sainte Terre · Benton, Louisiana</p>
</section>
<section class="note" aria-labelledby="letter">
  <h2 id="letter">Carleigh and Chance,</h2>
  <p>Your wedding film is ready! We hope it brings you right back to Sainte Terre and all the moments you shared there.</p>
  <p>Thank you for trusting us to capture your day.</p>
  <p class="signature">The Wedding Goats</p>
</section>
<section id="player" aria-label="Wedding film"><div class="screen" id="cover" style="width:min(100%,120svh);margin-inline:auto;background:var(--dark)">
<video controls playsinline preload="metadata" aria-label="Carleigh and Chance’s wedding film" src="https://www.dropbox.com/scl/fi/o551ahseckicuireo0l00/Carleigh-Chance.mp4?rlkey=wu2il79ioifdjjje18yquw7jd&amp;raw=1"></video>
<button type="button" id="watch" hidden aria-label="Play wedding film" style="inset:0;width:100%;height:100%;display:none;cursor:pointer;background:linear-gradient(transparent 65%,#0005)">
<svg aria-hidden="true" viewBox="0 0 48 48" style="position:absolute;bottom:10%;left:50%;transform:translateX(-50%);width:clamp(40px,6vw,60px);height:auto;filter:drop-shadow(0 1px 5px #0006)"><circle cx="24" cy="24" r="22" stroke="white" fill="#0002"/><path d="M19 14L34 24L19 34Z" fill="white"/></svg></button>
</div>
<p id="film-error" hidden>Having trouble playing the film? <a href="https://www.dropbox.com/scl/fi/o551ahseckicuireo0l00/Carleigh-Chance.mp4?rlkey=wu2il79ioifdjjje18yquw7jd&amp;dl=0" target="_blank" rel="noopener noreferrer">Watch on Dropbox</a></p></section>
  <div class="actions">
    <a href="https://www.dropbox.com/scl/fi/o551ahseckicuireo0l00/Carleigh-Chance.mp4?rlkey=wu2il79ioifdjjje18yquw7jd&amp;dl=1" aria-label="Download your film" title="Download your film"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg></a>
    <a href="https://maps.app.goo.gl/jxG4RarM5c9pqG1u7" target="_blank" rel="noopener noreferrer" title="Leave a Google review" aria-label="Leave a Google review"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M21.8 12.23c0-.71-.06-1.4-.18-2.05H12v3.87h5.5c-.24 1.25-.95 2.31-2.02 3.02v.01A6.2 6.2 0 0 1 12 18.06a6.06 6.06 0 1 1 0-12.12c1.47 0 2.79.51 3.83 1.5l2.87-2.87A9.7 9.7 0 0 0 12 2a10 10 0 1 0 0 20c5.74 0 9.8-4.04 9.8-9.77Z"/></svg></a>
    <button type="button" id="share" aria-label="Share with family" title="Share with family"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2"/></svg></button>
    <button type="button" id="open-tip" title="Leave a tip" aria-label="Leave a tip" aria-controls="tip-form"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 5.5v13M15 8.7c-1.3-1.6-6-1.5-6 1 0 3.1 6 1.4 6 4.6 0 2.5-4.7 2.6-6 1"/></svg></button>
  </div>
  <p role="status" id="share-status"></p>
  <aside class="review-invite" aria-label="Optional tip">
    <p>If you’d like to leave a tip, it’s entirely optional, and we sincerely appreciate it.</p>
    <details id="tip-form" class="tip"TIP_OPEN>
      <summary>Leave a Tip</summary>
      <form method="post" action="/carleigh-chance">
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
const film=document.querySelector('#player video');
const watch=document.getElementById('watch');
let preview=true;
film.controls=false;
watch.hidden=false;
watch.style.display='grid';
function chooseCover(){
  if(preview && film.paused && film.duration>392) film.currentTime=391.64;
}
if(film.readyState>=1) chooseCover();
else film.addEventListener('loadedmetadata',chooseCover,{once:true});
function startFilm(){
  if(!preview) return;
  preview=false;
  watch.style.display='none';
  watch.hidden=true;
  film.controls=true;
  film.currentTime=0;
}
film.addEventListener('play',startFilm,{once:true});
watch.addEventListener('click',()=>{
  startFilm();
  film.focus({preventScroll:true});
  film.play().catch(()=>{film.controls=true;});
});
function showFilmError(){document.getElementById('film-error').hidden=false;}
film.addEventListener('error',showFilmError);
if(film.error) showFilmError();
document.getElementById('open-tip').onclick=()=>{
  const tip=document.getElementById('tip-form');
  tip.open=true;
  tip.scrollIntoView({block:'center'});
  document.getElementById('tip-amount').focus({preventScroll:true});
};
document.querySelector('#share').addEventListener('click', async () => {
  const status = document.querySelector('#share-status');
  try {
    await navigator.clipboard.writeText(location.origin + '/carleigh-chance');
    status.textContent = 'Screening link copied.';
  } catch {
    status.textContent = 'Copy the screening link from your browser’s address bar.';
  }
});

</script>
</body>
</html>
`;
