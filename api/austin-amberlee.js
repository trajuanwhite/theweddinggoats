export default function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }

  return res.status(200).send(screening);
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
.kicker,.actions a,.actions button,.review-invite a{font-family:inherit;font-size:.68rem;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.note{max-width:39rem;margin:0 auto 2rem;color:var(--ink);text-align:center}
.note h2{font-size:1.65rem;margin:0 0 .5rem}
.signature{font-family:Georgia,serif;font-style:italic;color:var(--muted)}
.screen{position:relative;display:grid;place-items:center;aspect-ratio:3/2;background:var(--paper2);overflow:hidden}
.screen img{width:100%;height:100%;object-fit:cover;filter:saturate(1.17)}
.screen,video{border-radius:1.25rem}
.screen button{position:absolute}
button{min-height:44px;font:inherit;border:1px solid var(--dark);border-radius:999px;padding:.6rem 1.15rem;cursor:pointer}
button{background:var(--dark);color:var(--paper)}
.screen button{display:grid;place-items:center;width:clamp(3.75rem,9vw,5rem);aspect-ratio:1;padding:0;background:transparent;color:#fff;border:2px solid currentColor;box-shadow:0 1px 8px #0006}
.screen button span{width:1.2rem;height:1.35rem;margin-left:.2rem;background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%)}
.screen button:hover{background:#0002}
.screen button:focus-visible{outline:2px solid var(--paper);outline-offset:4px}
[hidden]{display:none!important}
video{width:min(100%,120svh);aspect-ratio:3/2;display:block;margin-inline:auto;object-fit:contain;background:var(--dark)}
.actions{display:flex;flex-wrap:wrap;justify-content:center;gap:.25rem 1.75rem;margin-top:.9rem}
.actions a,.actions button{display:inline-flex;align-items:center;padding:.45rem .2rem;border:0;border-radius:0;background:transparent;text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:1px;text-underline-offset:.34em}
.actions a:hover,.actions button:hover{text-decoration-thickness:2px}
.actions a:focus-visible,.actions button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
#share-status{text-align:center;color:var(--muted)}
.review-invite{text-align:center;max-width:32rem;margin:2rem auto 0;padding-top:1.25rem;border-top:1px solid var(--line)}
.review-invite p{margin:0 0 .55rem;color:var(--muted)}
.review-invite a{text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:1px;text-underline-offset:.34em}
.review-invite a:hover{text-decoration-thickness:2px}
.review-invite a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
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
  <p>I keep coming back to the way you two looked at each other while holding hands at the altar. I hope this film takes you back to that moment, lets you hear the voices you love, and gives you a chance to notice a few things you missed the first time around.</p>
  <p>Thank you for trusting me to capture your day.</p>
  <p class="signature">TraJuan, The Wedding Goats</p>
</section>
<section class="screen" id="cover" aria-label="Watch the wedding film">
  <img src="/assets/images/austin-amberlee-vows-hd.webp" alt="" width="3240" height="2160">
  <button type="button" id="watch" aria-label="Play wedding film"><span aria-hidden="true"></span></button>
</section>
<section id="player" hidden aria-label="Wedding film">
  <video controls playsinline preload="none" poster="/assets/images/austin-amberlee-vows-hd.webp"></video>
</section>
  <div class="actions">
    <a href="https://www.dropbox.com/scl/fi/tt9otw8g5u83o8rifoqby/Austin-Amberlee.mp4?rlkey=hscwnk2unbe3csvzy6mhigzfm&amp;dl=1">Download Your Film</a>
    <button type="button" id="share">Share With Family</button>
    <a href="mailto:trajuan@theweddinggoats.com?subject=Austin%20%2B%20Amberlee%20%E2%80%94%20Raw%20Footage">Ask About Raw Footage</a>
  </div>
  <p role="status" id="share-status"></p>
  <aside class="review-invite" aria-label="Google review invitation">
    <p>If you’d like to share what it was like working with me, I’d be grateful for a Google review. It helps other couples find The Wedding Goats.</p>
    <a href="https://maps.app.goo.gl/jxG4RarM5c9pqG1u7" target="_blank" rel="noopener noreferrer">Leave a Google Review</a>
  </aside>
  <aside class="review-invite" aria-label="Optional tip">
    <p>If you’d like to leave a tip, it’s entirely optional and sincerely appreciated. Email me for the payment details.</p>
    <a href="mailto:trajuan@theweddinggoats.com?subject=Austin%20%2B%20Amberlee%20%E2%80%94%20Wedding%20Film%20Tip">Ask About Leaving a Tip</a>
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
</script>
</body>
</html>
`;
