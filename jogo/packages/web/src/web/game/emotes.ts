import { EMOTES, usable } from '../../shared/cosmetics';
export const EMOTE_LIST=EMOTES;
export const emoteOf=(id:string)=>EMOTES.find(e=>e.id===id)??EMOTES[0];
export const emoteArt=(id:string)=>`/emotes/${id}.png`;
const fallback=['hi','gg','thumbs','fire','e_signal_1','e_salvage_1'];
const key=(account?:string)=>`mecha.emote-wheel.${account??'local'}`;
export function readWheel(account?:string) {
  try{const s:unknown=JSON.parse(localStorage.getItem(key(account))??'null');
    if(Array.isArray(s))return [...new Set(s.filter((v):v is string=>typeof v==='string'&&EMOTES.some(e=>e.id===v)))].slice(0,8);
  } catch { /* fallback */ }
  return fallback;
}
export function toggleWheel(id:string,account?:string) {
  const wheel=readWheel(account);const next=wheel.includes(id)?wheel.filter(v=>v!==id):[id,...wheel].slice(0,8);
  try{localStorage.setItem(key(account),JSON.stringify(next));}catch{ /* local storage unavailable */ }
  return next;
}
export const availableEmotes=(themes:readonly string[]=[])=>EMOTES.filter(e=>usable(e,themes));
