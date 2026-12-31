export const GOODS = {
 ferrita: {name:'Ferrita orbital',base:21}, gelo:{name:'Gelo isotópico',base:30}, prisma:{name:'Prisma vivo',base:45}, xenon:{name:'Xenônio ionizado',base:63}, artefato:{name:'Relé precursor',base:97},
} as const;
export type Good=keyof typeof GOODS;
export const GOODS_IDS=Object.keys(GOODS) as Good[];
export const WORLDS=[
 {id:'cintura',name:'Cinturão Cérbero',type:'CINTURÃO DE ASTEROIDES',color:'#e0ab73',rank:1,gear:0,good:'ferrita',demand:'gelo',desc:'Fornos industriais disputam gelo para resfriar os rebocadores. Corredores de rocha instável cortam a região.'},
 {id:'lume',name:'Lume-7',type:'LUA CRIOVULCÂNICA',color:'#95dff7',rank:2,gear:1,good:'gelo',demand:'prisma',desc:'Gêiseres carregam gelo isotópico para fora das fissuras. As plataformas compram prismas para recalibrar seus sensores.'},
 {id:'nacre',name:'Nácar',type:'BIOSFERA SILICÁTICA',color:'#b6f89c',rank:3,gear:1,good:'prisma',demand:'ferrita',desc:'Florestas vítreas crescem nas depressões. A colônia industrial compra ferrita para ampliar as passarelas.'},
 {id:'tessera',name:'Téssera',type:'GIGANTE GASOSO · ÓRBITA BAIXA',color:'#f3a0ba',rank:4,gear:2,good:'xenon',demand:'artefato',desc:'Tempestades de radiação abrem janelas breves de colheita. Relés precursores sustentam as plataformas aerostáticas.'},
 {id:'fosso',name:'Fosso de Órion',type:'NECRÓPOLE ORBITAL',color:'#baaaf5',rank:6,gear:3,good:'artefato',demand:'xenon',desc:'Anéis artificiais cercam uma estrela apagada. O xenônio mantém as sondas de escavação em órbita.'},
 {id:'umbra',name:'Umbra IX',type:'ZONA DE MARÉ GRAVITACIONAL',color:'#e5c7ff',rank:9,gear:4,good:'xenon',demand:'prisma',desc:'A órbita é deformada por marés gravitacionais. Rotas mais longas escondem fragmentos e ruínas de alto valor.'},
] as const;
export type World=typeof WORLDS[number];
export type WorldID=World['id'];
export const dayAt=(now=Date.now())=>Math.floor(now/86400000);
export const weekAt=(day=dayAt())=>Math.floor((day+3)/7);
export function hash(s:string) {let v=2166136261;for(const x of s)v=Math.imul(v^x.charCodeAt(0),16777619);return v>>>0}
export const GEAR={reactor:{name:'Reator de dobra',desc:'+2 cargas por nível; destrava os setores mais distantes.'},hull:{name:'Casco multicamada',desc:'+1 integridade por nível e redução de dano a cada 2 níveis.'},bay:{name:'Porão modular',desc:'+3 espaços por nível; permite transportar mais material.'},array:{name:'Matriz de sondagem',desc:'+1 unidade por coleta a cada 2 níveis; libera depósitos no nível 2 e amplia a visão a cada 4 níveis.'}} as const;
export type Gear=keyof typeof GEAR;
export type Manifest=Record<Good,number>;
export const blank=():Manifest=>({ferrita:0,gelo:0,prisma:0,xenon:0,artefato:0});
export type Voyage={world:WorldID;day:number;serial:number;cell:number;fuel:number;hull:number;seen:number[];mined:number[];cargo:Manifest;xp:number;data:number};
export type Frontier={credits:number;xp:number;data:number;gear:Record<Gear,number>;depot:Manifest;natural:Manifest;chart:Partial<Record<WorldID,number>>;atlas:Partial<Record<WorldID,number>>;voyage:Voyage|null;issues:number;rescues:number;research:string[];season:{week:number;points:number;claims:string[]};books:Record<string,{day:number;flows:Partial<Record<Good,number>>}>};
export const freshFrontier=():Frontier=>({credits:220,xp:0,data:0,gear:{reactor:0,hull:0,bay:0,array:0},depot:blank(),natural:blank(),chart:{},atlas:{},voyage:null,issues:0,rescues:0,research:[],season:{week:0,points:0,claims:[]},books:{}});
export const rankOf=(xp:number)=>Math.min(99,1+Math.floor(Math.sqrt(xp/25)));
export const targetXP=(rank:number)=>25*rank*rank;
export const fuelMax=(f:Frontier)=>8+f.gear.reactor*2+(f.research.includes('ignicao')?2:0);
export const hullMax=(f:Frontier)=>5+f.gear.hull;
export const bayMax=(f:Frontier)=>9+f.gear.bay*3;
export const gearCost=(level:number)=>90+75*level+25*level*level;
export const sum=(m:Manifest)=>GOODS_IDS.reduce((n,g)=>n+m[g],0);
export const RESEARCH=[{id:'ignicao',name:'Ignição a frio',data:12,lab:5,desc:'+2 cargas em todo lançamento.'},{id:'mercancia',name:'Redes mercantis',data:20,lab:10,desc:'Reduz de 12% para 8% a margem aplicada a cada lado da cotação.'},{id:'telemetria',name:'Telemetria de fronteira',data:28,lab:15,desc:'+8 XP em recuperações de dados em ruínas.'},{id:'resgate',name:'Ancoragem de emergência',data:42,lab:20,desc:'Preserva 75% da carga no resgate, em vez de 50%.'}] as const;
export const worldOf=(id:string)=>WORLDS.find(w=>w.id===id);
const nat=(x:unknown,max=1e8)=>typeof x==='number'&&Number.isFinite(x)?Math.min(max,Math.max(0,Math.floor(x))):0;
export function normalizeFrontier(x?:Partial<Frontier>):Frontier {
 const f=freshFrontier(); if(!x||typeof x!=='object')return f;
 const m=(v?:Manifest)=>Object.fromEntries(GOODS_IDS.map(g=>[g,nat(v?.[g],9999)])) as Manifest;
 const set=(v:unknown,max:number)=>Array.isArray(v)?[...new Set(v.filter(n=>Number.isInteger(n)&&n>=0&&n<=max))] as number[]:[];
 f.credits=nat(x.credits);f.xp=nat(x.xp);f.data=nat(x.data);f.issues=nat(x.issues);f.rescues=nat(x.rescues);f.depot=m(x.depot);f.natural=m(x.natural);
 for(const g of GOODS_IDS)f.natural[g]=Math.min(f.depot[g],f.natural[g]);
 for(const k of Object.keys(f.gear) as Gear[])f.gear[k]=nat(x.gear?.[k],12);
 f.research=RESEARCH.filter(t=>Array.isArray(x.research)&&x.research.includes(t.id)).map(t=>t.id);
 for(const w of WORLDS){const c=nat(x.chart?.[w.id],999999);if(c)f.chart[w.id]=c;const cv=nat(x.atlas?.[w.id],20);if(cv)f.atlas[w.id]=cv}
 if(x.season)f.season={week:nat(x.season.week),points:nat(x.season.points,99),claims:Array.isArray(x.season.claims)?x.season.claims.filter(c=>typeof c==='string'&&c.length<32).slice(0,10):[]};
 for(const p of ['aurora',...WORLDS.map(w=>w.id)]){const row=x.books?.[p];if(row){const flows:Partial<Record<Good,number>>={};for(const g of GOODS_IDS){const n=row.flows?.[g];if(typeof n==='number'&&Number.isFinite(n))flows[g]=Math.max(-80,Math.min(80,Math.trunc(n)))}f.books[p]={day:nat(row.day),flows}}}
 const v=x.voyage;if(v&&worldOf(v.world))f.voyage={world:v.world,day:nat(v.day),serial:nat(v.serial),cell:nat(v.cell,19),fuel:nat(v.fuel,fuelMax(f)),hull:nat(v.hull,hullMax(f)),seen:set(v.seen,19),mined:set(v.mined,19),cargo:m(v.cargo),xp:nat(v.xp,2000),data:nat(v.data,300)};
 return f;
}
export const WEATHER=['Janela estável','Radiação dispersa','Frente de poeira','Fluxo mineral'] as const;
export const weather=(v:Voyage)=>hash(`${v.world}:${v.day}`)%WEATHER.length;
export type Terrain='base'|'campo'|'veio'|'ruína'|'tormenta'|'depósito';
const orbitTypes:Record<WorldID,{mix:readonly [number,number,number,number];hazard:string;feature:string}>={
 cintura:{mix:[4,9,12,15],hazard:'Detritos metálicos',feature:'Os corredores de ferrita são abundantes. Nas tormentas, detritos atingem o casco.'},
 lume:{mix:[5,9,11,14],hazard:'Gêiser criogênico',feature:'Sob frente de poeira, gêiseres adicionam uma carga à travessia de tormentas.'},
 nacre:{mix:[5,9,14,18],hazard:'Esporos de sílica',feature:'Os jardins vítreos desgastam o casco em fluxo mineral. Depósitos são mais comuns.'},
 tessera:{mix:[3,7,11,18],hazard:'Arco de radiação',feature:'Arcos de radiação consomem três cargas. As ruínas ficam em plataformas suspensas.'},
 fosso:{mix:[3,6,13,17],hazard:'Anel instável',feature:'Mais ruínas que em outras regiões, mas em radiação dispersa os anéis causam dano adicional.'},
 umbra:{mix:[3,7,10,18],hazard:'Maré gravitacional',feature:'Tormentas oprimem o casco; uma maré estável abre passagens mais curtas entre elas.'},
};
export const orbitType=(id:WorldID)=>orbitTypes[id];
export const terrain=(v:Voyage,i:number):Terrain=>{
 if(i===0)return 'base';if(i===1)return 'veio';if(i===5)return 'campo';if(i===12)return 'ruína';if(i===8)return 'depósito';
 const n=(hash(`${v.world}/${v.day}/${v.serial}/${i}`)>>>8)%20, [field,vein,ruin,storm]=orbitType(v.world).mix;
 return n<field?'campo':n<vein?'veio':n<ruin?'ruína':n<storm?'tormenta':'depósito';
};
const distance=(a:number,b:number)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5));
export const neighbors=(a:number,b:number)=>distance(a,b)===1;
export const visibilityRadius=(f:Frontier)=>1+Math.floor(f.gear.array/4);
export const sectorVisible=(f:Frontier,v:Voyage,i:number)=>v.seen.some(cell=>distance(cell,i)<=visibilityRadius(f));
export const conditions=(f:Frontier,v:Voyage,i:number)=>{
 const t=terrain(v,i),w=worldOf(v.world)!,wx=weather(v),storm=t==='tormenta';
 const cost=storm?(w.id==='tessera'||w.id==='lume'&&wx===2?3:w.id==='umbra'&&wx===0?1:2):wx===2&&t==='campo'?2:1;
 const hazard=1+Math.floor(w.gear/2)+Number(wx===1)+Number(w.id==='fosso'&&wx===1||w.id==='nacre'&&wx===3||w.id==='umbra');
 const harm=storm?Math.max(0,hazard-Math.floor(f.gear.hull/2)):0;
 return {cost,harm};
};
// Known-space range check. Track hull loss separately so a shorter, lethal route never masks a safe detour.
export function returnRange(f:Frontier,v:Voyage) {
 const known=new Set(v.seen); known.add(0); const queue=[{cell:v.cell,damage:0,fuel:0}];const best=new Map<string,number>();
 while(queue.length){
  queue.sort((a,b)=>b.fuel-a.fuel);const at=queue.pop()!;if(at.cell===0)return at.fuel;
  for(const cell of known){if(!neighbors(at.cell,cell))continue;const {cost,harm}=conditions(f,v,cell),damage=at.damage+harm,fuel=at.fuel+cost,key=`${cell}/${damage}`;
   if(damage>=v.hull||(best.get(key)??Infinity)<=fuel)continue;best.set(key,fuel);queue.push({cell,damage,fuel});
  }
 }
 return null;
}
export function quote(f:Frontier,p:string,g:Good,day=dayAt(),shift=0){
 const w=worldOf(p),seed=hash(`${p}:${g}:${day}`),shock=hash(`${p}:${day}`)%5,active=f.books[p];
 const flow=(active?.day===day?active.flows[g]??0:0)+shift;
 const delta=(seed%27)-13+(w?.good===g?-19:0)+(w?.demand===g?24:0)+(shock===0&&g==='xenon'?24:shock===1&&g==='gelo'?-17:0);
 const mid=GOODS[g].base*(1+(delta+Math.max(-32,Math.min(48,flow*2)))/100),spread=f.research.includes('mercancia') ? .08 : .12;
 return {buy:Math.ceil(mid*(1+spread)),sell:Math.max(1,Math.floor(mid*(1-spread))),stock:Math.max(0,Math.min(80,(w?.good===g?40:22)+seed%11-flow)),delta};
}
export type TradeSide='buy'|'sell';
export const tradeTotal=(f:Frontier,p:string,g:Good,day:number,side:TradeSide,qty:number)=>Array.from({length:qty},(_,i)=>quote(f,p,g,day,side==='buy'?i:-i)[side]).reduce((a,b)=>a+b,0);
export const contractFor=(week:number,w:World)=>{const g=w.good,q=4+(hash(`${week}/${w.id}`)%5)+w.gear;return {id:w.id,g,q,credits:Math.round(GOODS[g].base*q*1.55),xp:30+w.gear*12}};
