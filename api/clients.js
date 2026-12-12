import { createHmac, createHash, timingSafeEqual, randomBytes } from 'node:crypto';

const origin = 'https://www.theweddinggoats.com';
const cookieName = '__Host-wg_clients';
const ttl = 8 * 60 * 60;
const digest = value => createHash('sha256').update(value).digest();
const equal = (a,b) => timingSafeEqual(digest(a),digest(b));
const sign = (value,key) => createHmac('sha256',key).update('wedding-goats-client-session-v1:'+value).digest('hex');
const cookie = (value,age) => cookieName+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
function authenticated(req,key) {
  const token = (req.headers.cookie || '').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1) || '';
  const [expiry,nonce,mac,...rest] = token.split('.');
  return !rest.length && /^\d{10}$/.test(expiry||'') && /^[a-f0-9]{32}$/.test(nonce||'') && /^[a-f0-9]{64}$/.test(mac||'') && Number(expiry)>Math.floor(Date.now()/1000) && equal(mac,sign(expiry+'.'+nonce,key));
}
const styles = `*{box-sizing:border-box}body{margin:0;background:#f5f3ef;color:#222;font:15px Arial,sans-serif}main{max-width:800px;margin:auto;padding:70px 24px}header{display:flex;justify-content:space-between;align-items:center;gap:16px}.brand{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#222;text-decoration:none}h1{font:normal clamp(48px,8vw,78px) Georgia,serif;letter-spacing:-.04em;margin:32px 0 12px}p{color:#5c5954;line-height:1.6}.panel{background:white;border:1px solid #e3dfd7;border-radius:20px;padding:clamp(22px,5vw,38px);margin-top:30px}.login{max-width:440px;margin:30px auto}label{display:block;margin:20px 0 10px}input{width:100%;padding:14px;border:1px solid #bbb;border-radius:8px;font:inherit}button,.action{display:inline-block;border:1px solid #222;border-radius:999px;padding:12px 18px;background:#222;color:white;text-decoration:none;font:inherit;cursor:pointer}.secondary{background:transparent;color:#222}.login button{width:100%;margin-top:18px}.client{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:24px 0;border-bottom:1px solid #e3dfd7}.client:last-child{border:0;padding-bottom:0}.client:first-child{padding-top:0}h2{font:normal 26px Georgia,serif;margin:0 0 9px}.status{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#625e56}.actions{display:flex;gap:8px;flex-wrap:wrap}.error{color:#922c25}@media(max-width:560px){main{padding:40px 18px}.client{align-items:flex-start;flex-direction:column}} `;
function page(body){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Clients | The Wedding Goats</title><style>'+styles+'</style></head><body><main>'+body+'</main></body></html>';}
const brand='<a class="brand" href="/">The Wedding Goats</a>';
function login(error=''){return page('<header>'+brand+'</header><section class="panel login"><h1>Clients</h1><p>Private access for The Wedding Goats.</p><form method="post" action="/clients"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256">'+(error?'<p class="error" role="alert">'+error+'</p>':'')+'<button>Sign in</button></form></section>');}
function dashboard(){const clients=[['Amberlee &amp; Austin','Delivered','/austin-amberlee'],['Ashwin &amp; Brianna','In Progress','/ashwin-brianna'],['Carleigh &amp; Chance','In Progress','/carleigh-chance']];return page('<header>'+brand+'<form method="post" action="/clients"><input type="hidden" name="action" value="logout"><button class="secondary">Sign out</button></form></header><h1>Clients</h1><p>Your private wedding page directory.</p><section class="panel">'+clients.map(([name,status,path])=>'<article class="client"><div><h2>'+name+'</h2><span class="status">'+status+'</span></div><div class="actions"><a class="action" href="'+path+'" target="_blank" rel="noopener noreferrer">View page</a><button class="secondary" type="button" data-link="'+origin+path+'">Copy link</button></div></article>').join('')+'</section><script>document.querySelectorAll("[data-link]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(b.dataset.link);b.textContent="Copied"}catch{window.prompt("Copy client link",b.dataset.link)}}));</script>');}
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  res.setHeader('Content-Type','text/html; charset=utf-8');
  const password=process.env.CLIENT_PORTAL_PASSWORD;
  const secret=process.env.CLIENT_PORTAL_SESSION_SECRET || process.env.SQUARE_ACCESS_TOKEN;
  if(!password || !secret) return res.status(503).send(page('<header>'+brand+'</header><h1>Clients</h1><p>Portal setup is incomplete.</p>'));
  const key=createHmac('sha256',secret).update('clients:'+password).digest();
  if(req.method==='GET'||req.method==='HEAD'){
    if(req.headers.host==='theweddinggoats.vercel.app')return res.redirect(302,origin+'/clients');
    return res.status(200).send(authenticated(req,key)?dashboard():login());
  }
  if(req.method!=='POST'){res.setHeader('Allow','GET, HEAD, POST');return res.status(405).end();}
  if(req.headers.origin!==origin)return res.status(403).end();
  const form=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body;
  if(form?.action==='logout'){res.setHeader('Set-Cookie',cookie('',0));return res.redirect(303,'/clients');}
  if(typeof form?.password!=='string'||form.password.length>256||!equal(form.password,password)){
    await new Promise(resolve=>setTimeout(resolve,1000));
    return res.status(401).send(login('Incorrect password. Please try again.'));
  }
  const payload=(Math.floor(Date.now()/1000)+ttl)+'.'+randomBytes(16).toString('hex');
  res.setHeader('Set-Cookie',cookie(payload+'.'+sign(payload,key),ttl));
  return res.redirect(303,'/clients');
}
