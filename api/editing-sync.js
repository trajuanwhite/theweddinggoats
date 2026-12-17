import {createHash} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('hex');
export async function editingDb(path,method='GET',data,prefer='return=representation'){
 const key=process.env.CLIENT_PORTAL_DB_KEY;if(!key)throw Error('Database unavailable');
 const headers={apikey:key,'Content-Type':'application/json',Prefer:prefer};if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key;
 const response=await fetch('https://jjzjqjvdnaeuftptvmyw.supabase.co/rest/v1/'+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw Error('Database unavailable');const raw=await response.text();return raw?JSON.parse(raw):null;
}
const validTime=v=>Number.isSafeInteger(v)&&v>=0&&v<=315360000;
export function validSnapshot(p){return !!p&&typeof p.project_id==='string'&&p.project_id.length>=1&&p.project_id.length<=200&&typeof p.wedding_slug==='string'&&/^[a-z0-9][a-z0-9-]{1,100}$/.test(p.wedding_slug)&&['active_seconds','open_seconds','render_seconds'].every(k=>validTime(p[k]));}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'&&req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).end();}
 const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1];if(!token)return res.status(401).json({error:'Pairing required'});
 try{
 const [device]=await editingDb('twg_editing_devices?select=id&revoked_at=is.null&token_hash=eq.'+hash(token));if(!device)return res.status(401).json({error:'Pairing required'});
 if(req.method==='GET'){const rows=await editingDb('twg_client_directory?select=slug,couple_name,status&order=couple_name');return res.status(200).json({weddings:rows});}
 let body;try{body=typeof req.body==='string'?JSON.parse(req.body):req.body;}catch{return res.status(400).json({error:'Invalid JSON'});}
 if(!validSnapshot(body))return res.status(400).json({error:'Invalid snapshot'});
 const {project_id,wedding_slug,active_seconds,open_seconds,render_seconds}=body;
 const [wedding]=await editingDb('twg_client_directory?select=slug&slug=eq.'+encodeURIComponent(wedding_slug));if(!wedding)return res.status(404).json({error:'Wedding not found'});
 await editingDb('twg_editing_totals?on_conflict=device_id,project_id','POST',{device_id:device.id,project_id,wedding_slug,active_seconds,open_seconds,render_seconds,updated_at:new Date().toISOString()},'resolution=merge-duplicates,return=minimal');
 return res.status(200).json({ok:true});
 }catch{return res.status(503).json({error:'Sync unavailable; retain local records and retry'});}
}
