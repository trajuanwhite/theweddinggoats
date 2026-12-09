import { createHash, timingSafeEqual } from 'node:crypto';

const accessVerifier = Buffer.from('6f2fc6bb6acb2e13afaf5643271e33aa690357755ef44b0fa914f2953eba099d', 'hex');
const cookieName = '__Host-wedding-goats-austin-amberlee';
const hash = value => createHash('sha256').update(value).digest('hex');

function hasAccess(proof) {
  return typeof proof === 'string' && /^[a-f0-9]{64}$/.test(proof)
    && timingSafeEqual(Buffer.from(hash(proof), 'hex'), accessVerifier);
}

export default function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');

  if (req.method === 'POST') {
    const form = typeof req.body === 'string' ? Object.fromEntries(new URLSearchParams(req.body)) : req.body;
    const code = form?.code;
    const proof = typeof code === 'string' && code.length <= 80 ? hash(code.trim()) : null;
    if (!hasAccess(proof)) {
      return res.status(401).send(gate.replace('ACCESS_MESSAGE', '<p role="alert">That code did not match. Please try again.</p>'));
    }

    res.setHeader('Set-Cookie', cookieName + '=' + proof + '; Path=/; Secure; HttpOnly; SameSite=Lax');
    res.setHeader('Location', '/austin-amberlee');
    return res.status(303).end();
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).end();
  }

  const cookie = (req.headers.cookie || '').split(';').map(value => value.trim())
    .find(value => value.startsWith(cookieName + '='));
  return res.status(200).send(hasAccess(cookie?.slice(cookieName.length + 1)) ? screening : gate.replace('ACCESS_MESSAGE', ''));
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
.kicker{margin:0;font-size:.68rem;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.note{max-width:39rem;margin:0 auto 2rem;color:var(--ink);text-align:center}
.note h2{font-size:1.65rem;margin:0 0 .5rem}
.signature{font-family:Georgia,serif;font-style:italic;color:var(--muted)}
.screen{position:relative;display:grid;place-items:center;aspect-ratio:3/2;background:var(--paper2);overflow:hidden}
.screen img{width:100%;height:100%;object-fit:cover;filter:saturate(1.17)}
.screen,video{border-radius:1.25rem}
.screen button{position:absolute}
button{min-height:44px;font:inherit;border:1px solid var(--dark);border-radius:999px;padding:.6rem 1.15rem;cursor:pointer}
button{background:var(--dark);color:var(--paper)}
.screen button{box-shadow:0 2px 14px #0004}
[hidden]{display:none!important}
form{display:grid;gap:.65rem;max-width:20rem;margin:1.25rem auto 2.5rem;text-align:left}
input{min-width:0;font:inherit;background:#fffdf9;color:var(--ink);border:1px solid var(--accent);padding:.6rem}
video{width:min(100%,120svh);aspect-ratio:3/2;display:block;margin-inline:auto;object-fit:contain;background:var(--dark)}
.actions{display:flex;flex-wrap:wrap;justify-content:center;gap:.25rem 1.75rem;margin-top:.9rem}
.actions a,.actions button{display:inline-flex;align-items:center;padding:.45rem .2rem;border:0;border-radius:0;background:transparent;color:var(--ink);font-family:Georgia,serif;font-size:1rem;text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:1px;text-underline-offset:.34em}
.actions a:hover,.actions button:hover{text-decoration-thickness:2px}
.actions a:focus-visible,.actions button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
#share-status{text-align:center;color:var(--muted)}
.review-invite{text-align:center;max-width:32rem;margin:2rem auto 0;padding-top:1.25rem;border-top:1px solid var(--line)}
.review-invite p{margin:0 0 .55rem;color:var(--muted)}
.review-invite a{color:var(--ink);font-family:Georgia,serif;text-decoration-color:var(--accent);text-underline-offset:.34em}
</style>`;

const shareMeta = `<meta property="og:type" content="website">
<meta property="og:site_name" content="The Wedding Goats">
<meta property="og:title" content="Austin + Amberlee | The Wedding Goats">
<meta property="og:description" content="Austin and Amberlee’s private wedding film screening.">
<meta property="og:url" content="https://www.theweddinggoats.com/austin-amberlee">
<meta property="og:image" content="https://www.theweddinggoats.com/assets/images/austin-amberlee-share.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="800">
<meta property="og:image:alt" content="Austin and Amberlee holding hands during their wedding ceremony">
<meta name="twitter:card" content="summary_large_image">`;

const gate = `<!doctype html>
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
  <div>
    <p class="kicker">Your wedding film</p>
    <h1 id="couple">Austin + Amberlee</h1>
    <form method="post" action="/austin-amberlee">
      <label for="code">Screening access code</label>
      <input name="code" id="code" type="password" maxlength="80" required>
      <button type="submit">Open Screening</button>
      ACCESS_MESSAGE
    </form>
  </div>
</section>
</main>
</body>
</html>
`;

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
  <p>I keep coming back to the way you two looked at each other while holding hands at the altar. I hope this film takes you back to that moment, lets you hear the voices you love, and gives you a chance to notice a few things you missed the first time around.</p>
  <p>Thank you for trusting me to capture your day.</p>
  <p class="signature">TraJuan, The Wedding Goats</p>
</section>
<section class="screen" id="cover" aria-label="Watch the wedding film">
  <img src="/assets/images/austin-amberlee-vows-hd.webp" alt="" width="3240" height="2160">
  <button type="button" id="watch">Watch Your Film</button>
</section>
<section id="player" hidden aria-label="Wedding film">
  <video controls playsinline preload="none" poster="/assets/images/austin-amberlee-vows-hd.webp"></video>
</section>
  <div class="actions">
    <a href="https://www.dropbox.com/scl/fi/tt9otw8g5u83o8rifoqby/Austin-Amberlee.mp4?rlkey=hscwnk2unbe3csvzy6mhigzfm&amp;dl=1">Download Your Film</a>
    <button type="button" id="share">Share With Family</button>
  </div>
  <p role="status" id="share-status"></p>
  <aside class="review-invite" aria-label="Google review invitation">
    <p>If you’d like to share what it was like working with me, I’d be grateful for a Google review. It helps other couples find The Wedding Goats.</p>
    <a href="https://maps.app.goo.gl/jxG4RarM5c9pqG1u7" target="_blank" rel="noopener noreferrer">Leave a Google Review</a>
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
    status.textContent = 'Screening link copied. Share the access code separately.';
  } catch {
    status.textContent = 'Copy the address from your browser and share the access code separately.';
  }
});
</script>
</body>
</html>
`;
