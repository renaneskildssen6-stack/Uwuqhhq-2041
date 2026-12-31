import { useEffect, useRef, useSyncExternalStore } from 'react';
export const SCENES = ['title','home','city','tutorial','shop','roster','tournaments','modes','ranked','engineer','pets','cards','drones','mine','profile','mastery','skins','observatory','academy','contracts','power','museum','portal','pantheon','nexus','guild','online','story','command','vespera','surface','freight','samples','projects','decor','orbit','shipyard','expedition','transit','battle','duel','tutorial-result','showroom','network','lab','archive','hangar','exchange'] as const;
export type Scene = typeof SCENES[number];
export type Effect = 'select'|'emote'|'equip'|'impact'|'confirm';
const KEY='mecha.audio.v1';
const initial={music:.42,effects:.48,muted:false};
const bounded=(n:number)=>Math.min(1,Math.max(0,n));
function load(){try{const v=JSON.parse(localStorage.getItem(KEY)??'null');if(v)return {music:Number.isFinite(v.music)?bounded(v.music):initial.music,effects:Number.isFinite(v.effects)?bounded(v.effects):initial.effects,muted:v.muted===true};}catch{/* storage unavailable */}return initial;}
let prefs=load();
const subscribers=new Set<()=>void>();
const subscribe=(fn:()=>void)=>{subscribers.add(fn);return()=>{subscribers.delete(fn);};};
export const useAudioPrefs=()=>useSyncExternalStore(subscribe,()=>prefs,()=>initial);
export function audioPrefs(patch:Partial<typeof initial>){prefs={...prefs,...patch};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch{/* storage unavailable */} if(prefs.muted||!prefs.effects)for(const sound of effects.values())sound.pause();for(const fn of subscribers)fn();reconcile();}

type Track={name:Scene;media:HTMLAudioElement;gain:number;target:number};
const scenes=new Map<object,{scene:Scene|null;priority:number}>();
const tracks:Track[]=[];
const effects=new Map<Effect,HTMLAudioElement>();
let unlocked=false, raf=0, last=0, queued=false, active=0, clickAt=0;
const setVolume=(track:Track)=>{track.media.volume=prefs.music*track.gain*.83;};
function discard(t:Track){t.media.pause();t.media.removeAttribute('src');t.media.load();tracks.splice(tracks.indexOf(t),1);}
function animate(time:number){const dt=last?Math.min(.1,(time-last)/1000):.016;last=time;
  for(const t of [...tracks]){t.gain+=Math.sign(t.target-t.gain)*Math.min(Math.abs(t.target-t.gain),dt*3.5);setVolume(t);if(!t.target&&t.gain<.001)discard(t);}
  if(tracks.some(t=>t.gain!==t.target))raf=requestAnimationFrame(animate);else{raf=0;last=0;}
}
function reconcile(){
  const scene=[...scenes.values()].sort((a,b)=>b.priority-a.priority)[0]?.scene??null;
  if(!unlocked||prefs.muted||document.hidden||!active||!scene||prefs.music<=0){for(const t of [...tracks])discard(t);if(raf)cancelAnimationFrame(raf);raf=0;last=0;return;}
  for(const t of tracks){t.target=t.name===scene?1:0;setVolume(t);}
  if(!tracks.some(t=>t.name===scene)){
    const media=new Audio(`/audio/${scene}.ogg`);media.loop=true;media.preload='auto';media.volume=0;
    const track={name:scene,media,gain:0,target:1};tracks.push(track);
    media.play().catch(()=>{if(tracks.includes(track))discard(track);});
  }
  if(!raf)raf=requestAnimationFrame(animate);
}
function refresh(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;reconcile();});}
export function useAudioScene(scene:Scene|null,priority=0,enabled=true){
  const id=useRef({});
  useEffect(()=>{const token=id.current;if(enabled)scenes.set(token,{scene,priority});refresh();return()=>{scenes.delete(token);refresh();};},[scene,priority,enabled]);
}
export function playEffect(effect:Effect){
  if(!active||!unlocked||prefs.muted||document.hidden||prefs.effects<=0)return;
  let clip=effects.get(effect);
  if(!clip){clip=new Audio(effect==='select'?'/audio/select.mp3':`/audio/fx-${effect}.ogg`);effects.set(effect,clip);}
  clip.volume=prefs.effects*(effect==='select'?.35:.67);clip.currentTime=0;clip.play().catch(()=>{});
}
export function wakeAudio(){if(!unlocked){unlocked=true;reconcile();}else if(!tracks.length)reconcile();}
export function useAudioEngine(){useEffect(()=>{
  active++;refresh();
  const key=(e:KeyboardEvent)=>{if(!e.repeat&&e.isTrusted)wakeAudio();};
  const click=(e:MouseEvent)=>{if(!e.isTrusted)return;wakeAudio();
    if((e.target as Element)?.closest?.('button:not([disabled]),a[href]')&&performance.now()-clickAt>95){clickAt=performance.now();if(!((e.target as Element).closest('[data-audio-quiet]')))playEffect('select');}};
  const visibility=()=>{if(document.hidden)for(const f of effects.values())f.pause();reconcile();};
  window.addEventListener('click',click,true);window.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);
  return()=>{active--;window.removeEventListener('click',click,true);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);refresh();};
},[]);}
