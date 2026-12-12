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
const styles = `.quick-actions{align-items:center;gap:4px!important}.quick-actions .quick{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-height:44px;padding:0;border:0;border-radius:0;background:transparent;color:#746d63;text-decoration:none;cursor:pointer}.quick-actions .quick:hover{color:#24211d}.quick-actions .quick:disabled{opacity:.3;cursor:default}.quick-actions .quick:focus-visible{outline:2px solid #8f7459;outline-offset:2px}.client{align-items:flex-start;flex-wrap:wrap}.client-info{flex:1;min-width:min(100%,240px)}.timeline{flex-basis:100%;background:#f7f5f1;border-radius:12px;padding:16px}.timeline-head,.timeline-foot,.dates{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}.timeline-head strong{font:normal 25px Georgia,serif}.dates{margin:12px 0}.dates small{display:block;color:#625e56;margin-bottom:3px}.track{height:8px;border-radius:20px;background:#e4e0d8;overflow:hidden;margin:12px 0}.fill{height:100%;border-radius:20px;background:#64836b}.timeline.amber .fill{background:#b8873e}.timeline.red .fill{background:#a7463d}.timeline.amber .count{color:#93651f}.timeline.red .count{color:#a7463d}.timeline-foot{font-size:12px;color:#625e56}.timeline p{margin:0}.timeline-head{align-items:center}.timeline.delivered .count{color:#64836b}*{box-sizing:border-box}body{margin:0;background:#f5f3ef;color:#222;font:15px Arial,sans-serif}main{max-width:800px;margin:auto;padding:70px 24px}header{display:flex;justify-content:space-between;align-items:center;gap:16px}.brand{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#222;text-decoration:none}h1{font:normal clamp(48px,8vw,78px) Georgia,serif;letter-spacing:-.04em;margin:32px 0 12px}p{color:#5c5954;line-height:1.6}.panel{background:white;border:1px solid #e3dfd7;border-radius:20px;padding:clamp(22px,5vw,38px);margin-top:30px}.login{max-width:440px;margin:30px auto}label{display:block;margin:20px 0 10px}input{width:100%;padding:14px;border:1px solid #bbb;border-radius:8px;font:inherit}button,.action{display:inline-block;border:1px solid #222;border-radius:999px;padding:12px 18px;background:#222;color:white;text-decoration:none;font:inherit;cursor:pointer}.secondary{background:transparent;color:#222}.login button{width:100%;margin-top:18px}.client{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:24px 0;border-bottom:1px solid #e3dfd7}.client:last-child{border:0;padding-bottom:0}.client:first-child{padding-top:0}h2{font:normal 26px Georgia,serif;margin:0 0 9px}.status{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#625e56}.actions{display:flex;gap:8px;flex-wrap:wrap}.error{color:#922c25}@media(max-width:560px){main{padding:40px 18px}.client{align-items:flex-start;flex-direction:column}} `;
function page(body){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Clients | The Wedding Goats</title><style>'+styles+'</style></head><body><main>'+body+'</main></body></html>';}
const brand='<a class="brand" href="/">The Wedding Goats</a>';
function login(error=''){return page('<header>'+brand+'</header><section class="panel login"><h1>Clients</h1><p>Private access for The Wedding Goats.</p><form method="post" action="/clients"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256">'+(error?'<p class="error" role="alert">'+error+'</p>':'')+'<button>Sign in</button></form></section>');}
const DAY=86400000;
const turnaround=60;
function localDay(){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const val=t=>Number(parts.find(p=>p.type===t).value);
  return Date.UTC(val('year'),val('month')-1,val('day'));
}
const formatDate=ms=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}).format(new Date(ms));
function timeline(status,date){
  const delivered=status==='Delivered';
  if(!date)return '<section class="timeline '+(delivered?'delivered':'')+'"><div class="timeline-head"><span>60-day turnaround</span><strong class="count">'+(delivered?'Delivered':'Date needed')+'</strong></div><div class="dates"><div><small>Wedding date</small>Not recorded</div><div><small>Delivery deadline</small>Not calculated</div></div></section>';
  const start=Date.parse(date+'T00:00:00Z'),due=start+turnaround*DAY;
  const elapsed=Math.floor((localDay()-start)/DAY),remaining=turnaround-elapsed;
  const percent=Math.round(Math.max(0,Math.min(100,elapsed/turnaround*100)));
  const tone=delivered?'delivered':remaining<=7?'red':remaining<=14?'amber':'green';
  const label=delivered?'Delivered':elapsed<0?'Wedding upcoming':remaining<0?(-remaining)+' '+(-remaining===1?'day':'days')+' overdue':remaining===0?'Due today':remaining+' '+(remaining===1?'day':'days')+' remaining';
  return '<section class="timeline '+tone+'"><div class="timeline-head"><span>60-day turnaround</span><strong class="count">'+label+'</strong></div><div class="dates"><div><small>Wedding date</small>'+formatDate(start)+'</div><div><small>Delivery deadline</small>'+formatDate(due)+'</div></div>'+(delivered?'':'<div class="track" role="progressbar" aria-label="Delivery window elapsed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><div class="fill" style="width:'+percent+'%"></div></div><div class="timeline-foot"><span>'+Math.max(0,elapsed)+' of '+turnaround+' days elapsed</span><span>'+percent+'%</span></div>')+'</section>';
}
const icons={view:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',copy:'<path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2"/>',email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A18 18 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.6 3a2 2 0 0 1-.6 2l-1.3 1.2a14 14 0 0 0 6.3 6.3l1.2-1.3a2 2 0 0 1 2-.6l3 .6a2 2 0 0 1 1.7 2Z"/>',text:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H3l2.4-4.1A8.5 8.5 0 1 1 21 11.5Z"/>'};
const svg=name=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const attr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function contactActions(path){
  const id=path.slice(1).replaceAll('-','_').toUpperCase();
  const email=process.env['CLIENT_'+id+'_EMAIL']||'';
  const phone=process.env['CLIENT_'+id+'_PHONE']||'';
  const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const number=phone.replace(/[^+\d]/g,'');
  const validPhone=/^\+?\d{10,15}$/.test(number);
  const link=(kind,label,href)=>href?'<a class="quick" title="'+label+'" aria-label="'+label+'" href="'+attr(href)+'">'+svg(kind)+'</a>':'<button class="quick" disabled title="'+label+' not recorded" aria-label="'+label+' not recorded">'+svg(kind)+'</button>';
  return '<div class="actions quick-actions"><a class="quick" title="View page" aria-label="View page" href="'+path+'" target="_blank" rel="noopener noreferrer">'+svg('view')+'</a><button class="quick" type="button" title="Copy link" aria-label="Copy link" data-link="'+origin+path+'">'+svg('copy')+'</button>'+link('email','Email',validEmail?'mailto:'+email:'')+link('phone','Call',validPhone?'tel:'+number:'')+link('text','Text',validPhone?'sms:'+number:'')+'</div>';
}
function dashboard(){const clients=[['Amberlee &amp; Austin','Delivered','/austin-amberlee',null],['Ashwin &amp; Brianna','In Progress','/ashwin-brianna','2026-10-10'],['Carleigh &amp; Chance','In Progress','/carleigh-chance','2026-10-24']];return page('<header>'+brand+'<form method="post" action="/clients"><input type="hidden" name="action" value="logout"><button class="secondary">Sign out</button></form></header><h1>Clients</h1><p>Your private wedding page directory.</p><section class="panel">'+clients.map(([name,status,path,date])=>'<article class="client"><div class="client-info"><h2>'+name+'</h2><span class="status">'+status+'</span></div>'+contactActions(path)+''+timeline(status,date)+'</article>').join('')+'</section><script>document.querySelectorAll("[data-link]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(b.dataset.link);b.setAttribute("aria-label","Link copied");b.title="Link copied"}catch{window.prompt("Copy client link",b.dataset.link)}}));</script>');}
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
