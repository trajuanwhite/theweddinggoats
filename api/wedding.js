import {bookingDb} from './_booking-directory.js';
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Type','text/html; charset=utf-8');
 if(req.method!=='GET'&&req.method!=='HEAD')return res.status(405).end();
 const token=req.query?.token;if(typeof token!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token))return res.status(404).end();
 try{
 const [r]=await bookingDb('?page_token=eq.'+encodeURIComponent(token)+'&select=couple_name,wedding_date,status');
 if(!r)return res.status(404).end();
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const future=r.wedding_date&&r.wedding_date>today;
 const status=r.status==='Delivered'?'Film delivery':future?'Officially booked':'Film production';
 const date=r.wedding_date?new Intl.DateTimeFormat('en-US',{timeZone:'UTC',dateStyle:'long'}).format(new Date(r.wedding_date+'T00:00:00Z')):'';
 return res.status(200).send('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(r.couple_name)+' | The Wedding Goats</title><style>body{margin:0;background:#f7f3eb;color:#24211d;font:16px/1.6 system-ui,sans-serif}main{max-width:900px;margin:auto;padding:24px;text-align:center}header{font-size:12px;letter-spacing:.22em;text-transform:uppercase;border-bottom:1px solid #d8d1c6;padding:12px}h1{font:normal clamp(44px,8vw,85px) Georgia,serif;margin:40px 0 10px}h2{font:normal 32px Georgia,serif}.kicker{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#746d63}.cover{background:#eee7dc;border-radius:20px;padding:40px 20px;margin:25px 0;min-height:180px;display:grid;place-content:center}.steps{display:flex;flex-wrap:wrap;justify-content:center;gap:18px;color:#746d63;font-size:14px}</style></head><body><main><header>The Wedding Goats</header><h1>'+esc(r.couple_name)+'</h1><p>'+esc(date)+'</p><p class="kicker">Your wedding journey</p><section class="cover"><p class="kicker">'+esc(status)+'</p><h2>'+ (future?'Your story begins here.':'Your wedding film')+'</h2><p>'+ (future?'We look forward to capturing your wedding day.':r.status==='Delivered'?'Contact The Wedding Goats for your film delivery link.':'Your film will be available here when it is ready.')+'</p></section><div class="steps"><span>✓ Booked</span><span>Wedding day</span><span>Film production</span><span>Delivery</span></div></main></body></html>');
 }catch{return res.status(503).send('Wedding page temporarily unavailable.');}
}
