import { useAudioScene } from '@/game/audio';
import { useEffect, useState, type CSSProperties } from 'react';
import { buildGear, deliverContract, depart, jumpTo, marketTrade, milestones, returnVoyage, seasonAward, unlockResearch, workSector } from '@/game/frontier-actions';
import { bayMax, conditions, contractFor, dayAt, fuelMax, GEAR, gearCost, GOODS, GOODS_IDS, hullMax, neighbors, orbitType, quote, rankOf, RESEARCH, returnRange, sectorVisible, sum, targetXP, terrain, tradeTotal, visibilityRadius, weather, WEATHER, weekAt, worldOf, WORLDS, type Gear, type WorldID } from '@/game/frontier';
import { useGame } from '@/game/save';
import { DockScene } from './orbital-scene';
import './frontier.css';

const action=(label:string,fn:()=>void,disabled=false,primary=false)=><button data-skin="none" type="button" className={primary?'au-primary':undefined} disabled={disabled} onClick={fn}>{label}</button>;
type Perform=(fn:()=>boolean,msg:string)=>boolean;
export type FrontierPanel='frontier'|'market'|'contracts';
const tiles={base:'Pouso',campo:'Campo',veio:'Extração',ruína:'Ruínas',tormenta:'Tormenta',depósito:'Depósito'};
const icons={base:'⌂',campo:'·',veio:'◈',ruína:'▤',tormenta:'▲',depósito:'✚'};

export function FrontierConsole({panel,perform,onPanel,onVespera}:{panel:FrontierPanel;perform:Perform;onPanel:(panel:FrontierPanel)=>void;onVespera:()=>void}) {
 const {frontier:f,aurora:a}=useGame(),rank=rankOf(f.xp);
 const [world,setWorld]=useState<WorldID>('cintura');
 const [tab,setTab]=useState<'chart'|'ship'>('chart');
 useAudioScene(f.voyage?'expedition':'shipyard',15,panel==='frontier'&&(!!f.voyage||tab==='ship'));
 const w=worldOf(world)!;
 const currentTitle=panel==='frontier'?'Fronteira Galáctica':panel==='market'?'Bolsa Galáctica':'Rotas comerciais';
 return <>
  <nav className="fr-tabs" aria-label="Estações orbitais">{(['frontier','market','contracts'] as const).map((t,i)=><button data-skin="none" key={t} aria-current={panel===t?'page':undefined} onClick={()=>onPanel(t)}>{['FRONTEIRA','MERCADO','CONTRATOS'][i]}</button>)}</nav>
  <div className="fr-dashboard"><div><span className="au-kicker">AURORA // CORPO EXPEDICIONÁRIO</span><h2>{currentTitle}</h2></div><div className="au-stat"><span>{f.credits} CR</span><span>PATENTE {rank}</span><span>{f.data} DADOS ORBITAIS</span></div></div>
  {panel==='frontier'&&(f.voyage?<VoyageView perform={perform}/>:<>
   <DockScene tier={a.command} reactor={f.gear.reactor} armor={f.gear.hull} label="AURORA / DOCA 01"/>
   <div className="au-stat"><span>{f.xp} / {targetXP(rank)} XP</span><span>{fuelMax(f)} CARGAS</span><span>{hullMax(f)} INTEGRIDADE</span><span>{bayMax(f)} PORÃO</span></div>
   <div className="au-actions">{action('CARTA ESTELAR',()=>setTab('chart'),tab==='chart')}{action('OFICINA DA NAVE',()=>setTab('ship'),tab==='ship')}{action('EXPEDIÇÃO VÉSPERA ↗',onVespera)}</div>
   {tab==='chart'?<><div className="fr-worlds" aria-label="Carta estelar">{WORLDS.map((z,i)=><button data-skin="none" key={z.id} aria-pressed={world===z.id} onClick={()=>setWorld(z.id)} style={{'--world':z.color} as CSSProperties}><i/><span>0{i+1} / {z.name}</span><small>{f.chart[z.id]?`${f.chart[z.id]} CARTAS`:rank<z.rank||f.gear.reactor<z.gear?'BLOQUEADO':'DISPONÍVEL'}</small></button>)}</div>
    <article className="au-detail"><span className="au-kicker">{w.type}</span><h3>{w.name}</h3><p>{w.desc}</p><p>{orbitType(w.id).feature}</p><p>Extração: {GOODS[w.good].name}. Demanda no entreposto: {GOODS[w.demand].name}.</p><p>Requer patente {w.rank} e reator {w.gear}. O primeiro retorno cartografado abre o entreposto. Concluir uma carta com 12 ou 20 setores rende um bônus único por destino.</p>{a.mission&&<p className="au-note">Conclua a expedição em Véspera antes de lançar outra nave.</p>}<div className="au-actions">{action('LANÇAR EXPEDIÇÃO →',()=>perform(()=>depart(world),`Pouso confirmado: ${w.name}.`),!!a.mission||rank<w.rank||f.gear.reactor<w.gear,true)}</div></article></>:<GearRows perform={perform}/>}
  </>)}
  {panel==='market'&&<Market perform={perform}/>}
  {panel==='contracts'&&<Contracts perform={perform}/>}
 </>;
}

export function GearRows({perform}:{perform:Perform}){
 const {frontier:f,aurora:a}=useGame(),max=Math.min(12,2+a.command+Math.floor(rankOf(f.xp)/2));
 return <><p>Oficina · teto atual {max}/12. Aumenta com a patente e o nível do Comando da Base.</p>{(Object.keys(GEAR) as Gear[]).map(k=>{
  const lv=f.gear[k],cost=gearCost(lv),data=lv?2+lv*2:0;
  return <article className="au-row" key={k}><div><h3>{GEAR[k].name} · NV {lv}</h3><p>{GEAR[k].desc}</p><small>{lv>=max?'TETO ATUAL':`${cost} CR · ${data} dados orbitais`}</small></div>{action(`INSTALAR ${GEAR[k].name.toUpperCase()}`,()=>perform(()=>buildGear(k),`${GEAR[k].name} instalado.`),!!f.voyage||!!a.mission||lv>=max||f.credits<cost||f.data<data)}</article>;
 })}</>;
}
export function OrbitalResearch(){
 const {frontier:f,cityLife:l,aurora:a}=useGame();const [msg,setMsg]=useState('');
 return <div className="fr-research"><p>Dados orbitais vêm de ruínas; dados privados vêm da biometria e das amostras. As duas pesquisas financiam a tecnologia da nave.</p><p>{f.data} dados orbitais disponíveis.</p>{msg&&<p role="status">{msg}</p>}{RESEARCH.map(r=><article key={r.id}><div><h3>{r.name}</h3><p>{r.desc} {r.data} dados orbitais + {r.lab} dados privados.</p></div>{action(f.research.includes(r.id)?'INSTALADO':'PESQUISAR',()=>setMsg(unlockResearch(r.id)?`${r.name} instalado.`:'Requisitos não atendidos.'),!!f.voyage||!!a.mission||f.research.includes(r.id)||f.data<r.data||l.research<r.lab)}</article>)}</div>;
}
function VoyageView({perform}:{perform:Perform}){
 const {frontier:f}=useGame(),v=f.voyage!;const w=worldOf(v.world)!;
 const [selected,select]=useState(v.cell);
 const t=terrain(v,selected),here=selected===v.cell,near=neighbors(v.cell,selected);
 const range=returnRange(f,v),profile=orbitType(v.world);
 const known=sectorVisible(f,v,selected),{cost,harm}=conditions(f,v,selected),work=t==='veio'||t==='ruína'||t==='depósito';
 return <>
  <div className="fr-flight-head" style={{'--world':w.color} as CSSProperties}><span className="au-kicker">{w.type} / CARTA {String(v.serial).padStart(4,'0')}</span><h3>{w.name}</h3><p>{WEATHER[weather(v)]} · {v.seen.length}/20 setores visitados</p></div>
  <div className="au-stat"><span>BATERIA {v.fuel}/{fuelMax(f)}</span><span>CASCO {v.hull}/{hullMax(f)}</span><span>CARGA {sum(v.cargo)}/{bayMax(f)}</span><span>{v.data} DADOS / {v.xp} XP</span></div>
  <p className={range===null||range>v.fuel?'au-note':'fr-range'}>{range===null?'Sem rota de retorno segura nos setores visitados.':`Retorno pelos setores já visitados: ${range} ${range===1?'carga':'cargas'}. ${range>v.fuel?'Bateria insuficiente para essa rota.':`${v.fuel-range} de margem.`}`}</p>
  <div className="fr-sector-map" style={{'--world':w.color} as CSSProperties} aria-label="Carta da superfície">
   {Array.from({length:20},(_,i)=>{const seen=v.seen.includes(i),vis=sectorVisible(f,v,i),k=terrain(v,i);return <button data-skin="none" key={i} aria-label={`Setor ${i+1}: ${vis?tiles[k]:'não sondado'}${i===v.cell?', posição atual':''}`} aria-pressed={i===selected} data-terrain={vis?k:'nevoa'} data-current={i===v.cell} data-visited={seen} onClick={()=>select(i)}><small>{String(i+1).padStart(2,'0')}</small><b>{i===v.cell?'◆':vis?icons[k]:'?'}</b>{v.mined.includes(i)&&<em>✓</em>}</button>})}
  </div>
  <article className="au-detail"><span className="au-kicker">SETOR {selected+1} {here?'// POSIÇÃO ATUAL':''}</span><h3>{known?t==='tormenta'?profile.hazard:tiles[t]:'Setor não sondado'}</h3><p>{here?t==='depósito'?'A matriz de sondagem nível 2 ativa o depósito uma vez por expedição.':t==='veio'?`Extraia ${GOODS[w.good].name}.`:t==='ruína'?'Recupere dados orbitais e XP.':`Sonda de campo: alcance de ${visibilityRadius(f)} ${visibilityRadius(f)===1?'setor':'setores'}. O terreno revelado fica registrado até o fim do voo.`:near?`${cost} carga(s)${harm?` · ${harm} dano ao casco`:''}. Preserve energia para retornar ao setor 1.`:'Escolha um setor adjacente para traçar uma rota.'}</p>
   <div className="au-actions">{!here?action(`MOVER PARA SETOR ${selected+1}`,()=>perform(()=>jumpTo(selected),`Rota concluída. Setor ${selected+1}.`),!near||v.fuel<cost||v.hull<=harm,true):work&&action(t==='veio'?'EXTRAIR CARGA':t==='ruína'?'RECUPERAR DADOS':'USAR DEPÓSITO',()=>perform(workSector,'Operação de superfície concluída.'),v.mined.includes(selected)||t==='veio'&&sum(v.cargo)>=bayMax(f)||t==='depósito'&&(f.gear.array<2||v.fuel===fuelMax(f)&&v.hull===hullMax(f)),true)}
    {v.cell===0&&action('RETORNAR À AURORA',()=>perform(()=>returnVoyage(),'Retorno concluído. Carga e relatório depositados.'))}
   </div>
  </article>
  {v.cell!==0&&<details className="au-detail"><summary>Resgate orbital</summary><p>Preserva {f.research.includes('resgate')?75:50}% da carga, dos dados e do XP. Não abre o entreposto.</p><div className="au-actions">{action('CONFIRMAR RESGATE ORBITAL',()=>perform(()=>returnVoyage(true),'Resgate concluído. Carga reduzida depositada.'))}</div></details>}
 </>;
}
function Market({perform}:{perform:Perform}){
 const {frontier:f,aurora:a}=useGame();const [port,setPort]=useState('aurora');const [qty,setQty]=useState(1);const [day,setDay]=useState(dayAt);
 useEffect(()=>{const t=setInterval(()=>setDay(dayAt()),10000);return()=>clearInterval(t)},[]);
 const busy=!!f.voyage||!!a.mission;
 const ports=[{id:'aurora',name:'Base Aurora'},...WORLDS.filter(w=>f.chart[w.id])];
 const bestRoute=GOODS_IDS.flatMap(g=>ports.flatMap(from=>ports.filter(to=>from.id!==to.id).map(to=>{
  const cost=tradeTotal(f,from.id,g,day,'buy',qty),margin=tradeTotal(f,to.id,g,day,'sell',qty)-cost;
  return {g,from:from.name,to:to.name,cost,margin,stock:quote(f,from.id,g,day).stock};
 }))).filter(r=>r.margin>0&&r.stock>=qty&&r.cost<=f.credits&&f.depot[r.g]+qty<=9999).sort((a,b)=>b.margin-a.margin)[0];
 return <><div className="fr-exchange"><span className="au-kicker">OFERTA REGIONAL // LOTE DE {qty}</span><p>Cotações mudam à meia-noite UTC e cada unidade negociada movimenta o preço local. Os entrepostos são simulados neste save; não há negociação entre jogadores.</p><div className="au-actions"><label>Entreposto <select value={port} onChange={e=>setPort(e.target.value)}><option value="aurora">Base Aurora</option>{WORLDS.filter(w=>f.chart[w.id]).map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label><label>Lote <select value={qty} onChange={e=>setQty(Number(e.target.value))}>{[1,3,5,10].map(q=><option key={q} value={q}>{q}</option>)}</select></label></div></div>
 {ports.length>1&&<div className="au-detail fr-route"><span className="au-kicker">RADAR DE FRETES · LOTE DE {qty}</span>{bestRoute?<p><strong>{GOODS[bestRoute.g].name}</strong> · {bestRoute.from} → {bestRoute.to} · <b>+{bestRoute.margin} CR líquidos</b> na cotação atual. Faça as duas operações em seus respectivos entrepostos.</p>:<p>Nenhuma rota com margem positiva e saldo suficiente neste lote.</p>}</div>}
 {busy&&<p className="au-note">Negociação suspensa até a nave retornar à base.</p>}
 {GOODS_IDS.map(g=>{const q=quote(f,port,g,day);const total=(side:'buy'|'sell')=>tradeTotal(f,port,g,day,side,qty);return <article className="au-row" key={g}><div><h3>{GOODS[g].name}</h3><p>Armazém {f.depot[g]} ({f.natural[g]} extraídas) · estoque local {q.stock}</p><small>COMPRA {q.buy} CR / VENDA {q.sell} CR · POR UNIDADE</small></div><div className="au-actions">{action(`COMPRAR · ${total('buy')} CR`,()=>perform(()=>marketTrade(port,g,'buy',qty,q.buy,day),'Compra depositada no armazém.'),busy||q.stock<qty||f.depot[g]+qty>9999||f.credits<total('buy'))}{action(`VENDER · ${total('sell')} CR`,()=>perform(()=>marketTrade(port,g,'sell',qty,q.sell,day),'Venda liquidada em créditos.'),busy||f.depot[g]<qty)}</div></article>})}
 </>;
}
function Contracts({perform}:{perform:Perform}){
 const {frontier:f,aurora:a}=useGame();const [week,setWeek]=useState(weekAt());
 useEffect(()=>{const t=setInterval(()=>setWeek(weekAt()),10000);return()=>clearInterval(t)},[]);
 const claims=f.season.week===week?f.season.claims:[],points=f.season.week===week?f.season.points:0,busy=!!f.voyage||!!a.mission;
 return <><div className="fr-exchange"><span className="au-kicker">CICLO SEMANAL // {points} PONTOS DE LOGÍSTICA</span><p>Entregas e marcos renovam toda segunda-feira (UTC). Só carga extraída em expedição conta; o estoque comprado não pode abastecer contratos.</p></div>
  {WORLDS.filter(w=>f.chart[w.id]).length===0&&<p className="au-note">Retorne de uma expedição completa para abrir o primeiro contrato.</p>}
  {WORLDS.filter(w=>f.chart[w.id]).map(w=>{const c=contractFor(week,w);return <article className="au-row" key={w.id}><div><h3>{w.name}</h3><p>{c.q} × {GOODS[c.g].name} · extraídas: {f.natural[c.g]}/{c.q}</p><small>{c.credits} CR · {c.xp} XP · {1+w.gear} PONTOS</small></div>{action(claims.includes(w.id)?'JÁ ENTREGUE':`ENTREGAR PARA ${w.name.toUpperCase()}`,()=>perform(()=>deliverContract(w.id),'Carga entregue. Recompensa creditada.'),busy||claims.includes(w.id)||f.natural[c.g]<c.q)}</article>})}
  <h3>Marcos da frota</h3>{milestones.map(m=><article className="au-row" key={m.id}><div><h3>{m.points} Pontos</h3><p>{m.credits} CR e {m.data} dados orbitais.</p></div>{action(claims.includes(`prize${m.id}`)?'RESGATADO':`RESGATAR MARCO ${m.points}`,()=>perform(()=>seasonAward(m.id),'Marco da frota resgatado.'),busy||points<m.points||claims.includes(`prize${m.id}`))}</article>)}
 </>;
}
