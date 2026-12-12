import {createHash} from 'node:crypto';
const base='https://jjzjqjvdnaeuftptvmyw.supabase.co/rest/v1/twg_client_directory';
export async function bookingDb(query='',method='GET',data){
 const key=process.env.CLIENT_PORTAL_DB_KEY;if(!key)throw Error('Booking database unavailable');
 const headers={apikey:key,'Content-Type':'application/json',Prefer:method==='POST'?'resolution=ignore-duplicates,return=representation':'return=representation'};
 if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key;
 const r=await fetch(base+query,{method,headers,body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw Error('Booking database request failed');return await r.json();
}
export async function registerBooking({paymentId,name,partnerName,email,phone,weddingDate,venue,selected,amountDue,receipt}){
 if(process.env.SQUARE_ENVIRONMENT?.toLowerCase()!=='production')return null;
 if(!paymentId||!name||!email||!selected||!/^\d{4}-\d{2}-\d{2}$/.test(weddingDate)||!Number.isFinite(Date.parse(weddingDate))||new Date(weddingDate).toISOString().slice(0,10)!==weddingDate)throw Error('Invalid booking metadata');
 const existing=await bookingDb('?square_booking_payment_id=eq.'+encodeURIComponent(paymentId)+'&select=booking_id,page_token');
 if(existing.length)return existing[0];
 const slug='booking-'+createHash('sha256').update(paymentId).digest('hex').slice(0,32);
 const {randomUUID}=await import('node:crypto');
 const couple=[name,partnerName].filter(Boolean).join(' & ').slice(0,241);
 const rows=await bookingDb('?on_conflict=slug','POST',{slug,couple_name:couple,page_token:randomUUID(),email:email.slice(0,254),phone:String(phone||'').slice(0,32),wedding_date:weddingDate,venue,package_name:selected.name,contract_cents:selected.total+Math.round(selected.total*.0825),paid_cents:amountDue,payment_due_date:new Date(Date.parse(weddingDate+'T00:00:00Z')-14*86400000).toISOString().slice(0,10),status: weddingDate>new Date().toISOString().slice(0,10)?'Upcoming':'In Progress',square_booking_payment_id:paymentId,square_receipt_url:receipt||null,square_synced_at:new Date().toISOString()});
 if(rows.length)return rows[0];
 return (await bookingDb('?square_booking_payment_id=eq.'+encodeURIComponent(paymentId)+'&select=booking_id,page_token'))[0]||null;
}
