import { createHmac, timingSafeEqual } from 'node:crypto';
import { and, eq, lte, or, sql } from 'drizzle-orm';
import { ORPCError } from '@orpc/server';
import { db } from '../database';
import { cosmeticPixOrders as orders } from '../database/schema';
import { offerOf } from '../../shared/cosmetics';

type Buyer={id:string;email:string};
type Mode='sandbox'|'live';
type Config={mode:Mode; token:string; pin?:string; secret?:string};
type Order=typeof orders.$inferSelect;
type Payment={id?:number|string;payment_method_id?:string;collector_id?:number|string;live_mode?:boolean;currency_id?:string;external_reference?:string;transaction_amount?:number;transaction_amount_refunded?:number;status?:string;status_detail?:string;date_of_expiration?:string;date_last_updated?:string;point_of_interaction?:{transaction_data?:{qr_code?:string;qr_code_base64?:string}}};
const bad=(message:string)=>new ORPCError('BAD_REQUEST',{message});
const outage=()=>new ORPCError('SERVICE_UNAVAILABLE',{message:'O Pix do Mercado Pago está indisponível no momento. Consulte o pedido antes de tentar pagar novamente.'});
const numberId=(id:unknown)=>/^\d{1,18}$/.test(String(id))?String(id):null;
const configured=():Config|null=>{
  const { MP_PIX_MODE:mode, MP_TEST_ACCESS_TOKEN:test, MP_ACCESS_TOKEN:live, MP_SELLER_ID:pin, MP_WEBHOOK_SECRET:secret }=process.env;
  if(mode==='sandbox'&&test?.startsWith('TEST-'))return {mode,token:test,secret};
  if(mode==='live'&&live?.startsWith('APP_USR-')&&pin&&numberId(pin)&&secret)return {mode,token:live,pin,secret};
  return null;
};
export const pixMode=()=>configured()?.mode??null;
export const isGuest=(email:string)=>!email.includes('@')||/@(?:[^@.]+\.)*[^@.]+\.(?:local|localhost|invalid|test|example)$/i.test(email)||/@(?:mecha\.local|localhost)$/i.test(email);
const getConfig=()=>{const c=configured();if(!c)throw outage();return c;};
async function mp<T>(c:Config,path:string,init?:RequestInit):Promise<T>{
  const r=await fetch(`https://api.mercadopago.com${path}`,{...init,signal:AbortSignal.timeout(8500),headers:{authorization:`Bearer ${c.token}`,'content-type':'application/json',...init?.headers}}).catch(()=>null);
  if(!r?.ok)throw outage();
  return r.json().catch(()=>{throw outage();}) as Promise<T>;
}
let sellerMemo:{token:string;pin?:string;until:number;data:Promise<string>}|undefined;
function seller(c:Config){
  if(sellerMemo?.token===c.token&&sellerMemo.pin===c.pin&&sellerMemo.until>Date.now())return sellerMemo.data;
  const data=mp<{id:number;site_id:string;tags?:string[]}>(c,'/users/me').then(a=>{
    const id=numberId(a.id);
    if(!id||a.site_id!=='MLB'||(c.mode==='live'&&(id!==c.pin||a.tags?.includes('test_user'))))throw outage();
    return id;
  }).catch(e=>{if(sellerMemo?.data===data)sellerMemo=undefined;throw e;});
  sellerMemo={token:c.token,pin:c.pin,until:Date.now()+180_000,data};
  return data;
}
const scopeOf=(c:Config,merchant:string)=>`${c.mode}:${merchant}`;
const byId=async(id:string)=>(await db.select().from(orders).where(eq(orders.id,id)))[0];
function display(o:Order,mode:Mode){
  const usable=o.status==='pending'&&o.expiresAt>Date.now();
  return {id:o.id,offerId:o.offerId,cents:o.cents,mode,status:o.status,expiresAt:o.expiresAt,qrCode:usable?o.qrCode:null,qrImage:usable?o.qrImage:null};
}
function paymentState(p:Payment):Order['status']{
  if(['refunded','charged_back','in_mediation'].includes(p.status??'')||(p.transaction_amount_refunded??0)>0)return 'reversed';
  if(p.status==='approved'&&p.status_detail==='accredited')return 'approved';
  if(['cancelled','rejected'].includes(p.status??''))return 'closed';
  return 'pending';
}
async function apply(c:Config,merchant:string,row:Order,p:Payment){
  const remote=numberId(p.id), stamp=Date.parse(p.date_last_updated??'');
  const key=`${row.scope}:${remote}`;
  if(!remote||!Number.isFinite(stamp)||(row.providerKey&&row.providerKey!==key)||row.scope!==scopeOf(c,merchant)||p.external_reference!==row.id||numberId(p.collector_id)!==merchant||p.live_mode!==(c.mode==='live')||p.currency_id!=='BRL'||p.payment_method_id!=='pix'||typeof p.transaction_amount!=='number'||Math.abs(p.transaction_amount*100-row.cents)>1e-6)throw outage();
  const status=paymentState(p), pending=status==='pending';
  const tx=p.point_of_interaction?.transaction_data, expiry=Date.parse(p.date_of_expiration??'');
  const qrCode=pending&&tx?.qr_code&&/^000201[\x20-\x7E]{20,1700}$/.test(tx.qr_code)?tx.qr_code:null;
  const qrImage=pending&&tx?.qr_code_base64&&/^(iVBORw0KGgo|\/9j\/)[A-Za-z0-9+/=]{50,180000}$/.test(tx.qr_code_base64)?tx.qr_code_base64:null;
  await db.update(orders).set({status,providerKey:key,openKey:pending?`${row.scope}:${row.userId}`:null,
    ...(pending?{qrCode:qrCode??row.qrCode,qrImage:qrImage??row.qrImage}:{qrCode:null,qrImage:null}),
    ...(Number.isFinite(expiry)?{expiresAt:expiry}:{}),providerUpdated:stamp,checkedAt:Date.now(),
  }).where(and(eq(orders.id,row.id),or(sql`${orders.providerUpdated} < ${stamp}`,and(eq(orders.providerUpdated,stamp),or(eq(orders.status,'starting'),eq(orders.status,'pending')))),
    // Never reopen a closed checkout if a stale pending response arrives late.
    pending?or(eq(orders.status,'starting'),eq(orders.status,'pending')):undefined));
  return (await byId(row.id))??row;
}
async function refresh(c:Config,merchant:string,row:Order){
  const id=row.providerKey?.split(':')[2];
  if(!id||row.checkedAt>Date.now()-6500)return row;
  const now=Date.now();
  const [reserved]=await db.update(orders).set({checkedAt:now}).where(and(eq(orders.id,row.id),lte(orders.checkedAt,now-6500))).returning({id:orders.id});
  if(!reserved)return (await byId(row.id))??row;
  const path=`/v1/payments/${id}`;
  const payment=await mp<Payment>(c,path);
  const updated=await apply(c,merchant,row,payment);
  // The provider, not the local clock, gets the last word on payment.
  if(updated.status==='pending'&&Date.now()>updated.expiresAt+60_000&&payment.status==='pending'){
    try { return await apply(c,merchant,updated,await mp<Payment>(c,path,{method:'PUT',body:JSON.stringify({status:'cancelled'})})); }
    catch { return updated; }
  }
  return updated;
}
async function start(c:Config,merchant:string,row:Order,user:Buyer){
  // Reuse the original merchant reference and idempotency key on network retries.
  if(row.expiresAt<=Date.now()+30*60_000)throw outage();
  const sku=offerOf(row.offerId);if(!sku||row.cents!==sku.cents)throw outage();
  const p=await mp<Payment>(c,'/v1/payments',{method:'POST',headers:{'X-Idempotency-Key':row.id},body:JSON.stringify({
    transaction_amount:row.cents/100,description:`MECHA CHAMPIONS — ${sku.label}`,payment_method_id:'pix',
    payer:{email:c.mode==='sandbox'?'test_payer@example.com':user.email},external_reference:row.id,date_of_expiration:new Date(row.expiresAt).toISOString(),
  })});
  return apply(c,merchant,row,p);
}
const opened=async(openKey:string)=>(await db.select().from(orders).where(eq(orders.openKey,openKey)))[0];
const owned=async(scope:string,user:string)=>(await db.select({offer:orders.offerId}).from(orders).where(and(eq(orders.scope,scope),eq(orders.userId,user),eq(orders.status,'approved')))).map(r=>r.offer);
export async function pixOffers(userId:string){
  const c=configured();
  return c?owned(scopeOf(c,await seller(c)),userId):[];
}
export async function pixInventory(user:Buyer){
  const c=configured();if(!c||isGuest(user.email))return {offers:[],activeOffer:null};
  const merchant=await seller(c), scope=scopeOf(c,merchant);
  let purchase=await opened(`${scope}:${user.id}`);
  // On return to the store, reconcile an open order even if the QR dialog was closed.
  // A provider outage leaves the previous order in place, never grants an item.
  if(purchase?.status==='pending')purchase=await refresh(c,merchant,purchase).catch(()=>purchase);
  return {offers:await owned(scope,user.id),activeOffer:purchase?.openKey?purchase.offerId:null};
}
export async function pixCheckout(user:Buyer,offerId:string){
  if(isGuest(user.email))throw new ORPCError('FORBIDDEN',{message:'Entre em uma conta permanente para comprar.'});
  const offer=offerOf(offerId);if(!offer)throw bad('Oferta inválida.');
  const c=getConfig(), merchant=await seller(c), scope=scopeOf(c,merchant), openKey=`${scope}:${user.id}`;
  const old=await opened(openKey);
  if(old?.status==='pending')await refresh(c,merchant,old);
  const row=await db.transaction(async tx=>{
    const [open]=await tx.select().from(orders).where(eq(orders.openKey,openKey));
    if(open){if(open.offerId!==offerId)throw new ORPCError('CONFLICT',{message:'Você já tem um Pix em aberto. Conclua o pedido existente ou aguarde o encerramento.'});return open;}
    const previous=await tx.select({offer:orders.offerId}).from(orders).where(and(eq(orders.scope,scope),eq(orders.userId,user.id),eq(orders.status,'approved')));
    if(previous.some(p=>offerOf(p.offer)?.themes.some(t=>offer.themes.includes(t))))throw bad('Sua coleção já inclui itens desta oferta.');
    const now=Date.now();
    const [fresh]=await tx.insert(orders).values({id:crypto.randomUUID(),userId:user.id,scope,openKey,offerId,cents:offer.cents,status:'starting',createdAt:now,expiresAt:now+35*60_000}).returning();
    return fresh;
  },{behavior:'immediate'});
  return display(row.status==='starting'?await start(c,merchant,row,user):row,c.mode);
}
export async function pixStatus(user:Buyer,id:string){
  const c=getConfig(), merchant=await seller(c), row=await byId(id);
  if(!row||row.userId!==user.id||row.scope!==scopeOf(c,merchant))throw new ORPCError('NOT_FOUND');
  return display(await refresh(c,merchant,row),c.mode);
}
export async function pixWebhook(req:Request){
  const c=configured(), secret=c?.secret;
  if(!c||!secret)return new Response(null,{status:404});
  const id=numberId(new URL(req.url).searchParams.get('data.id'));
  const rid=req.headers.get('x-request-id'), signature=req.headers.get('x-signature');
  const fields=new Map(signature?.split(',').map(v=>{const [k,val]=v.trim().split('=',2);return [k,val] as const;}));
  const ts=fields.get('ts')??'', received=fields.get('v1')??'';
  if(!id||!rid||!/^[\w.-]{1,190}$/.test(rid)||!/^\d{10}(?:\d{3})?$/.test(ts)||!/^\p{ASCII_Hex_Digit}{64}$/u.test(received))return new Response(null,{status:401});
  const time=Number(ts)*(ts.length===10?1000:1);
  const hash=createHmac('sha256',secret).update(`id:${id};request-id:${rid};ts:${ts};`).digest();
  if(Math.abs(Date.now()-time)>8*60_000||!timingSafeEqual(hash,Buffer.from(received,'hex')))return new Response(null,{status:401});
  try{
    const event=await req.json().catch(()=>null) as {type?:string;data?:{id?:number|string}}|null;
    if(event?.type!=='payment'||numberId(event.data?.id)!==id)return new Response(null,{status:200});
    const merchant=await seller(c), p=await mp<Payment>(c,`/v1/payments/${id}`);
    if(p.external_reference&&/^[\da-f-]{36}$/.test(p.external_reference)){
      const row=await byId(p.external_reference);
      if(row?.scope===scopeOf(c,merchant))await apply(c,merchant,row,p);
    }
    return new Response(null,{status:200});
  }catch{return new Response(null,{status:503});}
}
