import type { PointerEvent } from 'react';
export function DockScene({tier,reactor,armor,label}:{tier:number;reactor:number;armor:number;label:string}){
 function tilt(e:PointerEvent<HTMLDivElement>){if(e.pointerType!=='mouse')return;const el=e.currentTarget,r=el.getBoundingClientRect();el.style.setProperty('--fr-y',`${((e.clientX-r.left)/r.width-.5)*28}deg`);el.style.setProperty('--fr-x',`${((e.clientY-r.top)/r.height-.5)*-14}deg`)}
 function reset(e:PointerEvent<HTMLDivElement>){e.currentTarget.style.removeProperty('--fr-y');e.currentTarget.style.removeProperty('--fr-x')}
 return <div className="fr-dock" data-tier={tier} data-reactor={reactor>=4?2:reactor>0?1:0} data-armor={armor>0} onPointerMove={tilt} onPointerLeave={reset} aria-label="Vista tridimensional da nave na Doca Aurora">
  <div className="fr-dock-well" aria-hidden="true"><i/><i/><i/></div>
  <div className="fr-stage" aria-hidden="true"><div className="fr-pad"/><div className="fr-fighter">
    <i className="fr-fin left"/><i className="fr-fin right"/><i className="fr-nacelle left"/><i className="fr-nacelle right"/><i className="fr-keel"/><i className="fr-hull"/><i className="fr-cockpit"/><i className="fr-stripe"/><i className="fr-plate port"/><i className="fr-plate starboard"/>
   </div></div>
  <div className="fr-dock-label"><small>HANGAR // ACESSO PRIVADO</small><b>{label}</b><span>◆ SISTEMAS NOMINAIS</span></div>
 </div>;
}
