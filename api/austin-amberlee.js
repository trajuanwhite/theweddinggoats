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

const gate = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Austin + Amberlee | The Wedding Goats</title>
<style>
:root{color-scheme:dark;--cream:#f9f4ec;--muted:#d2c6b5;--gold:#d7b48b;--ink:#201e19}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--cream);font:16px/1.65 system-ui,sans-serif}
main{max-width:78rem;margin:auto;padding:clamp(1rem,4vw,3rem)}
header{text-align:center;padding:1.5rem 0 2.5rem;font-size:.76rem;letter-spacing:.24em;text-transform:uppercase}
.screen{position:relative;isolation:isolate;min-height:clamp(30rem,63vw,42rem);display:grid;place-items:end center;text-align:center;padding:2.5rem 1rem;overflow:hidden}
.screen img,.screen::after{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.screen img{object-fit:cover;object-position:center 36%;filter:saturate(1.17)}
.screen::after{content:"";background:linear-gradient(180deg,transparent 28%,#1e1914 100%);opacity:.87}
h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.05}
h1{font-size:clamp(2.75rem,7vw,6rem);margin:.28em 0}
.kicker{margin:0;font-size:.7rem;letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
button{font:inherit;border:1px solid var(--gold);border-radius:0;padding:.7rem 1.25rem;background:var(--cream);color:var(--ink)}
button{cursor:pointer} a{color:var(--gold)} [hidden]{display:none!important} form{display:grid;gap:.5rem;max-width:20rem;margin:auto} input{font:inherit;background:#27231e;color:var(--cream);border:1px solid var(--gold);padding:.6rem} video{width:100%;max-height:80vh;display:block;background:#000} .actions a{border:1px solid var(--gold);padding:.7rem 1.25rem;text-decoration:none;color:var(--cream)}
.note{max-width:36rem;margin:clamp(3rem,8vw,6rem) auto;color:var(--muted)}
.note h2{color:var(--cream);font-size:clamp(1.8rem,4vw,2.6rem)}
.note .signature{font-family:Georgia,serif;font-style:italic;color:var(--gold)}
.actions{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:2rem}
.actions button{background:transparent;color:var(--cream)}
</style>
</head>
<body>
<main>
<header>The Wedding Goats</header>
<section class="screen" aria-labelledby="couple">
  <img src="/assets/images/austin-amberlee-vows-hd.webp" alt="" width="3240" height="2160">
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
<style>
:root{color-scheme:dark;--cream:#f9f4ec;--muted:#d2c6b5;--gold:#d7b48b;--ink:#201e19}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--cream);font:16px/1.65 system-ui,sans-serif}
main{max-width:78rem;margin:auto;padding:clamp(1rem,4vw,3rem)}
header{text-align:center;padding:1.5rem 0 2.5rem;font-size:.76rem;letter-spacing:.24em;text-transform:uppercase}
.screen{position:relative;isolation:isolate;min-height:clamp(30rem,63vw,42rem);display:grid;place-items:end center;text-align:center;padding:2.5rem 1rem;overflow:hidden}
.screen img,.screen::after{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.screen img{object-fit:cover;object-position:center 36%;filter:saturate(1.17)}
.screen::after{content:"";background:linear-gradient(180deg,transparent 28%,#1e1914 100%);opacity:.87}
h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.05}
h1{font-size:clamp(2.75rem,7vw,6rem);margin:.28em 0}
.kicker{margin:0;font-size:.7rem;letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
button{font:inherit;border:1px solid var(--gold);border-radius:0;padding:.7rem 1.25rem;background:var(--cream);color:var(--ink)}
button{cursor:pointer} a{color:var(--gold)} [hidden]{display:none!important} form{display:grid;gap:.5rem;max-width:20rem;margin:auto} input{font:inherit;background:#27231e;color:var(--cream);border:1px solid var(--gold);padding:.6rem} video{width:100%;max-height:80vh;display:block;background:#000} .actions a{border:1px solid var(--gold);padding:.7rem 1.25rem;text-decoration:none;color:var(--cream)}
.note{max-width:36rem;margin:clamp(3rem,8vw,6rem) auto;color:var(--muted)}
.note h2{color:var(--cream);font-size:clamp(1.8rem,4vw,2.6rem)}
.note .signature{font-family:Georgia,serif;font-style:italic;color:var(--gold)}
.actions{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:2rem}
.actions button{background:transparent;color:var(--cream)}
</style>
</head>
<body>
<main>
<header>The Wedding Goats</header>
<section class="screen" aria-labelledby="couple">
  <img src="/assets/images/austin-amberlee-vows-hd.webp" alt="" width="3240" height="2160">
  <div>
    <p class="kicker">Your wedding film</p>
    <h1 id="couple">Austin + Amberlee</h1>
    <button type="button" id="watch">Watch Your Film</button>
  </div>
</section>
<section id="player" hidden aria-label="Wedding film">
  <video controls playsinline preload="none" poster="/assets/images/austin-amberlee-vows-hd.webp"></video>
  <p><a href="https://www.dropbox.com/scl/fi/tt9otw8g5u83o8rifoqby/Austin-Amberlee.mp4?rlkey=hscwnk2unbe3csvzy6mhigzfm&amp;dl=1">Open the film in Dropbox</a></p>
</section>
<section class="note" aria-labelledby="letter">
  <h2 id="letter">Austin and Amberlee,</h2>
  <p>I keep coming back to the way you two looked at each other while holding hands at the altar. I hope this film takes you back to that moment, lets you hear the voices you love, and gives you a chance to notice a few things you missed the first time around.</p>
  <p>Thank you for trusting me to capture your day.</p>
  <p class="signature">TraJuan, The Wedding Goats</p>
  <div class="actions">
    <a href="https://www.dropbox.com/scl/fi/tt9otw8g5u83o8rifoqby/Austin-Amberlee.mp4?rlkey=hscwnk2unbe3csvzy6mhigzfm&amp;dl=1">Download Your Film</a>
    <button type="button" id="share">Share With Family</button>
  </div>
  <p role="status" id="share-status"></p>
</section>
</main>
<script>
const player = document.querySelector('#player');
const video = player.querySelector('video');
document.querySelector('#watch').addEventListener('click', () => {
  player.hidden = false;
  if (!video.src) video.src = 'https://www.dropbox.com/scl/fi/tt9otw8g5u83o8rifoqby/Austin-Amberlee.mp4?rlkey=hscwnk2unbe3csvzy6mhigzfm&raw=1';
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
