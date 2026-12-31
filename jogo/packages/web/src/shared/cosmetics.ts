const CLASSICS = [
  { id: "hi", label: "OLÁ", glyph: "👋" },
  { id: "gg", label: "GG", glyph: "🤝" },
  { id: "lol", label: "HAHA", glyph: "😂" },
  { id: "wow", label: "UAU", glyph: "😮" },
  { id: "think", label: "HMM", glyph: "🤔" },
  { id: "thumbs", label: "BOA", glyph: "👍" },
  { id: "fire", label: "EM CHAMAS", glyph: "🔥" },
  { id: "angry", label: "GRR", glyph: "😠" },
  { id: "cry", label: "NÃÃO", glyph: "😭" },
  { id: "sorry", label: "FOI MAL", glyph: "🙏" },
  { id: "taunt", label: "VEM!", glyph: "😏" },
  { id: "love", label: "S2", glyph: "💖" },
] as const;

const series = [
  ['signal','Primeira Luz','#63efff','aurorion','aurorafin','pulse','⚡ Sinal|👀 Avistado|📡 Na escuta|🛡️ Cobertura|🚦 Liberado|🎯 Na mira|✅ Confirmado|🌅 Alvorada|🫡 Em posição'],
  ['salvage','Ferro-Velho','#ffc178','boilerbrute','bastionox','shake','🔧 Ajuste fino|🪫 Sem bateria|🧲 Gruda aqui|🔩 Peça solta|🤖 Bip bop|⚙️ Girando|🛠️ Remendo|🧰 Caixa de truques|🗜️ Aperta mais'],
  ['nova','Esquadrão Nova','#ff8adc','astrafox','artemyst','orbit','🦊 Raposa astral|🌟 Supernova|💫 Rodopio|🌌 Fora da galáxia|🔭 De olho|🛸 Visita orbital|🌙 Noite de patrulha|✨ Cintilante|🪐 Fora de órbita'],
  ['ember','Forja Ígnea','#ff7954','ashenhound','blastfurnace','flare','🌋 Vulcão|☄️ Meteoro|💥 Estouro|♨️ Superaquecido|🧨 Pavio curto|🌶️ Picante|🐲 Bafo de dragão|🪦 Virou cinzas|☀️ Fornalha'],
  ['frost','Frota Boreal','#9ed6ff','boreaxe','aetherbell','drift','🧊 Congelado|❄️ Nevasca|⛄ Boneco de gelo|🥶 Frio na espinha|🐧 Escorreguei|🏔️ Pico boreal|🌨️ Alerta de geada|🦭 Mergulho polar|🥽 Visor embaçado'],
  ['reef','Abismo Atlante','#56ffbf','abyssalord','aquabastion','drift','🐙 Abraço de polvo|🌊 Onda gigante|🦀 Passo lateral|🐋 Eco profundo|🫧 Bolhas|⚓ Ancorado|🪼 Choque de medusa|🐚 Escuta do mar|🦈 Predador'],
  ['royal','Ordem Dourada','#ffe172','aurumtitan','brasslion','flare','👑 Coroado|🦁 Rugido real|🏆 Troféu|💎 Lapidado|⚖️ Veredito|🦅 Brasão|🥇 Primeiro lugar|📜 Decreto|🔔 Toque real'],
  ['glitch','Circuito Fantasma','#c099ff','chronofracture','chronowake','shake','👾 Glitch|🕹️ Joga de novo|💾 Salvando|⌛ Travou|🔋 Voltou|📟 Pager|👻 Fantasma|🚧 Em manutenção|🧿 Não foi bug'],
  ['toxic','Jardim Tóxico','#b1fa55','acidbloom','bogmire','pulse','🍄 Esporos|☣️ Contaminado|🐸 Pulo anfíbio|🧪 Experimento|🦠 Mutação|🪴 Germinou|🦂 Ferrão|🦎 Camuflado|🕸️ Armadilha'],
  ['revenant','Protocolo Espectral','#ff8297','ashenrevenant','bonemarshal','orbit','💀 Último aviso|🦴 Só o esqueleto|🕯️ Vigília|🦇 Sombra|🕷️ Espreitador|🔮 Presságio|🐺 Uivo|🩻 Raio X|🧛 Meia-noite'],
  ['desert','Patrulha Duna','#f4b07a','aridfang','basaltgore','shake','🏜️ Tempestade de areia|🐪 Longa marcha|🥾 Botas na areia|🧭 Perdi o norte|🌵 Espinhos|🪨 Rocha viva|🌪️ Redemoinho|🏕️ Acampamento|🌄 Horizonte'],
  ['circus','Circo Mecânico','#ffa9a1','boltbunny','cathedron','flare','🎪 Picadeiro|🤹 Malabarismo|🎩 Truque de mestre|🎆 Final em grande|🥁 Tambor|🤡 Foi de propósito|🎟️ Lugar na frente|🎈 Quase voei|🎉 Confete'],
] as const;

export type Motion = typeof series[number][5];
export type Cosmetic = { id:string; theme:string; label:string; color:string; motion?:Motion; glyph?:string; robot?:string; kind:'emote'|'portrait'|'frame'; legacy?:boolean };
export const THEMES = series.map(([id,label,color,,,,]) => ({ id,label,color }));
export const FREE_THEMES = ['signal','salvage'];
export const COSMETICS: Cosmetic[] = [
  ...CLASSICS.map(e=>({...e, kind:'emote' as const, theme:'signal', color:'#63efff', legacy:true})),
  ...series.flatMap(([theme,label,color,a,b,motion,emotes]): Cosmetic[] => [
    ...emotes.split('|').map((line,i)=>{ const at=line.indexOf(' '); return {id:`e_${theme}_${i+1}`,theme,label:line.slice(at+1),glyph:line.slice(0,at),color,motion,kind:'emote' as const}; }),
    {id:`cp_${theme}_a`,theme,label:`${label} · Comandante`,robot:a,color,kind:'portrait'},
    {id:`cp_${theme}_b`,theme,label:`${label} · Batedor`,robot:b,color,kind:'portrait'},
    {id:`cf_${theme}`,theme,label:`Moldura ${label}`,color,motion,kind:'frame'},
  ]),
];
export const itemOf = (id:string) => COSMETICS.find(item=>item.id===id);
export const usable = (item:Cosmetic, unlocked:readonly string[] = []) => FREE_THEMES.includes(item.theme) || unlocked.includes(item.theme);
export const EMOTES = COSMETICS.filter(item=>item.kind==='emote');
export type Offer = { id:string; label:string; desc:string; cents:number; themes:readonly string[] };
export const OFFERS:Offer[] = [
  ...THEMES.slice(2).map(({id,label}):Offer=>({id:`mc_${id}`,label,desc:'9 reações animadas, 2 retratos e 1 moldura.',cents:990,themes:[id]})),
  {id:'mc_frontier',label:'Expedição Cósmica',desc:'Esquadrão Nova, Frota Boreal e Abismo Atlante.',cents:1990,themes:['nova','frost','reef']},
  {id:'mc_hazard',label:'Operação Zona Quente',desc:'Forja Ígnea, Jardim Tóxico e Patrulha Duna.',cents:1990,themes:['ember','toxic','desert']},
  {id:'mc_champions',label:'Legado dos Campeões',desc:'Ordem Dourada, Circuito Fantasma, Protocolo Espectral e Circo Mecânico.',cents:3490,themes:['royal','glitch','revenant','circus']},
];
export const offerOf=(id:string)=>OFFERS.find(offer=>offer.id===id);
export const money=(cents:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
export const themesOf=(ids:readonly string[])=>[...new Set(ids.flatMap(id=>offerOf(id)?.themes??[]))];
export const splitAvatar=(value:string)=>{const [portrait='',frame='']=value.split('~');return {portrait,frame};};
export const joinAvatar=(portrait:string,frame:string)=>frame?`${portrait}~${frame}`:portrait;
