import { ORPCError } from '@orpc/server';
import { themesOf, usable, type Cosmetic } from '../../shared/cosmetics';
import { isGuest, pixInventory, pixMode, pixOffers } from './mercadopago';

export async function inventory(user:{id:string;email:string}) {
  const {offers,activeOffer}=await pixInventory(user);
  return {offers, themes:themesOf(offers), mode:pixMode(), guest:isGuest(user.email), activeOffer};
}
export async function assertOwnership(userId:string,items:Cosmetic[]) {
  const paid=items.filter(item=>!usable(item));
  if(!paid.length)return;
  const offers=await pixOffers(userId);
  const unlocked=themesOf(offers);
  if(!paid.every(item=>usable(item,unlocked))) throw new ORPCError('FORBIDDEN',{message:'Este cosmético não está na sua coleção.'});
}
