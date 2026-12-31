import { Autumn } from 'autumn-js';
import { OFFERS } from '../src/shared/cosmetics';
if (!process.env.AUTUMN_SECRET_KEY?.startsWith('am_sk_test')) throw new Error('Only sandbox keys are allowed.');
const autumn = new Autumn({timeoutMs:6000,retryConfig:{strategy:'none'}});
const existing = new Set((await autumn.plans.list()).list.map(p=>p.id));
for(const offer of OFFERS) {
 if (existing.has(offer.id)) {console.log(`${offer.id}: existente, sem alterações`);continue;}
 try {
  const p=await autumn.plans.create({planId:offer.id,name:offer.label,description:offer.desc,addOn:true,autoEnable:false, price:{amount:offer.cents/100,interval:'one_off'},createInStripe:false});
  console.log(`${p.id}: ${p.env} / ${p.price?.amount} ${p.price?.interval}`);
 } catch(e) {const info=e as {statusCode?:number;message?:string};console.log(`${offer.id}: ${info.statusCode??'erro'} ${info.message?.split('\n')[0]??''}`);process.exitCode=1;break;}
}
