import { useState, type CSSProperties } from 'react';
import { itemOf, splitAvatar, type Cosmetic } from '../../shared/cosmetics';
import { emoteArt, emoteOf } from '@/game/emotes';
import { faceUrl } from '@/game/robots';
import './cosmetic-art.css';

export function CosmeticArt({item,size=64,animate=false}:{item:Cosmetic;size?:number;animate?:boolean}) {
  const [broken,setBroken]=useState('');
  const style={'--cos-tone':item.color,'--cos-size':`${size}px`} as CSSProperties;
  return <span className="cos-art" data-kind={item.kind} data-motion={animate?item.motion:undefined} style={style} aria-hidden="true">
    {item.kind==='emote'&&(broken!==item.id?<img width={size} height={size} src={emoteArt(item.id)} onError={()=>setBroken(item.id)} loading={animate?'eager':'lazy'} decoding="async" alt="" draggable="false"/>:<span>{item.glyph}</span>)}
    {item.kind==='portrait'&&<img src={`/portraits/${item.robot}_face.png`} width={size} height={size} loading="lazy" alt="" draggable="false"/>}
    {item.kind==='frame'&&<b>✦</b>}
  </span>;
}
export function EmoteIcon({id,size=40,animate=false}:{id:string;size?:number;animate?:boolean}) {
  return <CosmeticArt item={emoteOf(id)} size={size} animate={animate}/>;
}
export function PilotAvatar({value,name,size=64}:{value:string;name:string;size?:number}) {
  const {portrait,frame}=splitAvatar(value);const picture=itemOf(portrait), rim=itemOf(frame);
  const style={'--cos-tone':rim?.color??picture?.color??'#63efff','--cos-size':`${size}px`} as CSSProperties;
  return <span className="cos-pilot" data-frame={!!rim} data-motion={rim?.motion} style={style} role="img" aria-label={`Avatar de ${name}`}>
    {picture?.kind==='portrait'?<CosmeticArt item={picture} size={size}/>:portrait?<img alt="" src={faceUrl(portrait)}/>:<strong>{name.slice(0,2).toUpperCase()}</strong>}
  </span>;
}
