import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { COSMETICS, EMOTES, FREE_THEMES, OFFERS, THEMES, joinAvatar, money, splitAvatar, usable, type Cosmetic } from '../../shared/cosmetics';
import { CosmeticArt, PilotAvatar } from '@/components/cosmetic-art';
import { CosmeticPix } from '@/components/cosmetic-pix';
import { readWheel, toggleWheel } from '@/game/emotes';
import { useCheckout, useCosmetics, usePixPayment } from '@/queries/cosmetics';
import { socialApi } from '@/queries/social';
import { AuthPanel } from '@/screens/online';
import { authClient, completeManagedRedirect } from '@/lib/auth';
import { playEffect, useAudioScene } from '@/game/audio';
import './cosmetics.css';

type Tab='offers'|'emote'|'portrait'|'frame'|'closet';
const tabs:[Tab,string][]=[['offers','COLEÇÕES'],['emote','REAÇÕES'],['portrait','RETRATOS'],['frame','MOLDURAS'],['closet','MEUS ITENS']];
const fold=(s:string)=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
const css=(color:string)=>({'--cos-tone':color}) as CSSProperties;
const kindLabel={emote:'REAÇÃO',portrait:'RETRATO',frame:'MOLDURA'};
const detail=(error:unknown,fallback:string)=>error instanceof Error?error.message:fallback;
const ownedLabel=(item:Cosmetic)=>FREE_THEMES.includes(item.theme)?'GRÁTIS':'DA SUA COLEÇÃO';

export function CosmeticsScreen({onBack,returned}:{onBack:()=>void;returned?:string}) {
  useAudioScene('showroom',30);
  const { user,inventory }=useCosmetics(), cache=useQueryClient();
  const [login,setLogin]=useState(false), [tab,setTab]=useState<Tab>(returned?'closet':'offers'),[theme,setTheme]=useState(''),[search,setSearch]=useState(''),[filter,setFilter]=useState('all');
  const [selected,setSelected]=useState<Cosmetic>(),[selectedOffer,setSelectedOffer]=useState(''),[anim,setAnim]=useState(0),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
  const noticeLock=useRef(false), dialog=useRef<HTMLDialogElement>(null), grid=useRef<HTMLDivElement>(null);
  const unlocked=inventory.data?.themes??[], account=user?.id, guest=inventory.data?.guest??!!user?.email?.endsWith('@mecha.local');
  const mode=inventory.data?.mode, activeOffer=inventory.data?.activeOffer;
  const checkout=useCheckout();
  const order=checkout.data?.offerId===selectedOffer&&checkout.variables?.account===account?checkout.data:undefined;
  const payment=usePixPayment(order?.id,account);
  const currentPayment=payment.data??order;
  const [wheel,setWheel]=useState(()=>readWheel(account));
  const [avatar,setAvatar]=useState('');
  const offer=OFFERS.find(o=>o.id===selectedOffer);
  useEffect(()=>{setWheel(readWheel(account));setAvatar('');setNotice('');},[account]);
  useEffect(()=>{ void completeManagedRedirect(); },[]);
  useEffect(()=>{if(user&&!guest)setLogin(false);},[user,guest]);
  useEffect(()=>{ if((selected||offer)&&!dialog.current?.open)dialog.current?.showModal(); },[selected,offer]);
  useEffect(()=>{if(currentPayment&&['approved','closed','reversed'].includes(currentPayment.status))void cache.invalidateQueries();},[currentPayment?.id,currentPayment?.status,cache]);
  useEffect(()=>{grid.current?.scrollTo(0,0);},[tab]);
  const purchased=currentPayment?.status==='approved'&&!!offer?.themes.every(t=>unlocked.includes(t));
  useEffect(()=>{
    if(!purchased)return;
    dialog.current?.close();setSelectedOffer('');setTheme('');setFilter('all');setSearch('');setNotice('');setTab('closet');
  },[purchased]);
  const rows=useMemo(()=>COSMETICS.filter(i=>(tab==='closet'?usable(i,unlocked):i.kind===tab)&&(!theme||theme===i.theme)&&(filter==='all'||(filter==='ready')===usable(i,unlocked))&&fold(`${i.label} ${THEMES.find(t=>t.id===i.theme)?.label??''}`).includes(fold(search))),[tab,unlocked,theme,filter,search]);
  const switchTab=(next:Tab)=>{setTab(next);setTheme('');setFilter('all');setSearch('');setNotice('');};
  const close=()=>{dialog.current?.close();setSelected(undefined);setSelectedOffer('');setNotice('');checkout.reset();};
  const open=(item:Cosmetic)=>{setSelected(item);setAnim(v=>v+1);};
  const requireLogin=()=>{close();setLogin(true);};
  const loginForPix=()=>{if(guest){close();void authClient.signOut().then(()=>setLogin(true));}else requireLogin();};
  const equip=async (item:Cosmetic)=>{
    if(!usable(item,unlocked)||noticeLock.current)return;
    if(item.kind==='emote'){const next=toggleWheel(item.id,account);setWheel(next);playEffect('equip');setNotice(next.includes(item.id)?'Adicionado à roda de emotes.':'Removido da roda de emotes.');return;}
    if(!account){requireLogin();return;}
    noticeLock.current=true;setBusy(true);setNotice('');
    try{const current=splitAvatar((await socialApi.me()).avatar);const value=item.kind==='portrait'?joinAvatar(item.id,current.frame):joinAvatar(current.portrait,item.id);
      await socialApi.publish({avatar:value});setAvatar(value);void cache.invalidateQueries();setNotice('Equipado no seu perfil público.');playEffect('equip');
    }catch(e){setNotice(detail(e,'Não foi possível equipar.'));}finally{noticeLock.current=false;setBusy(false);}
  };
  if(login)return <AuthPanel purpose="cosmetics" onBack={()=>setLogin(false)}/>;
  const picked=selected?THEMES.find(t=>t.id===selected.theme):null;
  const offerItems=offer?COSMETICS.filter(item=>offer.themes.includes(item.theme)):[];
  const overlap=offer?.themes.some(t=>unlocked.includes(t));
  const complete=offer?.themes.every(t=>unlocked.includes(t));
  return <main className="cos-screen" aria-label="Arsenal de Identidade">
    <header className="cos-head"><button onClick={onBack}>‹ VOLTAR</button><span>MECHA CHAMPIONS / BAZAR</span><b>26</b></header>
    <div className="cos-scroll" ref={grid}>
      <section className="cos-hero"><div><small>TERMINAL DE CUSTOMIZAÇÃO</small><h1>Arsenal de<br/><em>Identidade.</em></h1><p>Marque presença na arena. Escolha como seu piloto aparece antes, durante e depois da partida.</p></div><div className="cos-hero-art" aria-hidden="true"><i/><i/><i/><img src="/portraits/astrafox_face.png" alt=""/><span>✦</span></div></section>
      <div className="cos-metrics"><div><b>{EMOTES.length}</b><small>REAÇÕES</small></div><div><b>24</b><small>RETRATOS</small></div><div><b>{OFFERS.length}</b><small>OFERTAS</small></div><div><b>{wheel.length}/8</b><small>NA RODA</small></div></div>
      <nav className="cos-tabs" aria-label="Catálogo cosmético">{tabs.map(([value,label])=><button key={value} aria-pressed={tab===value} onClick={()=>switchTab(value)}>{label}</button>)}</nav>
      {tab==='offers'?<>
        <div className="cos-section"><small>COLEÇÕES PREMIUM</small><h2>Escolha sua assinatura visual.</h2><p>Compras únicas em reais. Nada aleatório, sem assinatura e sem vantagem na arena.</p></div>
        <div className="cos-callout">{mode==='sandbox'?'Pix de teste pelo Mercado Pago. Não pague com dinheiro real.':mode==='live'?'Pague com Pix pelo Mercado Pago.':'Pix pelo Mercado Pago. Entre para consultar a disponibilidade.'}{(!user||guest)&&<> <button onClick={loginForPix}>ENTRAR COM CONTA</button></>}{activeOffer&&<>{' '}<button onClick={()=>setSelectedOffer(activeOffer)}>RETOMAR PEDIDO</button></>}</div>
        <div className="cos-offers">{[...OFFERS.slice(10),...OFFERS.slice(0,10)].map(p=>{const first=COSMETICS.find(item=>item.theme===p.themes[0]&&item.kind==='portrait')!; const all=p.themes.every(t=>unlocked.includes(t));return <button className="cos-offer" data-featured={p.themes.length>1} key={p.id} style={css(first.color)} onClick={()=>setSelectedOffer(p.id)}><CosmeticArt item={first} size={62}/><span><small>{p.themes.length>1?`PACOTE · ${p.themes.length*12} ITENS`:'COLEÇÃO · 12 ITENS'}</small><strong>{p.label}</strong><span>{p.desc}</span></span><b>{all?'ADQUIRIDO':money(p.cents)} <small aria-hidden>↗</small></b></button>})}</div>
      </>:<>
        <div className="cos-filters"><input type="search" aria-label="Buscar cosmético" placeholder="Buscar por nome…" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Coleção" value={theme} onChange={e=>setTheme(e.target.value)}><option value="">Todas as séries</option>{THEMES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select>{tab!=='closet'&&<select aria-label="Acesso" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Todos os acessos</option><option value="ready">Disponíveis para uso</option><option value="premium">Premium bloqueados</option></select>}</div>
        {tab==='closet'&&<div className="cos-callout">Itens prontos para usar. Os favoritos da roda são salvos neste aparelho por conta. {!user?'Entre para equipar um retrato ou moldura no perfil.':inventory.isError?'Não foi possível verificar compras; os itens grátis continuam disponíveis.':''}</div>}
        <p className="cos-count">{rows.length} {rows.length===1?'ITEM':'ITENS'}</p>
        <div className="cos-grid">{rows.map(item=><button key={item.id} style={css(item.color)} onClick={()=>open(item)} aria-label={`Ver ${item.label}`}><CosmeticArt item={item} size={56}/><strong>{item.label}</strong><small>{wheel.includes(item.id)?'NA RODA':usable(item,unlocked)?ownedLabel(item):'PREMIUM'}</small></button>)}</div>
        {!rows.length&&<p className="cos-callout">Nenhum cosmético encontrado com esses filtros.</p>}
      </>}
      <footer className="cos-foot">Ouro e suprimentos continuam no balcão principal.</footer>
    </div>
    {(selected||offer)&&<dialog className="cos-dialog" ref={dialog} onCancel={e=>{e.preventDefault();if(!busy&&!checkout.isPending)close();}} aria-label={selected?.label??offer?.label}>
      <header><small>{selected?`${kindLabel[selected.kind]} / ${picked?.label}`:'OFERTA / PAGAMENTO ÚNICO'}</small><button onClick={close} disabled={busy||checkout.isPending}>FECHAR</button></header>
      {selected&&<><div className="cos-stage" style={css(selected.color)}>{selected.kind==='frame'?<PilotAvatar key={anim} value={joinAvatar(splitAvatar(avatar).portrait||`cp_${selected.theme}_a`,selected.id)} name="Prévia" size={108}/>:<CosmeticArt key={anim} item={selected} size={108} animate/>}</div><h2>{selected.label}</h2><p>{selected.kind==='emote'?'Aparece como um balão nas partidas online.':selected.kind==='portrait'?'Use o retrato no cartão público da Rede Social.':'A moldura aparece ao redor do seu avatar no perfil público.'}</p><div className="cos-dialog-actions">{selected.motion&&<button onClick={()=>{setAnim(v=>v+1);playEffect('emote');}}>REPETIR EFEITO</button>}{usable(selected,unlocked)?<button className="cos-primary" disabled={busy} onClick={()=>void equip(selected)}>{selected.kind==='emote'?(wheel.includes(selected.id)?'REMOVER DA RODA':'FAVORITAR NA RODA'):'EQUIPAR NO PERFIL'}</button>:<button className="cos-primary" onClick={()=>{setSelected(undefined);setSelectedOffer(`mc_${selected.theme}`);}}>VER COLEÇÃO</button>}</div>{notice&&<p role="status">{notice}</p>}</>}
      {offer&&<><h2>{offer.label}</h2><p>{offer.desc}</p><div className="cos-price"><strong>{money(offer.cents)}</strong><span>PAGAMENTO ÚNICO<br/>SEM RENOVAÇÃO</span></div><ul className="cos-includes" aria-label="Itens incluídos">{offerItems.map(item=><li key={item.id}><CosmeticArt item={item} size={28}/>{item.label}</li>)}</ul>
        {currentPayment?<CosmeticPix key={currentPayment.id} payment={currentPayment} error={payment.isError}/>:complete?<p role="status">Você já possui esta coleção.</p>:overlap?<p>Você já tem parte deste pacote. Para não pagar duas vezes, compre as coleções restantes separadamente.</p>:!account||guest?<button className="cos-primary" onClick={loginForPix}>ENTRAR COM CONTA</button>:!mode||inventory.isError?<p role="status">{inventory.isPending?'Consultando disponibilidade do Pix…':'O Pix está indisponível no momento.'}</p>:activeOffer&&activeOffer!==offer.id?<button onClick={()=>setSelectedOffer(activeOffer)}>RETOMAR PEDIDO</button>:<button className="cos-primary" disabled={checkout.isPending} onClick={()=>checkout.mutate({id:offer.id,account},{onSettled:()=>void inventory.refetch()})}>{checkout.isPending?'GERANDO PIX…':activeOffer===offer.id?'REABRIR PIX':mode==='sandbox'?'GERAR PIX DE TESTE':'GERAR PIX'}</button>}
        {checkout.isError&&<p role="alert">{detail(checkout.error,'Não foi possível abrir o Pix.')}</p>}
      </>}
    </dialog>}
  </main>;
}
