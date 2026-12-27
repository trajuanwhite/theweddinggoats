import {editingDb} from './editing-sync.js';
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
const styles = `.sync-form button{display:inline-flex;align-items:center;gap:8px}.sync-form{margin:16px 0}.overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:24px}.overview>div{background:white;border:1px solid #e3dfd7;border-radius:12px;padding:15px}.overview small,.overview strong{display:block}.overview strong{font:normal 23px Georgia,serif;margin-top:8px}.summary-note,.finance small{font-size:12px;color:#746d63}.finance .timeline-foot{margin:12px 0}.finance a{color:inherit}.finance .dates>div{flex:1;min-width:100px}@media(max-width:560px){.overview{grid-template-columns:repeat(2,minmax(0,1fr))}}.editor{width:100%;padding:12px;background:#f7f5f1;border-radius:12px}.editor summary{cursor:pointer;color:#746d63}.editor select{width:100%;padding:12px;border:1px solid #bbb;background:white;border-radius:8px;font:inherit}.editor label{margin:12px 0}.editor button{margin-top:12px}.quick-actions{align-items:center;gap:4px!important}.quick-actions .quick{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-height:44px;padding:0;border:0;border-radius:0;background:transparent;color:#746d63;text-decoration:none;cursor:pointer}.quick-actions .quick:hover{color:#24211d}.quick-actions .quick:disabled{opacity:.3;cursor:default}.quick-actions .quick:focus-visible{outline:2px solid #8f7459;outline-offset:2px}.client{align-items:flex-start;flex-wrap:wrap}.client-info{flex:1;min-width:min(100%,240px)}.timeline{flex-basis:100%;background:#f7f5f1;border-radius:12px;padding:16px}.timeline-head,.timeline-foot,.dates{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}.timeline-head strong{font:normal 25px Georgia,serif}.dates{margin:12px 0}.dates small{display:block;color:#625e56;margin-bottom:3px}.track{height:8px;border-radius:20px;background:#e4e0d8;overflow:hidden;margin:12px 0}.fill{height:100%;border-radius:20px;background:#64836b}.timeline.amber .fill{background:#b8873e}.timeline.red .fill{background:#a7463d}.timeline.amber .count{color:#93651f}.timeline.red .count{color:#a7463d}.timeline-foot{font-size:12px;color:#625e56}.timeline p{margin:0}.timeline-head{align-items:center}.timeline.delivered .count{color:#64836b}*{box-sizing:border-box}body{margin:0;background:#f5f3ef;color:#222;font:15px Arial,sans-serif}main{max-width:800px;margin:auto;padding:70px 24px}header{display:flex;justify-content:space-between;align-items:center;gap:16px}.brand{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#222;text-decoration:none}h1{font:normal clamp(48px,8vw,78px) Georgia,serif;letter-spacing:-.04em;margin:32px 0 12px}p{color:#5c5954;line-height:1.6}.panel{background:white;border:1px solid #e3dfd7;border-radius:20px;padding:clamp(22px,5vw,38px);margin-top:30px}.login{max-width:440px;margin:30px auto}label{display:block;margin:20px 0 10px}input{width:100%;padding:14px;border:1px solid #bbb;border-radius:8px;font:inherit}button,.action{display:inline-block;border:1px solid #222;border-radius:999px;padding:12px 18px;background:#222;color:white;text-decoration:none;font:inherit;cursor:pointer}.secondary{background:transparent;color:#222}.login button{width:100%;margin-top:18px}.client{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:24px 0;border-bottom:1px solid #e3dfd7}.client:last-child{border:0;padding-bottom:0}.client:first-child{padding-top:0}h2{font:normal 26px Georgia,serif;margin:0 0 9px}.status{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#625e56}.actions{display:flex;gap:8px;flex-wrap:wrap}.error{color:#922c25}@media(max-width:560px){main{padding:40px 18px}.client{align-items:flex-start;flex-direction:column}} main{max-width:1000px;padding:44px 24px}h1{font-size:clamp(42px,6vw,66px);margin:24px 0 8px}.panel.client-list{display:grid;gap:16px;background:none;border:0;padding:0;margin-top:24px}.client-list .client{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 16px;background:#fff;border:1px solid #e3dfd7;border-radius:18px;padding:22px;align-items:start}.client-list .client:first-child,.client-list .client:last-child{padding:22px;border:1px solid #e3dfd7}.client-list .client h2{margin:0 0 5px}.venue-link{display:inline-block;max-width:100%;overflow-wrap:anywhere;color:inherit;text-decoration:underline;text-decoration-color:#ab956d;text-underline-offset:3px;padding:4px 0}.venue-link:hover,.venue-link:focus-visible{color:#775720;text-decoration-color:currentColor}.client-meta{font-size:13px;color:#746d63;line-height:1.6;margin:5px 0 0}.client-list .quick-actions{justify-content:flex-end}.client-list .quick-actions .quick{width:36px;height:44px}.client-list .quick-actions svg{width:20px;height:20px}.card-summary{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:20px;border-top:1px solid #ebe7e0;padding-top:16px}.summary-block{min-width:0}.summary-block+.summary-block{border-left:1px solid #ebe7e0;padding-left:20px}.summary-label{font-size:11px;text-transform:uppercase;letter-spacing:.09em;color:#746d63}.summary-value{font:normal 25px Georgia,serif;margin:6px 0;color:#24211d}.summary-value.good{color:#64836b}.summary-value.warn{color:#93651f}.summary-value.late{color:#a7463d}.summary-sub{font-size:12px;color:#746d63;line-height:1.5}.summary-block .track{height:5px;margin:10px 0 0}.client-list .more-details{grid-column:1/-1;border-top:1px solid #ebe7e0;padding-top:12px}.more-details>summary{cursor:pointer;font-size:13px;color:#746d63}.more-details[open]>summary{margin-bottom:12px}.detail-stack{display:grid;gap:10px}.detail-stack>.editor{background:#f7f5f1}.detail-stack .finance,.detail-stack .timeline{width:100%}.client-list .editor[id]{grid-column:1/-1}.client-list .editor[id]:not([open]){display:none}.client-list .editor[id][open]{display:block}.overview>div{padding:12px 15px}.overview strong{font-size:22px}.overview{gap:8px}.sync-form{margin:12px 0}.client-list .client .status{letter-spacing:.08em}.sync-notice{font-size:12px;line-height:1.5;color:#746d63}.client-list .more-details .editor{padding:10px 12px}@media(max-width:640px){main{padding:32px 14px}.client-list .client,.client-list .client:first-child,.client-list .client:last-child{grid-template-columns:1fr;padding:18px;gap:8px}.client-list .quick-actions{justify-content:flex-start}.card-summary{gap:12px}.summary-block+.summary-block{padding-left:12px}.summary-value{font-size:22px}.client-list .client-info{min-width:0}.client-list .client h2{font-size:25px}.overview>div{padding:10px}.overview strong{font-size:20px}}.client-heading{display:flex;align-items:center;gap:16px;min-width:0}.date-tile{flex:none;width:76px;min-height:88px;border-radius:14px;background:#f0ede7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;color:#24211d}.date-tile .month{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#746d63}.date-tile .day{font:normal 36px Georgia,serif;line-height:1}.date-tile .year{font-size:10px;color:#746d63}.client-heading .client-info{min-width:0}.client-list .client-heading h2{overflow-wrap:anywhere}.wedding-countdown{font-size:13px;color:#746d63;margin:2px 0 0}.client-group{display:grid;gap:16px;margin-top:26px}.client-group h3{font:normal 22px Georgia,serif;margin:0 0 0 2px;color:#514b43}@media(max-width:640px){.client-heading{gap:12px}.date-tile{width:64px;min-height:78px}.date-tile .day{font-size:31px}}`;
const collapseStyles=`.client-list .client-expand{grid-column:1/-1;border-top:1px solid #ebe7e0;padding-top:8px}.client-expand>summary{cursor:pointer;font-size:12px;color:#746d63;list-style:none;display:flex;justify-content:space-between;align-items:center;padding:5px 0}.client-expand>summary::-webkit-details-marker{display:none}.client-expand>summary:after{content:"⌄";font-size:19px;line-height:1}.client-expand[open]>summary:after{content:"⌃"}.client-expanded-content{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding-top:10px}.client-expanded-content>.card-summary{border-top:0;padding-top:0}`;
const statusColors=`.visible-deadline{font-size:13px;line-height:1.5;margin:4px 0 0;color:#746d63;font-weight:500}.visible-deadline.deadline-late{color:#a7463d}.visible-deadline.deadline-warn{color:#93651f}.visible-deadline.deadline-good{color:#487552}.status.status-delivered{color:#487552;font-weight:600}.status.status-in-progress{color:#98701c;font-weight:600}`;
function page(body){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Client Dashboard | The Wedding Goats</title><style>'+styles+collapseStyles+statusColors+'</style></head><body><main>'+body+'</main></body></html>';}
const brand='<a class="brand" href="/">The Wedding Goats</a>';
function login(error=''){return page('<header>'+brand+'</header><section class="panel login"><h1>Client Dashboard</h1><p>Private access for The Wedding Goats.</p><form method="post" action="/clients"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256">'+(error?'<p class="error" role="alert">'+error+'</p>':'')+'<button>Sign in</button></form></section>');}
const DAY=86400000;
const turnaround=60;
function localDay(){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const val=t=>Number(parts.find(p=>p.type===t).value);
  return Date.UTC(val('year'),val('month')-1,val('day'));
}
const formatDate=ms=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}).format(new Date(ms));
function deliveryDays(record){return turnaround+(Number(record?.delivery_extension_days)||0);}
function timeline(status,date,record){
  const window=deliveryDays(record),extension=window-turnaround;
  const delivered=status==='Delivered';
  if(!date)return '<section class="timeline '+(delivered?'delivered':'')+'"><div class="timeline-head"><span>'+window+'-day turnaround</span><strong class="count">'+(delivered?'Delivered':'Date needed')+'</strong></div><div class="dates"><div><small>Wedding date</small>Not recorded</div><div><small>Delivery deadline</small>Not calculated</div></div></section>';
  const start=Date.parse(date+'T00:00:00Z'),due=start+window*DAY;
  const elapsed=Math.floor((localDay()-start)/DAY),remaining=window-elapsed;
  const percent=Math.round(Math.max(0,Math.min(100,elapsed/window*100)));
  const tone=delivered?'delivered':remaining<=7?'red':remaining<=14?'amber':'green';
  const label=delivered?'Delivered':elapsed<0?'Wedding upcoming':remaining<0?(-remaining)+' '+(-remaining===1?'day':'days')+' overdue':remaining===0?'Due today':remaining+' '+(remaining===1?'day':'days')+' remaining';
  return '<section class="timeline '+tone+'"><div class="timeline-head"><span>'+window+'-day turnaround</span><strong class="count">'+label+'</strong></div><div class="dates"><div><small>Wedding date</small>'+formatDate(start)+'</div><div><small>Delivery deadline</small>'+formatDate(due)+(extension?' <small>Original: '+formatDate(start+turnaround*DAY)+' · +'+extension+' days</small>':'')+'</div></div>'+(delivered?'':'<div class="track" role="progressbar" aria-label="Delivery window elapsed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><div class="fill" style="width:'+percent+'%"></div></div><div class="timeline-foot"><span>'+Math.max(0,elapsed)+' of '+window+' days elapsed</span><span>'+percent+'%</span></div>')+'</section>';
}
const icons={view:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',copy:'<path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2"/>',email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A18 18 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.6 3a2 2 0 0 1-.6 2l-1.3 1.2a14 14 0 0 0 6.3 6.3l1.2-1.3a2 2 0 0 1 2-.6l3 .6a2 2 0 0 1 1.7 2Z"/>',text:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H3l2.4-4.1A8.5 8.5 0 1 1 21 11.5Z"/>'};
const svg=name=>'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const attr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// Premiere host links are stored only in the private client directory.
function premierePath(value,slug){
  if(typeof value!=='string'||value.length>500||!/^[a-z0-9][a-z0-9-]{1,100}$/.test(slug))return '';
  try{
    const u=new URL(value.trim(),origin),uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
    if(u.origin!==origin||u.username||u.password||u.search||u.pathname!=='/'+slug+'-premiere.html')return '';
    const params=new URLSearchParams(u.hash.slice(1)),room=params.get('room'),host=params.get('host');
    if(!uuid.test(room||'')||!host||host.length!==72||!uuid.test(host.slice(0,36))||!uuid.test(host.slice(36)))return '';
    return u.pathname+'#'+new URLSearchParams({room,host}).toString();
  }catch{return '';}
}
async function verifyPremierePath(value,slug){
  const path=premierePath(value,slug);
  if(!path)return '';
  const params=new URLSearchParams(path.split('#')[1]),room=params.get('room'),host=params.get('host');
  const rows=await editingDb('twg_premiere_test_rooms?select=id&id=eq.'+encodeURIComponent(room)+'&host_hash=eq.'+createHash('sha256').update(host).digest('hex'));
  return rows?.length===1?path:'';
}
function contactActions(path,record,ready){
  const premiere=ready?premierePath(record?.premiere_host_url,path.slice(1)):'';
  const premiereAction=premiere?'<a class="quick premiere-quick" style="color:#967542" href="'+attr(premiere)+'" title="Private Premiere" aria-label="Open Private Premiere management" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="m10 8 5 2.5-5 2.5V8ZM8 21h8m-4-4v4"/></svg></a>':'';
  const pagePath=record?.page_token?'/wedding/'+encodeURIComponent(record.page_token):path;
  const id=path.slice(1).replaceAll('-','_').toUpperCase();
  const email=record?.contact_email || record?.email || (process.env['CLIENT_'+id+'_EMAIL']||'');
  const phone=record?.phone ?? (process.env['CLIENT_'+id+'_PHONE']||'');
  const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const number=phone.replace(/[^+\d]/g,'');
  const validPhone=/^\+?\d{10,15}$/.test(number);
  const link=(kind,label,href)=>href?'<a class="quick" title="'+attr(label+' · '+(kind==='email'?email:phone))+'" aria-label="'+attr(label+' '+(kind==='email'?email:phone))+'" href="'+attr(href)+'">'+svg(kind)+'</a>':'<button class="quick" disabled title="'+label+' not recorded" aria-label="'+label+' not recorded">'+svg(kind)+'</button>';
  return '<div class="actions quick-actions"><a class="quick" title="View page" aria-label="View page" href="'+pagePath+'" target="_blank" rel="noopener noreferrer">'+svg('view')+'</a>'+premiereAction+'<button class="quick" type="button" title="Copy link" aria-label="Copy link" data-link="'+origin+pagePath+'">'+svg('copy')+'</button>'+link('email','Email',validEmail?'mailto:'+email:'')+link('phone','Call',validPhone?'tel:'+number:'')+link('text','Text',validPhone?'sms:'+number:'')+(ready?'<a class="quick" title="Editing analytics" aria-label="Editing analytics" href="/clients?editing=1&amp;wedding='+encodeURIComponent(path.slice(1))+'"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16h16M8 16v-5m4 5V7m4 9v-8m4 8V4"/></svg></a>':'')+(ready?'<button class="quick" type="button" title="Edit client" aria-label="Edit client" data-edit="edit-'+path.slice(1)+'"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14Z"/></svg></button>':'')+'</div>';
}
const defaults=[['Amberlee &amp; Austin','Delivered','/austin-amberlee',null],['Ashwin &amp; Brianna','In Progress','/ashwin-brianna','2026-10-10'],['Carleigh &amp; Chance','In Progress','/carleigh-chance','2026-10-24']];
const dbKey=()=>process.env.CLIENT_PORTAL_DB_KEY || '';
async function directoryRequest(method='GET',slug='',data){
  const secret=dbKey();
  if(!secret)throw Error('Database connection not configured');
  const headers={apikey:secret,'Content-Type':'application/json',Prefer:'return=minimal'};
  if(secret.startsWith('eyJ'))headers.Authorization='Bearer '+secret;
  const url='https://jjzjqjvdnaeuftptvmyw.supabase.co/rest/v1/twg_client_directory'+(slug?'?slug=eq.'+encodeURIComponent(slug):'?select=slug,email,phone,wedding_date,status,package_name,venue,venue_website,addons,contract_cents,paid_cents,payment_due_date,invoice_url,square_booking_payment_id,square_synced_at,square_receipt_url,square_invoice_id,square_extra_invoice_ids,recorded_tip_cents,booking_id,couple_name,page_token,production_notes,contact_email,planning_token,vision_story,vision_style,vision_moments,vision_people,vision_details,vision_extra,final_details,delivery_extension_days,film_enhancements,coordinator_requested,coordinator_notes,coordinator_submitted_at,timeline_name,timeline_uploaded_at,premiere_host_url');
  const response=await fetch(url,{method,headers,body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw Error('Database request failed');
  return method==='GET'?await response.json():null;
}
const money=c=>c==null?'Not recorded':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(c)/100);
const balance=r=>r?.contract_cents==null||r?.paid_cents==null?null:Math.max(0,Number(r.contract_cents)-Number(r.paid_cents));
function invoiceLink(value){try{const u=new URL(value);return u.protocol==='https:'&&['squareup.com','square.site','square.link'].some(d=>u.hostname===d||u.hostname.endsWith('.'+d))&&!u.username&&!u.password?u.href:''}catch{return ''}}

const squarePackages={'The Alpine':300000,'The Savannah':360000,'The Kamori':420000};
const normalizeName=v=>String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/);
const noteField=(note,label)=>String(note||'').match(new RegExp('(?:^|\\|)\\s*'+label+':\\s*([^|]+)','i'))?.[1].trim()||'';
function squareDate(value){return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;}
async function squarePayments(){
  const token=process.env.SQUARE_ACCESS_TOKEN, location=process.env.SQUARE_LOCATION_ID;
  if(!token||!location||process.env.SQUARE_ENVIRONMENT?.toLowerCase()!=='production')throw Error('Square production connection unavailable');
  const payments=new Map();let cursor='';
  for(let page=0;page<30;page++){
    const qs=new URLSearchParams({location_id:location,sort_order:'DESC',limit:'100'});if(cursor)qs.set('cursor',cursor);
    const response=await fetch('https://connect.squareup.com/v2/payments?'+qs,{headers:{Authorization:'Bearer '+token,'Square-Version':'2026-08-19'},signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error('Square payment lookup failed');
    const result=await response.json();if(!result||typeof result!=='object')throw Error('Invalid Square response');
    for(const p of result.payments||[])if(p.id&&p.location_id===location)payments.set(p.id,p);
    cursor=result.cursor;if(!cursor)return [...payments.values()];
  }
  throw Error('Square history exceeded safe scan limit');
}
function verifiedSquareBookings(payments){
  const byId=new Map(payments.map(p=>[p.id,p]));
  const completed=p=>p?.status==='COMPLETED'&&p.amount_money?.currency==='USD'&&Number.isSafeInteger(Number(p.amount_money.amount))&&Number(p.amount_money.amount)>0;
  const net=p=>{const amount=Number(p.amount_money.amount),refund=Number(p.refunded_money?.amount||0);if(!Number.isSafeInteger(refund)||refund<0||refund>amount)throw Error('Invalid refund amount');return amount-refund;};
  const out=[];
  for(const p of payments){
    if(!completed(p))continue;
    const note=String(p.note||'');
    if(/^Split booking /.test(note))continue;
    const split=note.match(/^Split first: ([^|]+) \| Deposit total: (\d+) \| /);
    const pkg=Object.keys(squarePackages).find(k=>note.includes(k+' 30% wedding retainer + 8.25% sales tax'));
    if(!pkg)continue;
    const date=noteField(note,'Wedding'), client=noteField(note,'Client'),partner=noteField(note,'Partner');
    if(!squareDate(date)||!client||!partner)continue;
    const subtotal=squarePackages[pkg],retainer=Math.round(subtotal*.3),expected=retainer+Math.round(retainer*.0825);
    const first=split?byId.get(split[1].trim()):null;
    if(split&&(!completed(first)||!/^Split booking [a-f0-9]{64} \| Card 1 \|/.test(first.note||'')||first.buyer_email_address!==p.buyer_email_address||Number(split[2])!==expected||Number(first.amount_money.amount)+Number(p.amount_money.amount)!==expected))continue;
    if(!split&&Number(p.amount_money.amount)!==expected)continue;
    const linked=payments.filter(x=>completed(x)&&noteField(x.note,'Original retainer payment')===p.id&&String(x.note||'').includes(pkg+' remaining wedding balance'));
    const paid=[p,...(first?[first]:[]),...linked].reduce((a,x)=>a+net(x),0);
    out.push({id:p.id,client,partner,date,pkg,paid,total:subtotal+Math.round(subtotal*.0825),email:String(p.buyer_email_address||'').trim(),receipt:invoiceLink(p.receipt_url)});
  }
  return out;
}

async function squareInvoices(){
 const token=process.env.SQUARE_ACCESS_TOKEN,location=process.env.SQUARE_LOCATION_ID;
 const rows=[];let cursor='';
 for(let i=0;i<30;i++){
  const qs=new URLSearchParams({location_id:location,limit:'100'});if(cursor)qs.set('cursor',cursor);
  const response=await fetch('https://connect.squareup.com/v2/invoices?'+qs,{headers:{Authorization:'Bearer '+token,'Square-Version':'2026-08-19'},signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('Invoice lookup returned HTTP '+response.status);
  const data=await response.json();rows.push(...(data.invoices||[]));cursor=data.cursor;if(!cursor)return rows;
 }
 throw Error('Invoice history scan limit reached');
}
function invoiceCandidates(record,item,invoices){
 const names=item[0].split(' &amp; ').map(x=>normalizeName(x)[0]);
 return invoices.filter(i=>{
  if(!['PAID','PARTIALLY_PAID','UNPAID','PAYMENT_PENDING','REFUNDED','PARTIALLY_REFUNDED'].includes(i.status))return false;
  const p=i.primary_recipient||{}, words=normalizeName([p.given_name,p.family_name,i.title,i.description].join(' '));
  const email=String(p.email_address||'').trim().toLowerCase();
  return names.every(n=>words.includes(n))||(record.email&&email===record.email.trim().toLowerCase()&&/\bwedding\b/i.test([i.title,i.description].join(' ')));
 });
}
function invoiceReview(record,item,invoices){
 const candidates=invoiceCandidates(record,item,invoices);
 if(!candidates.length)return '';
 return '<details class="editor"><summary>'+candidates.length+' possible Square invoice'+(candidates.length===1?'':'s')+' — review before importing</summary>'+candidates.map(i=>{
 const p=i.primary_recipient||{},requests=i.payment_requests||[],valid=requests.length&&requests.every(q=>q.computed_amount_money?.currency==='USD'&&Number.isSafeInteger(Number(q.computed_amount_money.amount)));
 const total=valid?requests.reduce((a,q)=>a+Number(q.computed_amount_money.amount),0):null;
 const link=invoiceLink(i.public_url);
 return '<div style="padding:12px 0;border-bottom:1px solid #ddd"><strong>'+attr(i.title||'Square invoice')+'</strong><p>'+attr([p.given_name,p.family_name].filter(Boolean).join(' '))+' · '+attr(i.invoice_number||i.id)+' · '+attr(i.status)+'</p><p>Invoice total: '+money(total)+'</p>'+(link?'<a href="'+attr(link)+'" target="_blank" rel="noopener noreferrer">Review invoice ↗</a>':'<p>Open this invoice in Square using its number above.</p>')+'</div>';
 }).join('')+'</details>';
}


const eligibleInvoice=i=>['PAID','PARTIALLY_PAID','UNPAID','PAYMENT_PENDING'].includes(i?.status)&&i.location_id===process.env.SQUARE_LOCATION_ID;
function invoiceAmounts(i){
 const requests=i.payment_requests||[];
 const cents=m=>m?.currency==='USD'&&Number.isSafeInteger(Number(m.amount))&&Number(m.amount)>=0?Number(m.amount):null;
 if(!requests.length||requests.some(q=>cents(q.computed_amount_money)===null||cents(q.total_completed_amount_money)===null))return null;
 const total=requests.reduce((a,q)=>a+cents(q.computed_amount_money),0),paid=requests.reduce((a,q)=>a+cents(q.total_completed_amount_money),0);
 return {total,paid};
}
async function saveInvoice(record,i,extras=[],tip=record.recorded_tip_cents){
 if(!eligibleInvoice(i)||!invoiceAmounts(i))throw Error('Invoice not eligible or amounts unavailable');
 if(record.square_booking_payment_id)throw Error('Website booking already linked');
 if(extras.some(x=>!eligibleInvoice(x)||!invoiceAmounts(x)))throw Error('Additional invoice needs review');
 const amounts=[i,...extras].map(invoiceAmounts);const total=amounts.reduce((a,x)=>a+x.total,0),paid=amounts.reduce((a,x)=>a+x.paid,0),p=i.primary_recipient||{};
 const data={square_invoice_id:i.id,square_extra_invoice_ids:extras.map(x=>x.id),recorded_tip_cents:tip,square_synced_at:new Date().toISOString(),contract_cents:total,paid_cents:paid,updated_at:new Date().toISOString()};
 const url=invoiceLink(i.public_url);if(url)data.invoice_url=url;
 const email=String(p.email_address||'').trim(),phone=String(p.phone_number||'').trim();
 if(!record.email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))data.email=email;
 if(!record.phone&&phone.length<=32&&/^[+\d ().-]{10,32}$/.test(phone))data.phone=phone;
 const dates=[i,...extras].flatMap(x=>x.payment_requests||[]).map(q=>q.due_date).filter(squareDate).sort();if(dates.length)data.payment_due_date=dates[dates.length-1];
 const words=[i.title,i.description].join(' ');const packages=Object.keys(squarePackages).filter(k=>words.toLowerCase().includes(k.toLowerCase()));
 if(!record.package_name&&packages.length===1)data.package_name=packages[0];
 await directoryRequest('PATCH',record.slug,data);
}
function invoicePicker(record,item,invoices){
 if(!invoices.length||record.square_booking_payment_id)return '';
 const matches=invoiceCandidates(record,item,invoices);
 const eligible=invoices.filter(i=>eligibleInvoice(i)&&invoiceAmounts(i));
 const sorted=[...eligible].sort((a,b)=>Number(matches.includes(b))-Number(matches.includes(a)));
 const opts=sorted.map(i=>{const p=i.primary_recipient||{},a=invoiceAmounts(i);return '<option value="'+attr(i.id)+'"'+(record.square_invoice_id===i.id?' selected':'')+'>'+attr((matches.includes(i)?'Possible match · ':'')+[p.given_name,p.family_name].filter(Boolean).join(' ')+' · '+(i.title||'Invoice')+' · '+(i.invoice_number||i.id)+' · '+money(a.total)+' · '+i.status)+'</option>'}).join('');
 return '<details class="editor"><summary>'+ (record.square_invoice_id?'Change linked Square invoice':'Find and link Square invoice')+'</summary><form method="post" action="/clients"><input type="hidden" name="action" value="link-invoice"><input type="hidden" name="slug" value="'+attr(record.slug)+'"><label>Choose the primary wedding invoice<select name="invoice_id" required><option value="">Select an invoice</option>'+opts+'</select></label><label>Additional invoices (hold Command or Ctrl to select multiple)<select name="extra_ids" multiple size="6">'+sorted.map(i=>{const p=i.primary_recipient||{};return '<option value="'+attr(i.id)+'"'+((record.square_extra_invoice_ids||[]).includes(i.id)?' selected':'')+'>'+attr([p.given_name,p.family_name,i.title,i.invoice_number,money(invoiceAmounts(i).total)].filter(Boolean).join(' · '))+'</option>'}).join('')+'</select></label><label>Separately recorded tips (USD)<input type="number" name="tip" min="0" step="0.01" value="'+(record.recorded_tip_cents==null?'':(record.recorded_tip_cents/100).toFixed(2))+'"></label><label style="display:flex;gap:8px;align-items:center"><input style="width:auto" type="checkbox" name="confirm" value="yes" required> I verified all selected invoices belong to this couple and represent distinct charges; no overlapping full-contract and deposit invoices.</label><p>Selected invoices are combined. Tips are recorded separately and do not reduce the contract balance.</p><button>Link and import invoice</button></form></details>';
}

async function syncSquare(){
  const records=await directoryRequest(),payments=await squarePayments(),bookings=verifiedSquareBookings(payments),messages=[];let invoices=[],invoiceError='';try{invoices=await squareInvoices()}catch(e){invoiceError=e.message}
  for(const record of records){
    const item=defaults.find(x=>x[2]==='/'+record.slug)||[attr(record.couple_name||'Wedding booking'),record.status,'/'+record.slug,record.wedding_date];
    const names=item[0].split(' &amp; ').map(x=>normalizeName(x)[0]);
    const candidates=bookings.filter(b=>{
      if(record.square_booking_payment_id)return b.id===record.square_booking_payment_id;
      const a=normalizeName(b.client),c=normalizeName(b.partner);
      return ((a[0]===names[0]&&c[0]===names[1])||(a[0]===names[1]&&c[0]===names[0]))&&(!record.wedding_date||record.wedding_date===b.date)&&(!record.email||record.email.toLowerCase()===b.email.toLowerCase());
    });
    const name=item[0].replace('&amp;','&');
    if(record.square_invoice_id){const i=invoices.find(x=>x.id===record.square_invoice_id);try{if(!i)throw Error('Linked invoice not found');const extras=(record.square_extra_invoice_ids||[]).map(id=>invoices.find(x=>x.id===id));if(extras.some(x=>!x))throw Error('Additional invoice missing');await saveInvoice(record,i,extras);messages.push(name+': invoice synced');}catch{messages.push(name+': linked invoice needs review');}continue;}
    if(candidates.length!==1){messages.push(name+': '+(candidates.length?'multiple matches; skipped':'no verified match'));continue;}
    const b=candidates[0];
    if(records.some(x=>x.slug!==record.slug&&x.square_booking_payment_id===b.id)){messages.push(name+': payment already linked; skipped');continue;}
    if(!record.square_booking_payment_id&&((record.contract_cents!=null&&Number(record.contract_cents)!==b.total)||(record.paid_cents!=null&&Number(record.paid_cents)!==b.paid)||(record.package_name&&record.package_name!==b.pkg))){messages.push(name+': existing financial details differ; skipped');continue;}
    const data={square_booking_payment_id:b.id,square_synced_at:new Date().toISOString(),square_receipt_url:b.receipt||null,package_name:b.pkg,contract_cents:b.total,paid_cents:b.paid,updated_at:new Date().toISOString()};
    if(!record.wedding_date)data.wedding_date=b.date;
    if(!record.email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email))data.email=b.email;
    if(!record.payment_due_date)data.payment_due_date=new Date(Date.parse(b.date+'T00:00:00Z')-14*DAY).toISOString().slice(0,10);
    try{await directoryRequest('PATCH',record.slug,data);messages.push(name+': synced');}catch{messages.push(name+': save failed');}
  }
  return {message:'Scanned '+payments.length+' payments; '+bookings.length+' recognized website bookings; '+invoices.length+' invoices. '+messages.join(' · ')+(invoiceError?' · '+invoiceError:''),invoices};
}

function venueWebsite(input){
 const value=String(input||'').trim();
 if(!value||/[\s\\]/.test(value))return '';
 try{
  const url=new URL(/^https?:\/\//i.test(value)?value:'https://'+value);
  return url.hostname.includes('.')&&!url.username&&!url.password&&url.href.length<=2048?url.href:'';
 }catch{return ''}
}
function venueLinks(record){
 const venue=String(record.venue||'').trim(), site=venueWebsite(record.venue_website);
 const link=(url,label,title)=>'<a class="venue-link" target="_blank" rel="noopener noreferrer" href="'+attr(url)+'" title="'+title+'">'+attr(label)+'</a>';
 const address=venue.split(' · ').pop()||venue;
 return [venue&&link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address),venue,'Open in Google Maps'),
  site&&link(site,'Venue website ↗','Open venue website')].filter(Boolean).join(' · ');
}
function financial(record){
 const r=record||{}, due=balance(r),total=r.contract_cents,paid=r.paid_cents,percent=total>0&&paid!=null?Math.max(0,Math.min(100,Math.round(paid/total*100))):null,link=invoiceLink(r.invoice_url);
 return '<section class="timeline finance"><div class="timeline-head"><span>Booked collection</span><strong>'+attr(r.package_name||'Not recorded')+'</strong></div>'+(r.venue||r.venue_website?'<p>'+venueLinks(r)+'</p>':'')+(r.addons?'<p>Add-ons: '+attr(r.addons)+'</p>':'')+'<div class="dates"><div><small>Contract total</small>'+money(total)+'</div><div><small>Amount paid</small>'+money(paid)+'</div><div><small>Balance due</small>'+money(due)+'</div></div>'+(percent==null?'':'<div class="track"><div class="fill" style="width:'+percent+'%"></div></div><p>'+percent+'% paid</p>')+'<div class="timeline-foot"><span>Payment due: '+(r.payment_due_date?formatDate(Date.parse(r.payment_due_date+'T00:00:00Z')):'Not recorded')+'</span>'+(link?'<a href="'+attr(link)+'" target="_blank" rel="noopener noreferrer">View Square invoice ↗</a>':'<span>Invoice not linked</span>')+'</div>'+(invoiceLink(r.square_receipt_url)?'<p><a href="'+attr(invoiceLink(r.square_receipt_url))+'" target="_blank" rel="noopener noreferrer">View booking receipt ↗</a></p>':'')+(r.recorded_tip_cents!=null?'<p>Separately recorded tips: '+money(r.recorded_tip_cents)+'</p>':'')+((r.square_extra_invoice_ids||[]).length?'<p>'+ (1+r.square_extra_invoice_ids.length)+' linked invoices</p>':'')+'<small>'+(r.square_synced_at?(r.square_invoice_id?'Square invoice synced · ':'Square booking payments synced · ')+attr(formatDate(Date.parse(r.square_synced_at))):'Manually recorded · not synced to Square')+'</small></section>';
}
function overview(clients){
 const active=clients.filter(c=>c[1]==='In Progress').length, delivered=clients.filter(c=>c[1]==='Delivered').length, upcoming=clients.filter(c=>c[1]==='Upcoming').length;
 const overdue=clients.filter(c=>c[1]==='In Progress'&&c[3]&&localDay()>Date.parse(c[3]+'T00:00:00Z')+deliveryDays(c[4])*DAY).length;
 const known=clients.filter(c=>balance(c[4])!=null), paid=clients.filter(c=>c[4]?.paid_cents!=null);
 return '<section class="overview">'+[['Upcoming weddings',upcoming],['Active edits',active],['Delivered',delivered],['Overdue edits',overdue],['Recorded payments',paid.length?money(paid.reduce((a,c)=>a+Number(c[4].paid_cents),0)):'Not recorded'],['Recorded balances',known.length?money(known.reduce((a,c)=>a+balance(c[4]),0)):'Not recorded']].map(([label,value])=>'<div><small>'+label+'</small><strong>'+value+'</strong></div>').join('')+'</section><p class="summary-note">Financial totals include recorded amounts only; '+known.length+' of '+clients.length+' clients have complete payment totals.</p>';
}
function bookingFields(r={}){
 r=r||{};
 const field=(name,label,value,type='text',extra='')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+attr(value??'')+'" '+extra+'></label>';
 return '<h3>Booking and payment details</h3>'+field('package_name','Collection',r.package_name,'text','maxlength="100"')+field('venue','Wedding venue',r.venue,'text','maxlength="200"')+field('venue_website','Venue website (optional)',r.venue_website,'text','maxlength="2048" inputmode="url" placeholder="https://example.com"')+field('addons','Add-ons',r.addons,'text','maxlength="500"')+field('contract','Contract total (USD)',r.contract_cents==null?'':(r.contract_cents/100).toFixed(2),'number','min="0" step="0.01"')+field('paid','Amount paid (USD)',r.paid_cents==null?'':(r.paid_cents/100).toFixed(2),'number','min="0" step="0.01"')+field('payment_due_date','Payment due date',r.payment_due_date,'date')+field('invoice_url','Square invoice URL',r.invoice_url,'url','maxlength="2048"');
}
function parseMoney(value){if(value==='')return null;if(typeof value!=='string'||!/^\d{1,8}(\.\d{1,2})?$/.test(value))throw Error('Invalid amount');return Math.round(Number(value)*100)}
function bookingData(form){
 const fields={package_name:100,venue:200,addons:500,invoice_url:2048};
 const data={};for(const [k,max] of Object.entries(fields)){if(typeof form[k]!=='string'||form[k].length>max)throw Error('Invalid field');data[k]=form[k].trim()||null}
 if(form.venue_website!==undefined){
  const site=venueWebsite(form.venue_website);
  if(typeof form.venue_website!=='string'||(form.venue_website.trim()&&!site))throw Error('Invalid venue website');
  data.venue_website=site||null;
 }
 if(data.invoice_url&&!invoiceLink(data.invoice_url))throw Error('Invalid Square invoice URL');
 data.contract_cents=parseMoney(form.contract);data.paid_cents=parseMoney(form.paid);
 const d=form.payment_due_date;if(typeof d!=='string'||(d&&(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)))throw Error('Invalid payment date');
 data.payment_due_date=d||null;return data;
}
function editor(path,status,date,record){
  const id=path.slice(1),email=record?.email||'',phone=record?.phone||'';
  return '<details class="editor" id="edit-'+id+'"><summary> Edit client details</summary><form method="post" action="/clients"><input type="hidden" name="action" value="edit"><input type="hidden" name="slug" value="'+id+'"><label>Booking email<input name="email" type="email" maxlength="254" value="'+attr(email)+'"></label><label>Preferred contact email (optional)<input name="contact_email" type="email" maxlength="254" value="'+attr(record?.contact_email||'')+'"></label><label>Phone<input name="phone" type="tel" maxlength="32" value="'+attr(phone)+'"></label><label>Wedding date<input name="date" type="date" value="'+attr(date||'')+'"></label><label>Delivery status<select name="status">'+['Upcoming','In Progress','Delivered'].map(x=>'<option'+(x===status?' selected':'')+'>'+x+'</option>').join('')+'</select></label>'+bookingFields(record)+'<label>Private Premiere host link (optional)<input name="premiere_host_url" type="text" maxlength="500" autocomplete="off" value="'+attr(record?.premiere_host_url?origin+record.premiere_host_url:'')+'" placeholder="Paste the private host management link"></label><p class="summary-note">Link an already-created premiere to show its shortcut. Leave blank to hide the icon.</p><button>Save changes</button></form></details>';
}

function compactSummary(status,date,record){
 const r=record||{},due=balance(r),total=r.contract_cents,paid=r.paid_cents;
 const pct=total>0&&paid!=null?Math.max(0,Math.min(100,Math.round(Number(paid)/Number(total)*100))):null;
 const financialLabel=due==null?'Not recorded':due===0?'Paid in full':money(due)+' due';
 const financialTone=due===0?'good':'';
 const financialSub=paid!=null?money(paid)+' paid'+(total!=null?' of '+money(total):''):'Payment details not recorded';
 let deliveryLabel='Date needed',deliveryTone='',deliverySub='60-day delivery window',elapsedPct=null;
 if(date&&squareDate(date)){
  const start=Date.parse(date+'T00:00:00Z'),deadline=start+deliveryDays(r)*DAY,remaining=Math.round((deadline-localDay())/DAY),elapsed=Math.round((localDay()-start)/DAY);
  deliverySub='Due '+formatDate(deadline)+(r.delivery_extension_days?' · +'+r.delivery_extension_days+' days approved':'');
  if(status!=='Delivered'){
   deliveryLabel=elapsed<0?'Wedding upcoming':remaining<0?(-remaining)+' '+(-remaining===1?'day':'days')+' overdue':remaining===0?'Due today':remaining+' '+(remaining===1?'day':'days')+' left';
   deliveryTone=remaining<=7?'late':remaining<=14?'warn':'good';
   if(elapsed>=0)elapsedPct=Math.max(0,Math.min(100,Math.round(elapsed/deliveryDays(r)*100)));
  }
 }
 if(status==='Delivered'){deliveryLabel='Delivered';deliveryTone='good';deliverySub=date?'Film delivery complete':'Wedding date not recorded';}
 const bar=(p,t)=>p==null?'':'<div class="track" role="progressbar" aria-label="'+(t==='payment'?'Payment progress':'Delivery window elapsed')+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><div class="fill" style="width:'+p+'%;background:'+(t==='payment'?'#64836b':deliveryTone==='late'?'#a7463d':deliveryTone==='warn'?'#b8873e':'#64836b')+'"></div></div>';
 return '<div class="card-summary"><section class="summary-block"><div class="summary-label">Payment</div><div class="summary-value '+financialTone+'">'+financialLabel+'</div><div class="summary-sub">'+financialSub+'</div>'+bar(pct,'payment')+'</section><section class="summary-block"><div class="summary-label">Film delivery</div><div class="summary-value '+deliveryTone+'">'+deliveryLabel+'</div><div class="summary-sub">'+deliverySub+'</div>'+bar(elapsedPct,'delivery')+'</section></div>';
}
function weddingDateTile(date){
 if(!date||!squareDate(date))return '<div class="date-tile" aria-label="Wedding date not recorded"><span class="month">Date</span><span class="day">—</span></div>';
 const d=new Date(date+'T00:00:00Z'),month=new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'}).format(d);
 return '<div class="date-tile" aria-label="'+attr(formatDate(d.getTime()))+'"><span class="month">'+month+'</span><span class="day">'+d.getUTCDate()+'</span><span class="year">'+d.getUTCFullYear()+'</span></div>';
}
function weddingCountdown(status,date){
 if(status!=='Upcoming'||!date||!squareDate(date))return '';
 const days=Math.round((Date.parse(date+'T00:00:00Z')-localDay())/DAY);
 return days>=0?'<p class="wedding-countdown">'+(days===0?'Wedding today':days+' '+(days===1?'day':'days')+' away')+'</p>':'';
}
function clientGroups(clients,ready,invoices){
 const groups=[['Upcoming weddings',clients.filter(c=>c[1]==='Upcoming').sort((a,b)=>(a[3]||'9999').localeCompare(b[3]||'9999'))],['In production',clients.filter(c=>c[1]==='In Progress')],['Delivered',clients.filter(c=>c[1]==='Delivered')]];
 return groups.filter(g=>g[1].length).map(([label,items])=>'<section class="client-group"><h3>'+label+'</h3><div class="panel client-list" style="margin-top:0">'+items.map(([name,status,path,date,record])=>clientCard(name,status,path,date,record,ready,invoices)).join('')+'</div></section>').join('');
}

function enhancementReview(record){
 const catalog=[['vows','Personal vows or letters',null,1],['interviews','Family & wedding party interviews',300,1],['ceremony','Long-form ceremony',350,2],['firstlooks','Long-form first looks',150,2],['raw','Raw footage',400,2],['speeches','Full-length speeches and toasts',200,3],['hours','Additional filming time',250,3],['premiere','The Private Premiere',250,4]];
 const packages=['The Alpine','The Savannah','The Kamori'],current=packages.indexOf(record.package_name),selected=catalog.filter(e=>(record.film_enhancements||[]).includes(e[0]));
 const level=current<0?-1:Math.max(current,...selected.filter(e=>e[3]<3&&e[0]!=='raw').map(e=>e[3]));
 return '<details class="more-details"><summary>Requested enhancements · '+selected.length+'</summary><div class="detail-stack"><p class="summary-note">Internal reference prices only; not quoted or purchased. All prices before tax.</p>'+(selected.length?selected.map(e=>'<div class="timeline-foot"><strong>'+attr(e[1])+'</strong><span>'+(e[2]==null?'Quote required':money(e[2]*100)+(e[0]==='hours'?' / hour':''))+'</span></div>').join(''):'<p>No preferences selected yet.</p>')+(level>current&&current>=0?'<p>Recommended: '+packages[level]+' · '+money((level-current)*60000)+' collection difference.</p>':'')+(selected.some(e=>e[0]==='raw')&&level>=0&&level<2?'<p>Raw footage: standalone $400 add-on before tax; no collection upgrade required.</p>':'')+(selected.some(e=>e[0]==='premiere')?'<p>The Private Premiere is a standalone upgrade available with every collection.</p>':'')+(selected.some(e=>e[3]===3)?'<p>Review separately: preferences not expressly included in any collection.</p>':'')+'<details class="editor"><summary>Internal enhancement price reference</summary>'+catalog.map(e=>'<div class="timeline-foot"><span>'+attr(e[1])+'</span><strong>'+(e[2]==null?'Quote required':money(e[2]*100)+(e[0]==='hours'?' / hour':''))+'</strong></div>').join('')+'</details></div></details>';
}
function filmVision(record){
 if(!record?.page_token||!record.planning_token||record.status==='Delivered')return '';
 const fields=[['vision_story','Your love story'],['vision_moments','Meaningful moments'],['vision_people','Family & loved ones — interviews'],['vision_details','Wedding day details'],['vision_extra','Anything else']];
 const count=fields.filter(([k])=>String(record[k]||'').trim()).length;
 const url=origin+'/planning/'+encodeURIComponent(record.slug)+'/'+encodeURIComponent(record.planning_token);
 const answers=fields.filter(([k])=>String(record[k]||'').trim()).map(([k,label])=>'<div><strong>'+label+'</strong><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+attr(record[k])+'</p></div>').join('');
 return '<details class="more-details"><summary>Film Vision · '+count+' of 5 completed</summary><div class="detail-stack"><div class="track"><div class="fill" style="width:'+Math.round(count/5*100)+'%"></div></div><p class="summary-note">Private couple responses. Share this planning link only with the couple.</p><div class="actions"><a class="action secondary" target="_blank" rel="noopener noreferrer" href="'+attr(url)+'">Open planning page</a><button class="secondary" type="button" data-link="'+attr(url)+'">Copy private link</button></div>'+ (answers||'<p>No responses yet.</p>')+(record.final_details?'<div><strong>Final wedding details</strong><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+attr(record.final_details)+'</p></div>':'')+'</div></details>';
}
function finalDetailsReview(record){
 if(!record?.planning_token||record.status==='Delivered')return '';
 const received=record.coordinator_submitted_at||record.timeline_uploaded_at||String(record.final_details||'').trim();
 const status=received?'Details received — awaiting review':record.coordinator_requested?'Awaiting wedding coordinator':'Awaiting final details';
 return '<details class="more-details"><summary>Final details · '+status+'</summary><div class="detail-stack">'+(record.coordinator_notes?'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+attr(record.coordinator_notes)+'</p>':'')+(record.timeline_name?'<a class="action secondary" href="/clients?timeline='+encodeURIComponent(record.slug)+'">Download '+attr(record.timeline_name)+'</a>':'<p>No PDF timeline uploaded.</p>')+(record.coordinator_submitted_at?'<p>Coordinator submission: '+attr(record.coordinator_submitted_at)+'</p>':'')+'</div></details>';
}
function productionNotes(record){
 if(!record)return '';
 const notes=record.production_notes||'';
 return '<details class="more-details"><summary>Production notes'+(notes?' · Saved':'')+'</summary><div class="detail-stack">'+(notes?'<div style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65;padding:12px;background:#f7f5f1;border-radius:12px">'+attr(notes)+'</div>':'<p>No production notes yet.</p>')+'<details class="editor"><summary>'+(notes?'Edit notes':'Add notes')+'</summary><form method="post" action="/clients"><input type="hidden" name="action" value="production-notes"><input type="hidden" name="slug" value="'+attr(record.slug)+'"><label>Private production notes<textarea name="notes" rows="14" maxlength="20000" style="width:100%;padding:12px;border:1px solid #bbb;border-radius:8px;font:inherit;resize:vertical">'+attr(notes)+'</textarea></label><button>Save notes</button></form></details></div></details>';
}
function visibleDeliveryDeadline(status,date,record){
 if(status==='Delivered'||!date||!squareDate(date))return '';
 const deadline=Date.parse(date+'T00:00:00Z')+deliveryDays(record)*DAY,remaining=Math.round((deadline-localDay())/DAY);
 const upcoming=Date.parse(date+'T00:00:00Z')>localDay();
 const countdown=upcoming?'':remaining<0?' · '+(-remaining)+' '+(-remaining===1?'day':'days')+' overdue':remaining===0?' · Due today':' · '+remaining+' '+(remaining===1?'day':'days')+' left';
 const tone=upcoming?'':remaining<=7?' deadline-late':remaining<=14?' deadline-warn':' deadline-good';
 return '<p class="visible-deadline'+tone+'">Delivery deadline: '+formatDate(deadline)+countdown+'</p>';
}
function clientCard(name,status,path,date,record,ready,invoices){
 const r=record||{},meta=[attr(r.package_name||'Collection not recorded'),venueLinks(r)].filter(Boolean).join(' · ');
 return '<article class="client"><div class="client-heading">'+weddingDateTile(date)+'<div class="client-info"><h2>'+name+'</h2><span class="status '+(status==='Delivered'?'status-delivered':status==='In Progress'?'status-in-progress':'')+'">'+attr(status)+'</span><p class="client-meta">'+meta+'</p>'+weddingCountdown(status,date)+visibleDeliveryDeadline(status,date,record)+'</div></div>'+contactActions(path,record,ready)+'<details class="client-expand"><summary>Client details</summary><div class="client-expanded-content">'+compactSummary(status,date,record)+'<details class="more-details"><summary>Booking, payments &amp; invoices</summary><div class="detail-stack">'+(r.booking_id?'<p class="summary-note">Booking ID: '+attr(r.booking_id)+'</p>':'')+financial(record)+timeline(status,date,record)+(record?invoiceReview(record,[name,status,path,date],invoices)+invoicePicker(record,[name,status,path,date],invoices):'')+'</div></details>'+(ready?filmVision(record)+finalDetailsReview(record)+(record&&record.status!=='Delivered'?enhancementReview(record):'')+productionNotes(record)+editor(path,status,date,record):'')+'</div></details></article>';
}

const inquiryStatuses=['New','Contacted','Consultation','Proposal sent','Closed'];
async function inquiryDb(query='',method='GET',data){
 const key=dbKey();if(!key)throw Error('Inquiry database unavailable');
 const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=minimal'};if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key;
 const result=await fetch('https://jjzjqjvdnaeuftptvmyw.supabase.co/rest/v1/twg_inquiries'+query,{method,headers,body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(5000)});
 if(!result.ok)throw Error('Inquiry database unavailable');return method==='GET'?result.json():null;
}
function inquirySection(rows,records){
 if(rows===null)return '<section class="client-group"><h3>Wedding inquiries</h3><p>Inquiries are temporarily unavailable.</p></section>';
 const booked=i=>records.some(r=>r.square_booking_payment_id&&r.wedding_date===i.wedding_date&&r.email&&r.email.toLowerCase()===i.email.toLowerCase());
 const open=rows.filter(i=>i.status!=='Closed'&&!booked(i));
 const closed=rows.filter(i=>i.status==='Closed'||booked(i));
 const render=i=>{
 const number=String(i.phone||'').replace(/[^\d+]/g,'');
 const details=[['Email',i.email],['Phone',i.phone],['Venue',i.venue],['Interested in',i.package_name],['Planner',i.planner],['Referral',i.referral],['Wedding vision',i.vision]];
 return '<article class="client"><div class="client-heading">'+weddingDateTile(i.wedding_date)+'<div class="client-info"><h2>'+attr(i.couple_name)+'</h2><span class="status">'+attr(booked(i)?'Booked':i.status)+(i.risk_score>=25?' · Review for spam':'')+'</span><p class="client-meta">'+[i.package_name&&attr(i.package_name),venueLinks(i)].filter(Boolean).join(' · ')+'</p></div></div><div class="actions quick-actions">'+(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.email)?'<a class="quick" aria-label="Email" title="Email" href="'+attr('mailto:'+i.email)+'">'+svg('email')+'</a>':'')+(/^\+?\d{10,15}$/.test(number)?'<a class="quick" aria-label="Call" title="Call" href="tel:'+number+'">'+svg('phone')+'</a><a class="quick" aria-label="Text" title="Text" href="sms:'+number+'">'+svg('text')+'</a>':'')+'</div><details class="more-details"><summary>Inquiry details</summary><div class="detail-stack">'+details.filter(x=>x[1]).map(([k,v])=>'<div><small>'+k+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:3px 0">'+(k==='Venue'?venueLinks(i):attr(v))+'</p></div>').join('')+(booked(i)?'':'<form method="post" action="/clients"><input type="hidden" name="action" value="inquiry-status"><input type="hidden" name="id" value="'+attr(i.id)+'"><label>Inquiry status<select name="status">'+inquiryStatuses.map(v=>'<option'+(v===i.status?' selected':'')+'>'+v+'</option>').join('')+'</select></label><button>Save status</button></form>')+'</div></details></article>';
 };
 return '<section class="client-group"><h3>Wedding inquiries · '+open.length+'</h3><p class="summary-note" style="margin:0">Prospective clients — not included in confirmed bookings or revenue.</p><div class="panel client-list" style="margin-top:0">'+(open.length?open.map(render).join(''):'<p>No open inquiries yet.</p>')+'</div>'+(closed.length?'<details class="more-details"><summary>Closed and booked inquiries ('+closed.length+')</summary><div class="panel client-list">'+closed.map(render).join('')+'</div></details>':'')+'</section>';
}
function dashboard(records=[],notice="",ready=false,invoices=[],inquiries=[]){const clients=defaults.map(([name,status,path,date])=>{const record=records.find(x=>x.slug===path.slice(1));return [name,record?.status||status,path,record?record.wedding_date:date,record]}).concat(records.filter(r=>!defaults.some(x=>x[2]==='/'+r.slug)).map(r=>[attr(r.couple_name||'Wedding booking'),r.status,'/'+r.slug,r.wedding_date,r]));return page('<header>'+brand+'<form method="post" action="/clients"><input type="hidden" name="action" value="logout"><button class="secondary">Sign out</button></form></header><h1>Client Dashboard</h1><p>Manage bookings, payments and wedding film delivery.</p><a class="action secondary" href="/clients?editing=1">Editing Analytics</a> <a class="action secondary" href="/clients?finance=1">Financial Management</a>'+(notice?'<p class="sync-notice" role="status">'+attr(notice)+'</p>':'')+overview(clients) +clientGroups(clients,ready,invoices)+(ready?inquirySection(inquiries,records):'')+'<script>document.querySelectorAll(\'[data-edit]\').forEach(b=>b.addEventListener(\'click\',()=>{const d=document.getElementById(b.dataset.edit);const parent=d.closest(".client-expand");if(parent)parent.open=true;d.open=!d.open;if(d.open)d.scrollIntoView({block:\'nearest\'})}));document.querySelectorAll("[data-link]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(b.dataset.link);b.setAttribute("aria-label","Link copied");b.title="Link copied"}catch{window.prompt("Copy client link",b.dataset.link)}}));</script>');}

function editingAnalyticsPage(records,totals,devices,token='',settings=[]){
 const hours=n=>{n=Math.max(0,Number(n)||0);return Math.floor(n/3600)+'h '+Math.floor(n%3600/60)+'m';};
 const rows=records.map(r=>{const matches=totals.filter(t=>t.wedding_slug===r.slug);const sum=k=>matches.reduce((a,t)=>a+Number(t[k]||0),0);return '<article class="client"><div class="client-info"><h2>'+attr(r.couple_name||r.slug)+'</h2><p>'+attr(r.status||'')+'</p></div><div class="overview"><div><small>Active editing</small><strong>'+hours(sum('active_seconds')+Number(settings.find(x=>x.wedding_slug===r.slug)?.historical_editing_seconds||0))+'</strong></div><div><small>Project open</small><strong>'+hours(sum('open_seconds'))+'</strong></div><div><small>Rendering</small><strong>'+hours(sum('render_seconds'))+'</strong></div></div><p class="summary-note">'+(matches.length?'Synced project records: '+matches.length:settings.some(x=>x.wedding_slug===r.slug&&Number(x.historical_editing_seconds)>0)?'Historical editing recorded':'No synced editing data yet')+'</p></article>';}).join('');
 const deviceDate=value=>value?attr(new Date(value).toLocaleString('en-US',{timeZone:'America/Chicago'}))+' CT':'Never';
 const deviceRow=d=>{const matches=totals.filter(t=>t.device_id===d.id);const last=matches.map(t=>t.updated_at).filter(Boolean).sort().at(-1);const recent=last&&Date.now()-Date.parse(last)<5*60*1000;const status=d.revoked_at?'Disconnected':!last?'Awaiting first sync':recent?'Recently syncing':'Offline / no recent sync';const color=d.revoked_at?'#746d63':recent?'#487552':'#967542';return '<div class="client"><div class="client-info"><h2>'+attr(d.label)+'</h2><p style="color:'+color+'"><strong>'+status+'</strong></p><p class="summary-note">Last sync: '+deviceDate(last)+'<br>Synced projects: '+matches.length+'<br>Registered: '+deviceDate(d.created_at)+'</p></div>'+(!d.revoked_at?'<form method="post" action="/clients" onsubmit="return confirm(\'Disconnect this tracker? Existing editing records are retained.\')"><input type="hidden" name="action" value="editing-revoke"><input type="hidden" name="id" value="'+attr(d.id)+'"><button class="secondary">Disconnect</button></form>':'')+'</div>';};
 const retired=devices.filter(d=>d.revoked_at);
 const deviceRows=devices.filter(d=>!d.revoked_at).map(deviceRow).join('')+(!devices.some(d=>!d.revoked_at)?'<p>No paired trackers.</p>':'')+'<p class="summary-note">Activity is estimated from project syncs in the last 5 minutes. A paired Mac may be idle or have Resolve closed.</p>'+(retired.length?'<details class="more-details"><summary>Disconnected devices ('+retired.length+')</summary>'+retired.map(deviceRow).join('')+'</details>':'');
 return page('<header>'+brand+'<a class="action secondary" href="/clients">Client Dashboard</a></header><h1>Editing Analytics</h1><p>Private post-production totals from your paired Mac.</p>'+(token?'<section class="panel"><h2>Device pairing token</h2><p>Copy this token into your tracker. It is shown only once. Keep it private.</p><input readonly value="'+attr(token)+'" aria-label="Pairing token"></section>':'')+'<section class="panel"><h2>Tracker devices</h2>'+deviceRows+'<form method="post" action="/clients"><input type="hidden" name="action" value="editing-pair"><label>Device name<input name="label" maxlength="100" required value="Editing Mac"></label><button>Generate pairing token</button></form></section><section class="panel"><h2>Wedding editing totals</h2>'+rows+'</section>');
}

async function weddingEditingPage(slug){
 const records=await directoryRequest();
 const r=records.find(x=>x.slug===slug);
 const fallback=defaults.find(x=>x[2]==='/'+slug);
 if(!r&&!fallback)return null;
 const totals=r?await editingDb('twg_editing_totals?select=project_id,active_seconds,open_seconds,render_seconds,updated_at&wedding_slug=eq.'+encodeURIComponent(slug)+'&order=updated_at.desc'):[];
 const sum=k=>totals.reduce((a,t)=>a+Number(t[k]||0),0);
 const duration=n=>{n=Math.max(0,Math.floor(Number(n)||0));return Math.floor(n/3600)+'h '+Math.floor(n%3600/60)+'m '+n%60+'s';};
 const syncedActive=sum('active_seconds'),open=sum('open_seconds'),render=sum('render_seconds');
 const metric=(name,value)=>{const n=Math.max(0,Math.floor(Number(value)||0));const parts=[[Math.floor(n/3600),'hr'],[Math.floor(n%3600/60),'min'],[n%60,'sec']];return '<div style="border:1px solid #e3dfd7;border-radius:14px;padding:18px 20px"><small style="display:block;font-size:14px;color:#746d63;margin-bottom:10px">'+name+'</small><strong class="analytics-time" style="display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;font-family:Arial,sans-serif;font-variant-numeric:tabular-nums;font-size:clamp(30px,5vw,44px);font-weight:500;letter-spacing:-.04em">'+parts.map(([v,u])=>'<span style="white-space:nowrap">'+String(v).padStart(2,'0')+' <span style="font-size:14px;font-weight:400;letter-spacing:0;color:#746d63">'+u+'</span></span>').join('')+'</strong></div>';};
 const categories=['Second shooter','Travel','Parking / tolls','Music / licensing','Equipment rental','Other'];
 const [settings,expenses]=r?await Promise.all([editingDb('twg_wedding_labor_settings?select=filming_minutes,historical_editing_seconds&wedding_slug=eq.'+encodeURIComponent(slug)),editingDb('twg_wedding_expenses?select=id,category,description,amount_cents,expense_date&wedding_slug=eq.'+encodeURIComponent(slug)+'&order=expense_date.desc')]):[[],[]];
 const historical=Number(settings[0]?.historical_editing_seconds||0),active=historical+syncedActive;
 const hasEditing=totals.length>0||historical>0;
 const filmingMinutes=settings[0]?.filming_minutes??480;
 const filmingSeconds=filmingMinutes*60;
 const expenseCents=expenses.reduce((a,e)=>a+Number(e.amount_cents),0);
 const laborSeconds=filmingSeconds+active;
 const contract=r?.contract_cents==null?null:Number(r.contract_cents);
 const validContract=contract!==null&&Number.isFinite(contract)&&contract>=0;
 const tip=Math.max(0,Number(r?.recorded_tip_cents)||0),revenue=validContract?contract+tip:null;
 const hourly=validContract&&hasEditing&&laborSeconds>0?money(Math.round(revenue*3600/laborSeconds))+'/hr':'Not available yet';
 const laborDuration=n=>{const hours=Math.floor(n/3600),minutes=Math.floor(n%3600/60),seconds=Math.floor(n%60);return hours+' '+(hours===1?'hour':'hours')+(minutes?' '+minutes+' min':'')+(seconds?' '+seconds+' sec':'');};
 const filmingPct=laborSeconds?Math.round(filmingSeconds/laborSeconds*100):0,editingPct=laborSeconds?100-filmingPct:0;
 const earningRow=(label,value)=>'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;flex-wrap:wrap;padding:10px 0"><span>'+label+'</span><strong style="margin-left:auto;text-align:right;font-variant-numeric:tabular-nums">'+value+'</strong></div>';
 const earnings='<section class="panel"><h2>Hourly earnings</h2><div style="padding:18px 0 24px;border-bottom:1px solid #e3dfd7"><small style="display:block;color:#746d63;font-size:14px">Estimated gross hourly earnings</small><div style="font:500 clamp(36px,6vw,52px) Arial,sans-serif;color:#487552;letter-spacing:-.04em;margin-top:12px;font-variant-numeric:tabular-nums">'+hourly+'</div></div><div style="padding:14px 0;font-size:16px">'+earningRow('Contract revenue',validContract?money(contract):'Not recorded')+earningRow('Gratuity',money(tip))+earningRow('Total revenue',money(revenue))+earningRow('On-location filming',laborDuration(filmingSeconds))+earningRow('Active editing',laborDuration(active))+earningRow('Total labor',laborDuration(laborSeconds))+'</div><div style="border-top:1px solid #e3dfd7;padding-top:22px"><div role="img" aria-label="Filming '+filmingPct+' percent, editing '+editingPct+' percent" style="display:flex;height:8px;border-radius:20px;overflow:hidden;background:#e4e0d8"><span style="width:'+filmingPct+'%;background:#b49a70"></span><span style="width:'+editingPct+'%;background:#514b43"></span></div><div style="display:flex;justify-content:space-between;gap:12px;margin-top:12px;font-size:13px;color:#746d63"><span>Filming · '+filmingPct+'%</span><span>Editing · '+editingPct+'%</span></div></div><details class="more-details" style="margin-top:22px"><summary>How earnings are calculated</summary><p class="summary-note">Uses the recorded filming hours (8 hours by default) plus tracked active editing. Excludes unattended rendering, idle time, travel, other work, expenses and taxes. Based on contract revenue plus recorded gratuities, not payments received. In-progress weddings may show a higher rate until editing is finished.</p></details>'+(!hasEditing?'<p class="summary-note">Hourly estimate becomes available when editing time is recorded.</p>':'')+'</section>';
 const net=validContract?revenue-expenseCents:null;
 const netHourly=net!==null&&hasEditing&&laborSeconds>0?money(Math.round(net*3600/laborSeconds))+'/hr':'Not available yet';
 const hidden=(action)=>'<input type="hidden" name="action" value="'+action+'"><input type="hidden" name="slug" value="'+attr(slug)+'">';
 const profit='<section class="panel"><h2>Project profitability</h2><p class="summary-note">After recorded direct expenses, before taxes and general overhead.</p><div class="overview"><div><small>Direct expenses</small><strong>'+money(expenseCents)+'</strong></div><div><small>Project earnings</small><strong>'+money(net)+'</strong></div><div><small>Net hourly earnings</small><strong>'+netHourly+'</strong></div></div>'+(r?'<details class="more-details" style="margin-top:20px"><summary>Adjust filming time</summary><form method="post" action="/clients">'+hidden('editing-filming')+'<label>Filming hours<input type="number" name="hours" min="0" max="168" step="0.25" required value="'+(filmingMinutes/60)+'"></label><button>Save filming hours</button></form></details>':'')+'</section>';
 const receiptRows=expenses.length?await editingDb('twg_expense_receipts?select=expense_id,file_name&expense_id=in.('+expenses.map(e=>e.id).join(',')+')').catch(()=>null):[];
 const receiptControls=e=>{const receipt=receiptRows?.find(x=>x.expense_id===e.id);return '<details class="more-details"><summary>'+(receipt?'Receipt attached':'Attach receipt')+'</summary>'+(receipt?'<p>'+attr(receipt.file_name)+' · <a href="/clients?receipt='+encodeURIComponent(e.id)+'">Download receipt</a></p>':'')+'<form method="post" action="/clients" class="receipt-upload">'+hidden('editing-receipt-upload')+'<input type="hidden" name="id" value="'+attr(e.id)+'"><input type="hidden" name="receipt_data"><input type="hidden" name="receipt_name"><input type="hidden" name="receipt_type"><label>Receipt (PDF, JPG, PNG or WebP, max 2 MB)<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" required></label><button type="submit">'+(receipt?'Replace receipt':'Upload receipt')+'</button><p class="summary-note" role="status"></p></form></details>';};
 const receiptScript='<script>document.querySelectorAll(".receipt-upload").forEach(form=>form.addEventListener("submit",async event=>{event.preventDefault();const file=form.querySelector("input[type=file]").files[0], status=form.querySelector("[role=status]"),button=form.querySelector("button");if(!file||file.size>2097152){status.textContent="Choose a file no larger than 2 MB.";return;}button.disabled=true;try{const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});form.elements.receipt_data.value=data.split(",")[1];form.elements.receipt_name.value=file.name;form.elements.receipt_type.value=file.type;form.querySelector("input[type=file]").disabled=true;form.submit()}catch{status.textContent="Could not read receipt. Try again.";button.disabled=false}}));</script>';
 const expensePanel='<section class="panel"><h2>Wedding expenses</h2><p class="summary-note">Record actual project costs. No expenses are assumed.</p>'+expenses.map(e=>'<div class="client"><div class="client-info"><strong>'+attr(e.category)+' · '+money(e.amount_cents)+'</strong><p>'+attr(e.expense_date)+' · '+attr(e.description||'')+'</p>'+receiptControls(e)+'</div><form method="post" action="/clients" onsubmit="return confirm(\'Remove this expense and its receipt?\')">'+hidden('editing-expense-delete')+'<input type="hidden" name="id" value="'+attr(e.id)+'"><button class="secondary">Remove</button></form></div>').join('')+(!expenses.length?'<p>No expenses recorded.</p>':'')+(r?'<details class="more-details" style="margin-top:18px"><summary>Add expense</summary><form method="post" action="/clients">'+hidden('editing-expense-add')+'<label>Category<select name="category" required style="width:100%;padding:12px">'+categories.map(c=>'<option>'+attr(c)+'</option>').join('')+'</select></label><label>Amount ($)<input name="amount" type="number" min="0.01" max="1000000" step="0.01" required></label><label>Date<input name="date" type="date" required></label><label>Description<input name="description" maxlength="240"></label><button>Add expense</button></form></details>':'')+'</section>';
 const details=totals.map((t,i)=>'<article class="client"><div class="client-info"><h2>Resolve project '+(i+1)+'</h2><p class="summary-note">Project ID: '+attr(t.project_id)+'</p><p class="summary-note">Last synced: '+attr(new Date(t.updated_at).toLocaleString('en-US',{timeZone:'America/Chicago'}))+' CT</p><p>Active: '+duration(t.active_seconds)+' · Open: '+duration(t.open_seconds)+' · Rendering: '+duration(t.render_seconds)+'</p></div></article>').join('');
 return page('<header>'+brand+'<a class="action secondary" href="/clients">Client Dashboard</a></header><p><a href="/clients?editing=1">All editing analytics</a></p><h1>'+ (r?attr(r.couple_name||slug):fallback[0])+'</h1><p>Editing Analytics · '+attr(r?.package_name||'Collection not recorded')+' · '+attr(r?.status||fallback?.[1]||'')+'</p><style>.wedding-analytics-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start;margin-top:26px}.wedding-analytics-grid>.panel{margin:0;min-width:0;padding:24px}.wedding-analytics-grid .analytics-time{font-size:clamp(26px,3.1vw,36px)!important;gap:5px 9px!important}@media(max-width:800px){.wedding-analytics-grid{grid-template-columns:minmax(0,1fr)}.wedding-analytics-grid>.panel{padding:22px}}</style><div class="wedding-analytics-grid"><section class="panel"><h2>Post-production overview</h2><div style="display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:22px">'+metric('Active editing',active)+metric('Project open',open)+metric('Rendering',render)+'</div>'+(historical?'<p class="summary-note">Includes '+duration(historical)+' of manually recorded historical editing. Project open and rendering reflect tracked sessions only.</p>':'')+(totals.length?'<p class="summary-note">Last synchronized: '+attr(new Date(totals[0].updated_at).toLocaleString('en-US',{timeZone:'America/Chicago'}))+' CT</p>':historical?'<p class="summary-note">Historical labor recorded; no Resolve sessions synced.</p>':'<p>No editing data has synced for this wedding yet. <a href="/clients?editing=1">Pair your tracker</a> to get started.</p>')+'</section>'+earnings+'</div>'+profit+expensePanel+receiptScript+'<details class="panel" style="padding:18px 24px"><summary style="cursor:pointer;font-size:13px;color:#746d63">Synced Resolve projects ('+totals.length+')</summary><div style="margin-top:18px;overflow-wrap:anywhere">'+(details||'<p>No linked projects yet.</p>')+'</div></details>');
}

async function loadEditingAnalytics(token=''){
 const [records,totals,devices,settings]=await Promise.all([directoryRequest(),editingDb('twg_editing_totals?select=device_id,project_id,wedding_slug,active_seconds,open_seconds,render_seconds,updated_at'),editingDb('twg_editing_devices?select=id,label,revoked_at,created_at&order=created_at.desc'),editingDb('twg_wedding_labor_settings?select=wedding_slug,historical_editing_seconds')]);return editingAnalyticsPage(records,totals,devices,token,settings);
}


const financeLabels={revenue:'Cash received',overhead:'General business expense',owner:"Owner's draw",tax_reserve:'Tax reserve transfer',reinvest:'Reinvestment transfer',emergency:'Emergency reserve transfer',retained:'Retained profit transfer',tax_payment:'Federal estimated tax payment'};
const financeBuckets=[['owner','owner_pct',"Owner's draw",40],['tax_reserve','tax_pct','Tax reserve',35],['reinvest','reinvest_pct','Business reinvestment',10],['emergency','emergency_pct','Emergency reserve',10],['retained','retained_pct','Retained profit',5]];
const financeYear=v=>typeof v==='string'&&/^\d{4}$/.test(v)&&Number(v)>=2000&&Number(v)<=2100?Number(v):null;
const financeAmount=v=>typeof v==='string'&&/^\d{1,9}(?:\.\d{1,2})?$/.test(v)?Math.round(Number(v)*100):null;
const financeUrl=y=>'/clients?finance=1&year='+y;
async function financialPage(year){
 const [records,plans,entries,expenses]=await Promise.all([directoryRequest(),editingDb('twg_financial_plan?tax_year=eq.'+year),editingDb('twg_financial_entries?tax_year=eq.'+year+'&order=entry_date.desc,created_at.desc'),editingDb('twg_wedding_expenses?select=wedding_slug,amount_cents,expense_date&expense_date=gte.'+year+'-01-01&expense_date=lt.'+(year+1)+'-01-01')]);
 const plan=plans[0]||{}, rate=b=>Number(plan[b[1]]??b[3]), sum=kind=>entries.filter(e=>e.kind===kind).reduce((a,e)=>a+Number(e.amount_cents),0);
 const received=sum('revenue'),overhead=sum('overhead'),direct=expenses.reduce((a,e)=>a+Number(e.amount_cents),0),obligations=Number(plan.obligations_cents||0),profit=received-overhead-direct,available=Math.max(0,profit-obligations);
 const taxPaid=sum('tax_payment'),reservePaid=entries.filter(e=>e.kind==='tax_payment'&&e.from_reserve).reduce((a,e)=>a+Number(e.amount_cents),0),reserve=sum('tax_reserve')-reservePaid;
 const targets=financeBuckets.map(b=>Math.floor(available*rate(b)/100));targets[4]+=available-targets.reduce((a,b)=>a+b,0);
 const allocated=financeBuckets.reduce((a,b)=>a+sum(b[0]),0)+taxPaid-reservePaid;
 const confirmations=entries.length?await editingDb('twg_financial_confirmations?select=entry_id,file_name&entry_id=in.('+entries.map(e=>e.id).join(',')+')'):[];
 const hidden=action=>'<input type="hidden" name="action" value="'+action+'"><input type="hidden" name="year" value="'+year+'">';
 const palette=['#64836b','#b49a70','#8f7459','#817e72','#514b43'];
 const tones={'Cash received':'green','Direct wedding costs':'rose','General expenses':'rose','Cash surplus before reserves':'green','Unpaid obligations':'amber','Unallocated planning cash':'blue','Suggested tax allocation':'amber','Recorded tax reserve transfers':'amber','Federal payments recorded':'green','Remaining recorded reserve':'blue'};
 const allocationBar='<div class="fin-bar" role="img" aria-label="Planned allocation percentages">'+financeBuckets.map((b,i)=>'<span style="width:'+rate(b)+'%;background:'+palette[i]+'"></span>').join('')+'</div>';
 const tiles=items=>'<div class="overview">'+items.map(([k,v])=>'<div class="fin-tile '+(tones[k]||'')+'"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>';
 const field=(name,label,type,extra='')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" '+extra+'></label>';
 const today=new Date(localDay()).toISOString().slice(0,10);
 const weddingOptions='<option value="">General business / no wedding</option>'+records.map(r=>'<option value="'+attr(r.slug)+'">'+attr(r.couple_name||r.slug)+'</option>').join('');
 const form='<form method="post" action="/clients">'+hidden('finance-entry')+'<label>Transaction type<select name="kind" id="fin-kind">'+Object.entries(financeLabels).map(([k,v])=>'<option value="'+k+'">'+attr(v)+'</option>').join('')+'</select></label>'+field('amount','Amount ($)','number','required min="0.01" max="999999999" step="0.01"')+field('date','Transaction date','date','required value="'+today+'"')+'<label>Wedding (optional)<select name="wedding">'+weddingOptions+'</select></label><div id="fin-tax" hidden><label>Estimated tax quarter<select name="quarter"><option value="1">Q1</option><option value="2">Q2</option><option value="3">Q3</option><option value="4">Q4</option></select></label><label><input type="checkbox" name="from_reserve" value="1" style="width:auto"> Paid from recorded tax reserve</label><p class="summary-note">Tax year is '+year+'; January payments can belong to the previous year.</p></div>'+field('note','Description / payment reference','text','maxlength="240"')+'<button>Record transaction</button></form>';
 const upload=e=>{const c=confirmations.find(x=>x.entry_id===e.id);return '<details class="more-details"><summary>'+(c?'Confirmation attached':'Attach receipt / confirmation')+'</summary>'+(c?'<p>'+attr(c.file_name)+' · <a href="/clients?financial_receipt='+attr(e.id)+'">Download</a></p>':'')+'<form class="fin-upload" method="post" action="/clients">'+hidden('finance-upload')+'<input type="hidden" name="id" value="'+attr(e.id)+'"><input type="hidden" name="data"><input type="hidden" name="filename"><label>PDF, JPG, PNG or WebP (max 2 MB)<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" required></label><button>Upload</button><p role="status"></p></form></details>';};
 const ledger=entries.map(e=>'<article class="client"><div class="client-info"><strong>'+attr(financeLabels[e.kind])+' · '+money(e.amount_cents)+'</strong><p>'+attr(e.entry_date)+(e.quarter?' · Q'+e.quarter+' · Tax year '+year:'')+' · '+attr(e.note||'')+'</p>'+upload(e)+'</div><form method="post" action="/clients" onsubmit="return confirm(&quot;Remove this entry and its attachment?&quot;)">'+hidden('finance-delete')+'<input type="hidden" name="id" value="'+attr(e.id)+'"><button class="secondary">Remove</button></form></article>').join('');
 const suggestions=financeBuckets.map((b,i)=>{const actual=sum(b[0])+(b[0]==='tax_reserve'?taxPaid-reservePaid:0);return '<div class="fin-bucket" style="--accent:'+palette[i]+'"><div class="fin-bucket-head"><strong><i></i>'+b[2]+'</strong><span>'+rate(b)+'%</span></div><div class="dates"><div><small>Recommended</small>'+money(targets[i])+'</div><div><small>Recorded allocation</small>'+money(actual)+'</div><div><small>Still to allocate</small>'+money(Math.max(0,targets[i]-actual))+'</div></div><div class="fin-progress"><span style="width:'+(targets[i]>0?Math.max(0,Math.min(100,actual/targets[i]*100)):0)+'%"></span></div></div>';}).join('');
 const qrows=[1,2,3,4].map(q=>{const rows=entries.filter(e=>e.kind==='tax_payment'&&e.quarter===q);return '<div class="client fin-quarter '+(rows.length?'has-payment':'')+'"><div><strong>Quarter '+q+'</strong><p class="summary-note">'+(rows.length?rows.map(e=>attr(e.entry_date)).join(', '):'No payment recorded')+'</p></div><strong>'+money(rows.reduce((a,e)=>a+Number(e.amount_cents),0))+'</strong></div>';}).join('');
 const weddingRows=records.filter(r=>r.paid_cents!=null).map(r=>{const cash=Number(r.paid_cents||0)+Number(r.recorded_tip_cents||0),cost=expenses.filter(e=>e.wedding_slug===r.slug).reduce((a,e)=>a+Number(e.amount_cents),0),logged=entries.filter(e=>e.kind==='revenue'&&e.wedding_slug===r.slug).reduce((a,e)=>a+Number(e.amount_cents),0);return '<div class="client"><div><strong>'+attr(r.couple_name||r.slug)+'</strong><p class="summary-note">Lifetime recorded receipts '+money(cash)+' · '+year+' ledger receipts '+money(logged)+' · '+year+' direct costs '+money(cost)+'</p></div><a href="/clients?editing=1&amp;wedding='+encodeURIComponent(r.slug)+'">Analytics</a></div>';}).join('');
 const financeStyle='<style>.fin-shell{color:#24211d}.fin-shell .panel{background:white;border:1px solid #e3dfd7;border-radius:20px;padding:clamp(22px,4vw,38px)}.fin-shell h2{font:normal 26px Georgia,serif;margin-bottom:14px}.fin-hero{padding:24px 0 20px;border-bottom:1px solid #e3dfd7;margin:20px 0}.fin-hero h1{font:normal clamp(42px,6vw,66px) Georgia,serif;letter-spacing:-.04em;color:#24211d;margin:12px 0 8px}.fin-hero p{color:#746d63;margin:0}.fin-hero small{color:#8f7459;text-transform:uppercase;letter-spacing:.15em;font-size:11px}.fin-shell .overview{gap:12px}.fin-shell .overview .fin-tile{background:#f7f5f1;border:1px solid #e3dfd7;border-radius:12px;padding:18px}.fin-shell .fin-tile strong{font:normal clamp(22px,3vw,32px) Georgia,serif;letter-spacing:-.03em;overflow-wrap:anywhere}.fin-shell .fin-tile.green{background:#f0f3ed;color:#487552}.fin-shell .fin-tile.rose{background:#f7f3ef;color:#925e4d}.fin-shell .fin-tile.amber{background:#f7f2e8;color:#93651f}.fin-shell .fin-tile.blue{background:#f0f1ef;color:#514b43}.fin-shell .fin-tile small{color:#625e56;font-size:11px;letter-spacing:.06em;text-transform:uppercase}.fin-bar{display:flex;height:8px;border-radius:12px;overflow:hidden;background:#e4e0d8;margin:22px 0}.fin-bucket{border:1px solid #e3dfd7;border-radius:12px;padding:16px;margin:12px 0;background:#fff}.fin-bucket-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.fin-bucket-head i{display:inline-block;width:8px;height:8px;background:var(--accent);border-radius:50%;margin-right:8px}.fin-bucket-head>span{font:normal 23px Georgia,serif;color:var(--accent)}.fin-bucket .dates{margin:12px 0;gap:12px}.fin-progress{height:5px;background:#e4e0d8;border-radius:6px;overflow:hidden}.fin-progress span{display:block;height:100%;background:var(--accent);border-radius:6px}.fin-quarter{background:#f7f5f1;border-radius:12px;padding:14px!important;margin:8px 0;border:0!important}.fin-quarter.has-payment{background:#edf2eb;color:#487552}.fin-shell .summary-note{line-height:1.6}.fin-shell .client{overflow-wrap:anywhere}.fin-shell select{width:100%;padding:14px;border:1px solid #bbb;border-radius:8px;background:white;font:inherit}@media(max-width:560px){.fin-shell .overview{grid-template-columns:repeat(2,minmax(0,1fr))}.fin-shell .overview .fin-tile{padding:13px}.fin-bucket .dates{flex-wrap:wrap}.fin-bucket .dates>div{min-width:110px}}</style>';
 const script='<script>const kind=document.getElementById("fin-kind");kind.addEventListener("change",()=>document.getElementById("fin-tax").hidden=kind.value!=="tax_payment");document.querySelectorAll(".fin-upload").forEach(f=>f.addEventListener("submit",async e=>{e.preventDefault();const file=f.querySelector("input[type=file]").files[0],status=f.querySelector("[role=status]"),button=f.querySelector("button");if(!file||file.size>2097152){status.textContent="Choose a file up to 2 MB.";return}button.disabled=true;try{const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});f.elements.data.value=data.split(",")[1];f.elements.filename.value=file.name;f.querySelector("input[type=file]").disabled=true;f.submit()}catch{status.textContent="Upload preparation failed.";button.disabled=false}}));</script>';
 return page('<header>'+brand+'<a class="action secondary" href="/clients">Client Dashboard</a></header>'+financeStyle+'<div class="fin-shell"><div class="fin-hero"><small>The Wedding Goats · '+year+'</small><h1>Financial Management</h1><p>Cash planning, profit allocation and tax organization</p></div><form method="get" action="/clients"><input type="hidden" name="finance" value="1"><label>Tax year<input type="number" name="year" min="2000" max="2100" required value="'+year+'"></label><button class="secondary">View year</button></form><section class="panel"><h2>Cash overview</h2>'+tiles([['Cash received',money(received)],['Direct wedding costs',money(direct)],['General expenses',money(overhead)],['Cash surplus before reserves',money(profit)],['Unpaid obligations',money(obligations)],['Unallocated planning cash',money(profit-obligations-allocated)]])+'<p class="summary-note">Based on dated transactions you record here and dated wedding expenses. Not a bank balance or tax return. Enter actual receipts once; lifetime client payments below are references, not annual income. Record only paid expenses; do not duplicate wedding costs.</p></section><section class="panel"><h2>Profit allocation</h2><p>Recommended allocations on '+money(available)+' after recorded expenses and obligations.</p>'+allocationBar+suggestions+'<details class="more-details"><summary>Adjust allocation plan</summary><form method="post" action="/clients">'+hidden('finance-plan')+financeBuckets.map(b=>field(b[1],b[2]+' (%)','number','min="0" max="100" step="1" required value="'+rate(b)+'"')).join('')+field('obligations','Outstanding business obligations ($)','number','min="0" step="0.01" required value="'+(obligations/100).toFixed(2)+'"')+'<p class="summary-note">Percentages must total 100. Tax reserve is a planning estimate, not tax liability.</p><button>Save plan</button></form></details></section><section class="panel"><h2>Federal estimated taxes</h2>'+tiles([['Suggested tax allocation',money(targets[1])],['Recorded tax reserve transfers',money(sum('tax_reserve'))],['Federal payments recorded',money(taxPaid)],['Remaining recorded reserve',money(reserve)]])+qrows+'<p class="summary-note">Payments and owner draws are not deductible business expenses. Payment records are attributed to the selected tax year; reserve totals reflect recorded transfers only, not verified bank balances.</p><a href="https://www.irs.gov/payments">IRS payments</a></section><section class="panel"><h2>Record a transaction</h2>'+form+'</section><section class="panel"><h2>Transaction history</h2>'+(ledger||'<p>No transactions recorded for this tax year.</p>')+'</section><details class="panel"><summary>Wedding payment references</summary>'+weddingRows+'</details></div>'+script);
}
async function financialPost(form,res){
 const year=financeYear(form.year);if(!year)return res.status(400).end();
 if(form.action==='finance-plan'){
 const vals=financeBuckets.map(b=>typeof form[b[1]]==='string'&&/^\d{1,3}$/.test(form[b[1]])?Number(form[b[1]]):-1);
 const obligation=financeAmount(form.obligations);
 if(vals.some(v=>v<0||v>100)||vals.reduce((a,b)=>a+b,0)!==100||obligation===null)return res.status(400).send(page('<p>Enter valid percentages totaling 100%. <a href="'+financeUrl(year)+'">Back</a></p>'));
 await editingDb('twg_financial_plan?on_conflict=tax_year','POST',{tax_year:year,obligations_cents:obligation,...Object.fromEntries(financeBuckets.map((b,i)=>[b[1],vals[i]]))},'resolution=merge-duplicates,return=minimal');
 }else if(form.action==='finance-entry'){
 const kind=form.kind,amount=financeAmount(form.amount),date=form.date;
 if(!Object.hasOwn(financeLabels,kind)||amount===null||amount<=0||typeof date!=='string'||!squareDate(date)||date>new Date(localDay()).toISOString().slice(0,10)||typeof form.note!=='string'||form.note.length>240)return res.status(400).send(page('<p>Enter a valid transaction amount and date. <a href="'+financeUrl(year)+'">Back</a></p>'));
 const tax=kind==='tax_payment',quarter=tax?Number(form.quarter):null;if(tax?![1,2,3,4].includes(quarter):Number(date.slice(0,4))!==year)return res.status(400).send(page('<p>Check transaction year and quarter. <a href="'+financeUrl(year)+'">Back</a></p>'));
 const wedding=form.wedding||null;if(wedding&&(typeof wedding!=='string'||!(await directoryRequest()).some(r=>r.slug===wedding)))return res.status(400).end();
 await editingDb('twg_financial_entries','POST',{tax_year:year,kind,amount_cents:amount,entry_date:date,note:form.note.trim(),wedding_slug:wedding,quarter,from_reserve:tax&&form.from_reserve==='1'},'return=minimal');
 }else{
 const id=form.id;if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return res.status(400).end();
 const [entry]=await editingDb('twg_financial_entries?select=id&id=eq.'+encodeURIComponent(id)+'&tax_year=eq.'+year);if(!entry)return res.status(404).end();
 if(form.action==='finance-delete')await editingDb('twg_financial_entries?id=eq.'+encodeURIComponent(id)+'&tax_year=eq.'+year,'DELETE',undefined,'return=minimal');
 else if(form.action==='finance-upload'){
 const {data,filename}=form;if(typeof filename!=='string'||!filename.trim()||filename.length>180||typeof data!=='string'||data.length>2796204||data.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(data))return res.status(400).end();
 const bytes=Buffer.from(data,'base64');if(!bytes.length||bytes.length>2097152)return res.status(413).end();
 const mime=bytes.subarray(0,5).toString()==='%PDF-'?'application/pdf':bytes.subarray(0,3).equals(Buffer.from([255,216,255]))?'image/jpeg':bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'image/png':bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP'?'image/webp':'';
 if(!mime)return res.status(415).end();
 await editingDb('twg_financial_confirmations?on_conflict=entry_id','POST',{entry_id:id,mime_type:mime,file_name:filename.trim(),content_base64:data},'resolution=merge-duplicates,return=minimal');
 }else return res.status(400).end();
 }
 return res.redirect(303,financeUrl(year));
}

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
  if(!password || !secret) return res.status(503).send(page('<header>'+brand+'</header><h1>Client Dashboard</h1><p>Portal setup is incomplete.</p>'));
  const key=createHmac('sha256',secret).update('clients:'+password).digest();
  if(req.method==='GET'||req.method==='HEAD'){
    if(req.headers.host==='theweddinggoats.vercel.app')return res.redirect(302,origin+'/clients');
    if(!authenticated(req,key))return res.status(200).send(login());
    if(req.query?.finance==='1'){const year=req.query.year===undefined?new Date(localDay()).getUTCFullYear():financeYear(req.query.year);if(!year)return res.status(400).end();try{return res.status(200).send(await financialPage(year));}catch{return res.status(503).send(page('<h1>Financial Management</h1><p>Financial records are temporarily unavailable.</p><a href="/clients">Dashboard</a>'));}}
    if(req.query?.financial_receipt!==undefined){const id=req.query.financial_receipt;if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return res.status(400).end();try{const [c]=await editingDb('twg_financial_confirmations?select=mime_type,content_base64&entry_id=eq.'+encodeURIComponent(id));if(!c)return res.status(404).end();const ext={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[c.mime_type];if(!ext)return res.status(415).end();res.setHeader('Content-Type',c.mime_type);res.setHeader('Content-Disposition','attachment; filename="confirmation-'+id+'.'+ext+'"');return res.status(200).send(Buffer.from(c.content_base64,'base64'));}catch{return res.status(503).end();}}
    if(req.query?.receipt!==undefined){
      const id=req.query.receipt;if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return res.status(400).end();
      try{const [receipt]=await editingDb('twg_expense_receipts?select=mime_type,file_name,content_base64&expense_id=eq.'+encodeURIComponent(id));if(!receipt)return res.status(404).end();const ext={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[receipt.mime_type];if(!ext)return res.status(415).end();res.setHeader('Content-Type',receipt.mime_type);res.setHeader('Content-Disposition','attachment; filename="receipt-'+id+'.'+ext+'"');return res.status(200).send(Buffer.from(receipt.content_base64,'base64'));}catch{return res.status(503).end();}
    }
    if(req.query?.editing==='1'){try{if(req.query.wedding!==undefined){const slug=req.query.wedding;if(typeof slug!=='string'||!/^[a-z0-9][a-z0-9-]{1,100}$/.test(slug))return res.status(400).end();const html=await weddingEditingPage(slug);return html?res.status(200).send(html):res.status(404).send(page('<h1>Wedding not found</h1><a href="/clients">Back to dashboard</a>'));}return res.status(200).send(await loadEditingAnalytics());}catch{return res.status(503).send(page('<h1>Editing Analytics</h1><p>Analytics storage is unavailable. <a href="/clients">Back to dashboard</a></p>'));}}
    if(req.query?.timeline){const slug=req.query.timeline;if(typeof slug!=='string'||!/^[a-z0-9][a-z0-9-]{1,100}$/.test(slug))return res.status(400).end();try{const [r]=await directoryRequest('GET',slug);if(!r?.timeline_pdf)return res.status(404).end();res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition','attachment; filename="wedding-timeline.pdf"');return res.status(200).send(Buffer.from(r.timeline_pdf,'base64'));}catch{return res.status(503).end();}}
    try{return res.status(200).send(dashboard(await directoryRequest(),req.query?.saved==='1'?'Changes saved.':'',true,[],await inquiryDb('?select=id,couple_name,email,phone,wedding_date,venue,package_name,vision,planner,referral,risk_score,status,created_at&order=created_at.desc&limit=500').catch(()=>null)));}catch{return res.status(200).send(dashboard([],'Client editing is unavailable until secure database access is configured.',false));}
  }
  if(req.method!=='POST'){res.setHeader('Allow','GET, HEAD, POST');return res.status(405).end();}
  if(req.headers.origin!==origin)return res.status(403).end();
  const params=typeof req.body==='string'?new URLSearchParams(req.body):null;
  const form=params?{...Object.fromEntries(params),extra_ids:params.getAll('extra_ids')}:req.body;
  if(['finance-plan','finance-entry','finance-delete','finance-upload'].includes(form?.action)){if(!authenticated(req,key))return res.status(403).end();try{return await financialPost(form,res);}catch{return res.status(503).send(page('<p>Financial transaction could not be saved. <a href="/clients?finance=1">Return to Financial Management</a></p>'));}}
  if(form?.action==='editing-receipt-upload'){
    if(!authenticated(req,key))return res.status(403).end();
    const {id,slug,receipt_data:data,receipt_name:name,receipt_type:type}=form;
    if(typeof slug!=='string'||!/^[a-z0-9][a-z0-9-]{1,100}$/.test(slug)||typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)||typeof name!=='string'||!name.trim()||name.length>180||typeof data!=='string'||data.length>2796204||data.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(data))return res.status(400).end();
    const bytes=Buffer.from(data,'base64');if(!bytes.length||bytes.length>2097152)return res.status(413).end();
    const detected=bytes.subarray(0,5).toString()==='%PDF-'?'application/pdf':bytes.subarray(0,3).equals(Buffer.from([255,216,255]))?'image/jpeg':bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'image/png':bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP'?'image/webp':'';
    if(!detected||(type&&type!==detected))return res.status(415).end();
    try{const [expense]=await editingDb('twg_wedding_expenses?select=id&id=eq.'+encodeURIComponent(id)+'&wedding_slug=eq.'+encodeURIComponent(slug));if(!expense)return res.status(404).end();await editingDb('twg_expense_receipts?on_conflict=expense_id','POST',{expense_id:id,mime_type:detected,file_name:name.trim(),content_base64:data,uploaded_at:new Date().toISOString()},'resolution=merge-duplicates,return=minimal');return res.redirect(303,'/clients?editing=1&wedding='+encodeURIComponent(slug));}catch{return res.status(503).send(page('<p>Receipt upload failed. <a href="/clients">Return to dashboard</a></p>'));}
  }
  if(['editing-filming','editing-expense-add','editing-expense-delete'].includes(form?.action)){
    if(!authenticated(req,key))return res.status(403).end();
    const slug=form.slug;
    if(typeof slug!=='string'||!/^[a-z0-9][a-z0-9-]{1,100}$/.test(slug))return res.status(400).end();
    try{
      if(!(await directoryRequest()).some(r=>r.slug===slug))return res.status(404).end();
      if(form.action==='editing-filming'){
        if(typeof form.hours!=='string'||!/^\d{1,3}(?:\.\d{1,2})?$/.test(form.hours))return res.status(400).end();
        const h=Number(form.hours);if(h<0||h>168||!Number.isInteger(h*4))return res.status(400).end();
        await editingDb('twg_wedding_labor_settings?on_conflict=wedding_slug','POST',{wedding_slug:slug,filming_minutes:Math.round(h*60),updated_at:new Date().toISOString()},'resolution=merge-duplicates,return=minimal');
      }else if(form.action==='editing-expense-add'){
        if(typeof form.amount!=='string'||!/^\d{1,7}(?:\.\d{1,2})?$/.test(form.amount)||!['Second shooter','Travel','Parking / tolls','Music / licensing','Equipment rental','Other'].includes(form.category)||typeof form.description!=='string'||form.description.length>240||typeof form.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(form.date)||!Number.isFinite(Date.parse(form.date))||new Date(form.date).toISOString().slice(0,10)!==form.date)return res.status(400).end();
        const amount=Math.round(Number(form.amount)*100);if(amount<1||amount>100000000)return res.status(400).end();
        await editingDb('twg_wedding_expenses','POST',{wedding_slug:slug,category:form.category,description:form.description.trim(),amount_cents:amount,expense_date:form.date},'return=minimal');
      }else{
        if(typeof form.id!=='string'||!/^[a-f0-9-]{36}$/.test(form.id))return res.status(400).end();
        await editingDb('twg_wedding_expenses?id=eq.'+encodeURIComponent(form.id)+'&wedding_slug=eq.'+encodeURIComponent(slug),'DELETE',undefined,'return=minimal');
      }
      return res.redirect(303,'/clients?editing=1&wedding='+encodeURIComponent(slug));
    }catch{return res.status(503).send(page('<p>Unable to save profitability details. <a href="/clients">Return to dashboard</a></p>'));}
  }
  if(form?.action==='editing-pair'||form?.action==='editing-revoke'){
    if(!authenticated(req,key))return res.status(403).end();
    try{
      if(form.action==='editing-pair'){
        if(typeof form.label!=='string'||!form.label.trim()||form.label.trim().length>100)return res.status(400).end();
        const token=randomBytes(32).toString('hex');
        await editingDb('twg_editing_devices','POST',{label:form.label.trim(),token_hash:createHash('sha256').update(token).digest('hex')},'return=minimal');
        return res.status(200).send(await loadEditingAnalytics(token));
      }
      if(typeof form.id!=='string'||!/^[a-f0-9-]{36}$/.test(form.id))return res.status(400).end();
      await editingDb('twg_editing_devices?id=eq.'+encodeURIComponent(form.id),'PATCH',{revoked_at:new Date().toISOString()},'return=minimal');
      return res.redirect(303,'/clients?editing=1');
    }catch{return res.status(503).send(page('<h1>Editing Analytics</h1><p>Device operation failed. <a href="/clients?editing=1">Return to analytics</a></p>'));}
  }
  if(form?.action==='production-notes'){
 if(!authenticated(req,key))return res.status(403).end();
 if(typeof form.slug!=='string'||!/^[a-z0-9][a-z0-9-]{1,100}$/.test(form.slug)||typeof form.notes!=='string'||form.notes.length>20000)return res.status(400).end();
 try{const records=await directoryRequest();if(!records.some(r=>r.slug===form.slug))return res.status(404).end();await directoryRequest('PATCH',form.slug,{production_notes:form.notes.trim(),updated_at:new Date().toISOString()});return res.redirect(303,'/clients?saved=1');}catch{return res.status(503).send(page('<p>Notes could not be saved. <a href="/clients">Return to dashboard</a></p>'));}
 }
 if(form?.action==='inquiry-status'){
 if(!authenticated(req,key))return res.status(403).end();
 if(typeof form.id!=='string'||!/^[a-f0-9-]{36}$/.test(form.id)||!inquiryStatuses.includes(form.status))return res.status(400).end();
 try{await inquiryDb('?id=eq.'+encodeURIComponent(form.id),'PATCH',{status:form.status});return res.redirect(303,'/clients?saved=1');}catch{return res.status(503).send(page('<p>Inquiry status could not be saved. <a href="/clients">Return to dashboard</a></p>'));}
 }
 if(form?.action==='link-invoice'){
 if(!authenticated(req,key))return res.status(403).end();
 if(form.confirm!=='yes'||typeof form.invoice_id!=='string'||typeof form.slug!=='string')return res.status(400).end();
 try{const records=await directoryRequest(),record=records.find(x=>x.slug===form.slug),invoices=await squareInvoices(),i=invoices.find(x=>x.id===form.invoice_id);
 const ids=[...new Set(Array.isArray(form.extra_ids)?form.extra_ids:form.extra_ids?[form.extra_ids]:[])].filter(id=>id!==form.invoice_id);const extras=ids.map(id=>invoices.find(x=>x.id===id));const chosen=[form.invoice_id,...ids];
 if(!record||!i||extras.some(x=>!x)||records.some(x=>x.slug!==record.slug&&[x.square_invoice_id,...(x.square_extra_invoice_ids||[])].some(id=>chosen.includes(id))))throw Error('Invoice cannot be linked');
 await saveInvoice(record,i,extras,parseMoney(form.tip??''));return res.status(200).send(dashboard(await directoryRequest(),'Invoice linked and imported.',true,invoices));
 }catch{return res.status(400).send(dashboard(await directoryRequest().catch(()=>[]),'Invoice could not be linked. Verify the selected invoice and try again.',true));}
 }
 if(form?.action==='sync-square'){
    if(!authenticated(req,key))return res.status(403).end();
    try{const result=await syncSquare();return res.status(200).send(dashboard(await directoryRequest(),result.message,true,result.invoices));}catch{return res.status(503).send(dashboard(await directoryRequest().catch(()=>[]),'Square sync could not finish. No unverified payment details were imported. Please retry.',true));}
  }
  if(form?.action==='edit'){
    if(!authenticated(req,key))return res.status(403).end();
    const {slug,email,phone,date,status}=form;const contact_email=form.contact_email??'';
    if(typeof contact_email!=='string'||contact_email.length>254||(contact_email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact_email)))return res.status(400).send(page('<p>Invalid contact email. <a href="/clients">Return to dashboard</a></p>'));
    if(typeof slug!=='string'||!/^[a-z0-9][a-z0-9-]{1,100}$/.test(slug)||typeof email!=='string'||email.length>254||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||typeof phone!=='string'||phone.length>32||(phone&&!/^\+?[\d ().-]{10,32}$/.test(phone))||typeof date!=='string'||(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))||!['Upcoming','In Progress','Delivered'].includes(status))return res.status(400).send(page('<p>Invalid client details. <a href="/clients">Return to dashboard</a></p>'));
    let booking;try{booking=bookingData(form)}catch{return res.status(400).send(page('<p>Invalid booking details. <a href="/clients">Return to dashboard</a></p>'));}
    let premiereUpdate={};
    if(form.premiere_host_url!==undefined){
      const value=form.premiere_host_url;
      if(typeof value!=='string'||value.length>500)return res.status(400).send(page('<p>Invalid Private Premiere host link. <a href="/clients">Return to dashboard</a></p>'));
      if(!value.trim())premiereUpdate={premiere_host_url:null};
      else{
        try{const link=await verifyPremierePath(value,slug);if(!link)return res.status(400).send(page('<p>Use the existing Private Premiere host link for this couple. <a href="/clients">Return to dashboard</a></p>'));premiereUpdate={premiere_host_url:link};}
        catch{return res.status(503).send(page('<p>Premiere verification unavailable. <a href="/clients">Return to dashboard</a></p>'));}
      }
    }
    try{await directoryRequest('PATCH',slug,{...booking,...premiereUpdate,email:email.trim(),contact_email:contact_email.trim()||null,phone:phone.trim(),wedding_date:date||null,status,updated_at:new Date().toISOString()});return res.redirect(303,'/clients?saved=1');}catch{return res.status(503).send(page('<p>Changes were not saved. Database unavailable. <a href="/clients">Return to dashboard</a></p>'));}
  }
  if(form?.action==='logout'){res.setHeader('Set-Cookie',cookie('',0));return res.redirect(303,'/clients');}
  if(typeof form?.password!=='string'||form.password.length>256||!equal(form.password,password)){
    await new Promise(resolve=>setTimeout(resolve,1000));
    return res.status(401).send(login('Incorrect password. Please try again.'));
  }
  const payload=(Math.floor(Date.now()/1000)+ttl)+'.'+randomBytes(16).toString('hex');
  res.setHeader('Set-Cookie',cookie(payload+'.'+sign(payload,key),ttl));
  return res.redirect(303,'/clients');
}
