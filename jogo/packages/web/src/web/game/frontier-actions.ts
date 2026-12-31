import { getState, setState } from './save';
import { bayMax, blank, conditions, contractFor, dayAt, fuelMax, gearCost, GOODS_IDS, hullMax, neighbors, quote, rankOf, RESEARCH, terrain, tradeTotal, weather, weekAt, worldOf, WORLDS, type Frontier, type Gear, type Good, type WorldID } from './frontier';

const apply=(f:Frontier)=>setState(g=>({...g,frontier:f}));
const seasonOf=(f:Frontier,week=weekAt())=>f.season.week===week?f.season:{week,points:0,claims:[]};
export function depart(id:WorldID) {
 const {frontier:f,aurora:a}=getState(),w=worldOf(id);
 if(!w||f.voyage||a.mission||f.gear.reactor<w.gear||rankOf(f.xp)<w.rank)return false;
 apply({...f,issues:f.issues+1,voyage:{world:id,day:dayAt(),serial:f.issues+1,cell:0,fuel:fuelMax(f),hull:hullMax(f),seen:[0],mined:[],cargo:blank(),xp:0,data:0}});
 return true;
}
export function jumpTo(to:number) {
 const f=getState().frontier,v=f.voyage;if(!v||!Number.isInteger(to)||to<0||to>=20||!neighbors(v.cell,to))return false;
 const {cost,harm}=conditions(f,v,to);if(v.fuel<cost||v.hull<=harm)return false;
 const first=!v.seen.includes(to);
 apply({...f,voyage:{...v,cell:to,fuel:v.fuel-cost,hull:v.hull-harm,seen:first?[...v.seen,to]:v.seen,xp:v.xp+(first?4+worldOf(v.world)!.gear:0)}});return true;
}
export function workSector() {
 const f=getState().frontier,v=f.voyage;if(!v||v.mined.includes(v.cell))return false;
 const w=worldOf(v.world)!,t=terrain(v,v.cell); const n={...v,mined:[...v.mined,v.cell]};
 if(t==='veio') {
  const load=GOODS_IDS.reduce((s,k)=>s+v.cargo[k],0),qty=Math.min(bayMax(f)-load,2+Math.floor(w.gear/2)+Math.floor(f.gear.array/2)+Number(weather(v)===3));
  if(qty<=0)return false;n.cargo={...v.cargo,[w.good]:v.cargo[w.good]+qty};n.xp+=8;
 } else if(t==='ruína'){n.data+=4+w.gear*2;n.xp+=12+(f.research.includes('telemetria')?8:0)}
 else if(t==='depósito'){if(f.gear.array<2||(v.fuel===fuelMax(f)&&v.hull===hullMax(f)))return false;n.fuel=Math.min(v.fuel+4,fuelMax(f));n.hull=Math.min(v.hull+1,hullMax(f))}
 else return false;
 apply({...f,voyage:n});return true;
}
export function returnVoyage(rescue=false) {
 const f=getState().frontier,v=f.voyage;if(!v||(!rescue&&v.cell!==0))return false;
 const ratio=rescue?(f.research.includes('resgate') ? .75 : .5):1;
 const depot={...f.depot},natural={...f.natural};
 for(const g of GOODS_IDS){const count=Math.min(9999-depot[g],Math.floor(v.cargo[g]*ratio));depot[g]+=count;natural[g]+=count}
 const report=!rescue&&v.seen.length>1, chart={...f.chart},atlas={...f.atlas};let bonus=0;
 if(report){chart[v.world]=(chart[v.world]??0)+1;const prior=atlas[v.world]??0;atlas[v.world]=Math.max(prior,v.seen.length);bonus=[12,20].reduce((sum,t)=>sum+(prior<t&&atlas[v.world]!>=t?t*3*(1+worldOf(v.world)!.gear):0),0)}
 apply({...f,voyage:null,depot,natural,chart,atlas,rescues:f.rescues+Number(rescue),xp:f.xp+Math.floor(v.xp*ratio),data:f.data+Math.floor(v.data*ratio),credits:f.credits+(report?12+worldOf(v.world)!.gear*5:0)+bonus});return true;
}
export function buildGear(gear:Gear) {
 const {frontier:f,aurora:a}=getState(),lv=f.gear[gear], max=Math.min(12,2+a.command+Math.floor(rankOf(f.xp)/2)),price=gearCost(lv),data=lv===0?0:2+lv*2;
 if(f.voyage||a.mission||lv>=max||f.credits<price||f.data<data)return false;
 apply({...f,credits:f.credits-price,data:f.data-data,gear:{...f.gear,[gear]:lv+1}});return true;
}
export function unlockResearch(id:string) {
 const {frontier:f,cityLife:l,aurora:a}=getState(),r=RESEARCH.find(k=>k.id===id);
 if(!r||a.mission||f.voyage||f.research.includes(id)||f.data<r.data||l.research<r.lab)return false;
 setState(g=>({...g,frontier:{...f,data:f.data-r.data,research:[...f.research,id]},cityLife:{...l,research:l.research-r.lab}}));return true;
}
export function marketTrade(port:string,g:Good,side:'buy'|'sell',qty:number,expect:number,day:number) {
 const f=getState().frontier;if((side!=='buy'&&side!=='sell')||!GOODS_IDS.includes(g)||!Number.isInteger(qty)||qty<1||qty>10||day!==dayAt()||port!=='aurora'&&(!worldOf(port)||!f.chart[port as WorldID]))return false;
 if(f.voyage||getState().aurora.mission)return false;
 const dir=side==='buy'?1:-1, unit=quote(f,port,g,day);
 if((side==='buy'?unit.buy:unit.sell)!==expect)return false;
 if(side==='buy'&&(unit.stock<qty||f.depot[g]+qty>9999)||side==='sell'&&f.depot[g]<qty)return false;
 const total=tradeTotal(f,port,g,day,side,qty);
 if(side==='buy'&&total>f.credits)return false;
 const prior=f.books[port],flows=prior?.day===day?prior.flows:{};
 const natural={...f.natural,[g]:Math.min(f.natural[g],f.depot[g]+dir*qty)};
 apply({...f,credits:f.credits-dir*total,depot:{...f.depot,[g]:f.depot[g]+dir*qty},natural,books:{...f.books,[port]:{day,flows:{...flows,[g]:Math.max(-80,Math.min(80,(flows[g]??0)+dir*qty))}}}});return true;
}
export const milestones=[{id:'3',points:3,credits:240,data:6},{id:'6',points:6,credits:720,data:14},{id:'10',points:10,credits:1600,data:30}];
export function deliverContract(id:WorldID) {
 const f=getState().frontier,w=worldOf(id),s=seasonOf(f);
 if(!w||!f.chart[id]||f.voyage||getState().aurora.mission||s.claims.includes(id))return false;
 const c=contractFor(s.week,w);if(f.natural[c.g]<c.q)return false;
 apply({...f,xp:f.xp+c.xp,credits:f.credits+c.credits,depot:{...f.depot,[c.g]:f.depot[c.g]-c.q},natural:{...f.natural,[c.g]:f.natural[c.g]-c.q},season:{...s,points:s.points+1+w.gear,claims:[...s.claims,id]}});return true;
}
export function seasonAward(id:string) {
 const f=getState().frontier,s=seasonOf(f),m=milestones.find(m=>m.id===id),key=`prize${id}`;
 if(!m||f.voyage||getState().aurora.mission||s.points<m.points||s.claims.includes(key))return false;
 apply({...f,credits:f.credits+m.credits,data:f.data+m.data,season:{...s,claims:[...s.claims,key]}});return true;
}
export const allPorts=['aurora',...WORLDS.map(w=>w.id)] as const;
