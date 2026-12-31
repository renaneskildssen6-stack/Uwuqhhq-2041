# Task
- Fonte clonada, catálogo de 291 personagens fixos: 256 comuns, 27 míticos, 8 NPCs.
- Aprovação: gerar todos de uma vez; galeria escura simples sem template, PNG individual/folhas/ZIP.
- FLUX Turbo Edit falhou em identidade e grade, descartado; 6 novas folhas geradas via GPT Image Flare 2k.
- Final: extrair retratos quadrados somente das ilustrações novas, nunca dos sprites-fonte; montar folhas 10×5 e última 41.
- Implementar galeria estática React, iniciar servidor; compilação obrigatória, sem suíte de testes.
- Não prometer fidelidade perfeita: variações de IA são esperadas.
- Revisão 2 aprovada: só rostos em close, mantendo pixel art, todas as folhas de uma vez.
- 6 folhas redesenhadas via Sunburst; novos PNGs/folhas/ZIPs substituídos, manifesto versão 2 e URL de retratos com cache bust.
- Nova coleção aprovada: 291 bustos anime pixel art da barriga para cima, 20 por folha, todas de uma vez; preservar rostos.
- 15 gerações concluídas via Sunburst 2k. Folha 02 inicialmente bloqueada por créditos, concluída após Continue.
- 291 PNGs 200×250 e 15 folhas 1000×1000; última com 11, distribuição esparsa normalizada. ZIP próprio e ZIPs por lote.
- Site atualizado com alternância Bustos/Rostos, folha e downloads por coleção, bustos sem recorte CSS.
- Drones aprovados: um por robô, 291, todas as 6 folhas em pixel art anime, nomes e efeitos sugeridos sem implementação.
- Primeiro lote rejeitado por parecer miniaturas; segunda versão gerada com referências SOMENTE de paleta, fuselagens/rotores/sensores, sem anatomia humanoide.
- 291 PNGs 160×160, 6 folhas 1600×800, JSON nomes/donos/papéis/efeitos e ZIP próprio. 10 arquétipos de suporte, números conceituais, não balanceados.
- Terceira aba Drones integrada; nomes/donos nos cards, efeitos e referência do dono no modal. Rostos e bustos preservados.
- Integração local no app gerenciado: jogo em `/`, galeria em `/galeria`, arquivo de 600 sprites em `/assets`; save anterior e PvP mantidos. O usuário dispensou GitHub.
- Drones 241–291 regenerados em folhas menores e reenquadrados. 873 PNGs antigos receberam alfa por segmentação automática; 600 sprites novos em PNG RGBA e folhas sólidas/translúcidas. Revisão visual mostra possíveis imperfeições em alguns bustos/recortes gerados por IA.
- Drones com construção, vínculo, melhoria e suporte limitado no combate offline/mineração; conceitos antigos da galeria não correspondem integralmente às mecânicas atuais. ZIP conjunto 1.473 PNGs em `/downloads/todos-transparentes.zip`.
- Casa-laboratório panorâmica construída e conectada à entrada do jogo, com caminhada, câmera, estações e saída/retorno à cidade. Forja real é principal interação, respeita desbloqueio existente. Verificar preview final e build antes da entrega.

## Expansão — 25/10/2026
- Casa: aceleração, corrida, pulo duplo, plataformas, controles de exploração, troca de robô e animações de heroSheet. Núcleo privado só na casa: escanear chassis, analisar amostras, fabricar scanner/projetor por 60s e selecionar iluminação. Biometria, análise, reserva de projeto e coleta de projeto terminado verificadas em navegador.
- Cidade: segundo eixo contínuo de chão, atalhos de faixa, comércio frontal e praça traseira. S/↓ vai à frente, I vai atrás; W/↑ mantém pulo. NPCs Lyra/Nara, supermercado com preço real antes da compra e museu mineral com doação única. Construção continua sendo acesso aos sistemas reais, não simulação de construção.
- Metrô: entradas com escadaria desenhada; plataforma subterrânea caminhável, corrida, pulo duplo, controles touch, trem e sete saídas gratuitas. Movimento/pulo, embarque para Mina e visitas persistidas verificados. É uma plataforma lateral pequena, não uma rede inteira de túneis exploráveis.
- Loja arcade: mercador robótico, abas, busca, filtro de saldo, quantidades e confirmação. Compra de cinco reparos debitou 600 ouro e acrescentou cinco itens. Verificada após reload.
- Mina: golpe mantido, telemetria ligada ao scanner da casa, contratos únicos, venda seletiva de brutos, elevador gratuito entre níveis abertos, três lotes em fila depois do atual, confirmação de venda total. Hold quebrou um veio; elevador sem cobrança, reserva de dois lotes, coleta única de ambos, cancelamento de venda e preservação de lingotes na venda seletiva verificados.
- Produção fracionária persiste entre ticks; cálculo puro verificou 12 unidades em 10 minutos com ticks de 5s e preenchimento da última vaga do silo. Corrigido uso errado da capacidade no painel.
- BRIEFING/PANTEÃO/retorno à casa ocultos enquanto painéis locais estiverem abertos, sem sobreposição. Sem erros de página nos dois walkthroughs.
- Arquivos de verificação em `/home/user/robot-work`: `expansion-browser-report.json`, `collection-browser-report.json` e screenshots correspondentes. Cenário de coleta simula jobs já expirados; não executa espera real de seis minutos.
- Build final com tsc e Vite passou após proteções de estado e ajustes mobile; avisos não bloqueantes de tamanho de bundle e depreciação de Node. Preview permanece na porta gerenciada 4200. Viewport de 390px verificado, troca de robô e briefing sem sobreposição.
- Galeria e downloads preservados. Recortes alpha de IA ainda podem ter imperfeições; poderes conceituais dos drones não são todos mecânicas implementadas. GitHub dispensado.
## Cidade e metrô premium (IA + assets antigos) — 2026-10-28
Feito e verificado no navegador (480×900, 390×844 com reduced-motion, 1366×768):
- Arte IA nova em `public/city-premium/` (Sunburst: skylines central/industrial + parede do metrô; Flare: atlas de 8 props + 4 texturas). Alpha dos props extraído de fundo magenta e limpo de franja; não é perfeito em todo pixel.
- Integrado em `connected-city-renderer.ts`: skylines com parallax/espelhamento e mistura por distrito, tráfego aéreo e carros do atlas antigo, texturas no plano do mundo (transform afim), laje em corte, parede IA em coordenadas de mundo, escadaria contínua calçada→plataforma, trem do atlas antigo, luz aditiva, garoa/poeira (desligadas em reduced-motion). 16 fachadas originais intactas.
- `game/connected-city.ts`: 97 props deterministas no meio-fio com colisão (portas, bocas de metrô e travessias checadas livres), estação do Portal movida para leste do prédio, distritos com mistura.
- `game/city-traffic.ts`: 16 carros flutuantes que freiam diante do robô e mantêm distância.
- `components/city-art.ts`: manifesto, pré-carga, progresso, fallback de erro, cache de padrões/brilhos.
- `connected-city.tsx`: passo físico fixo 120 Hz, pausa com aba oculta, reduced-motion em cache, véu de carregamento, banner de distrito, dicas de controle recolhem após 9 s.
- `verify-connected-city.py` passa (andar, descer, trem até Mina, subir, sem cobrança, sem erros).
Não feito: gamepad, áudio, novos NPCs andando. Hub antigo e metrô modal antigos seguem no repositório, dormentes.

## Sessão: vertical + cinematográfico (concluído)
- Batalha portrait (battle-portrait.css, battle-world portrait sizing)
- Round card, establishing shot, danger pulse, grain/vignette, cortes de tela, câmera na história, busts no hangar
- Clima dinâmico + neon na cidade
- storyArc() exibido na lista de capítulos

## Sessão: imersão + passe + missões + emotes IA
- Animação de andar (hero.ts heroPose/drawHeroPosed/poeira) em cidade, hub, mapa, casa.
- Dano: mk-hurt/flash/faíscas; morte: mk-dying (preto 1s → fade) + mk-death-boom. Verificado via playwright no /battle-test (segurar orb 2s).
- Laboratório: screens/lab-bench.tsx + lab.css (montagem por etapas, preview, stats).
- Passe de temporada (30 tiers, grátis + ELITE 3000 ouro), missões diárias (4/dia + baú), login 7 dias: game/pass.ts (localStorage mecha_pass_v1), components/pass-hub.tsx no system-dock. trackBattle em battle.tsx continueBattle.
- 12 emotes IA em public/emotes/*.png (gpt-image-2.5-flare, sheet → split).
- Página dev /ui-test?v=pass|lab (só DEV).

## Sessão: sistemas 100x + laboratório 20x
- Cidade: HUD reorganizado (system-dock por categorias, connected-city).
- Passe v2 (game/pass.ts, pass-hub, pass-reveal em portal fixo z 9999): diário, passe, missões semanais, cofre, reroll, RESGATAR TUDO.
- Laboratório: famílias/sinergias (lab-synergy.ts, set ORIGINAL +3), lab-tools (nota S-C, ordenação, filtro, nomes, rascunho mecha_lab_draft_v1, presets mecha_lab_presets_v1),
  bancada com aura/encaixe/solda/count-up/radar/diffs, LabFinal (dado de nome, presets, falta), cerimônia de construção, hangar novo. Layout 2 colunas em paisagem.
- Dev: /ui-test?v=labrich dá ouro+lingotes pro teste do lab.
- Verificado por screenshot 390x844 e 844x390: bancada, passos, final, hangar, cerimônia (retrato), reveal do passe.

## Sessão — Modo História expandido + paisagem da batalha
- Story: STORY_CHAPTERS = SAGA1(24) + SAGA2(12, story-saga2.ts) + SAGA3(12, story-saga3.ts) + CONTOS(8, story-contos.ts) = 56.
- Elenco em game/story-cast.ts (CAST/CAST_ALLIES); faixa ELENCO em components/story-cast.tsx.
- Mapa movido para screens/story-map.tsx (abas de saga, tagline, arcos); estilos em screens/story-saga.css (story.css está no limite de 500 linhas).
- Retratos: entrada com easing (sg-in-left/right) substitui steps.
- Batalha paisagem (<=500px altura): console em 2 colunas (mensagem | esferas), câmera/LOG/velocidade sobem para 40% — em battle-pace.css.
- Verificado: mapa 390x844 e 844x390, cena com retrato Capitã Juno, transição VS, turno em paisagem. tsc limpo.
- HOLD_MS=2000 mantido (pedido do usuário).

## Ranqueada online + skins IA (cont. 17)
- Ranqueada online: tabela mecha_online_ratings, api/online/ranked.ts (Elo, janela de rating crescente), aba RANQUEADA no lobby online, botão RANQUEADA ONLINE na tela de ranqueado, delta de rating no fim da partida. Testado via API (2 contas convidadas).
- Skins IA: 256 skins exclusivas (ai_<robô>), 16 temas × 16 robôs. flux-2 turbo edit repintou o quadro 0 em folhas 4x4 (/home/user/skins), transfer.py transfere a cor para os 16 quadros → public/skins/<id>.png (quantizado 96 cores, 11 MB). game/ai-skins.ts, SKIN_MAP inclui, RobotSprite aceita skin.sprite, applySkin bloqueia skin de outro robô. Tile "SKIN IA EXCLUSIVA" (150 diamantes) na tela SKINS. ui-test ?v=skins / ?v=ranked.
- Hangar: components/hangar-skin.tsx (palco com skin, cards da grade e do painel de equipe com skin, faixa SKINS para aplicar/comprar direto). ui-test ?v=hangar.

## Rodada 19
- Ranqueada agora só online (RankedScreen -> OnlineScreen rankedOnly, guest login automático). Bot após 8–20s (api/online/ranked-bot.ts), conta rating, sem rótulo IA.
- Cutscene: public/intro/intro.mp4 (15 clipes minimax h3 480p, 4s cada, 4fps, 320x180 paleta 64 cores, upscale nearest). intro-cutscene.tsx desenha o vídeo no canvas; fallback p/ animação antiga (erro/reduced-motion). Custo mídia: $3.75.

## Rodada 20
- Fix: story-map mapMove lia drag.current! dentro do updater do setState após pointerup (null.ox). Captura local.
- Fix: exploration-controls update() protege stick.current null.
- Novo components/battle-fx.tsx: 2 canvases low-res (SCALE 3), 30/24fps, cap 170/90 partículas, pausa em hidden, reduced-motion = frame estático. Ambiente por arena/clima, feixes, holofotes, lâmpadas, poças de luz, drone, sombra dinâmica com furos, faíscas/anéis/luz de impacto, fumaça de KO.
- Intensidades reduzidas após teste visual (sem estouro de brilho).
- ui-test ?v=story para smoke test (/home/user/st.py).

## Rodada 21 — Portal NEXUS (gacha) + ritmo de batalha
- BATTLE_PACE=0.5 (game/battle-pace.ts), turbo removido; gaps ≤ ~290ms.
- 59 robôs gacha (game/gacha-robots.ts, ids g_*): C20/R18/E11/L7/M3. Só catálogo (sem arte drone, fora do online).
- game/gacha.ts: taxas C55/R28/E12/L4.2/M0.8; pity 10→≥E, soft 45, 60→L/M; x1 1500 ouro/20◆, x10 13500/180◆, fragmentos; 1 grátis/dia; duplicatas → ouro+fragmentos.
- screens/gacha.tsx + gacha.css, components/gacha-card.tsx; vídeos portal 3fps; botão NEXUS no dock (orbe prismático + GRÁTIS).

## Rodada 22 — Bug online + otimização
- Bug: vs-screen reiniciava o setTimeout(onDone) a cada render (relógio do OnlineBattle a 4Hz) → VS nunca fechava, comandos ocultos. Fix: onDone em ref, effect [] .
- online-battle: TurnClock e Bubbles memoizados; send estável; tela não re-renderiza 4×/s.
- api/online/service.ts waitMatch: retry 200ms em erro transitório (ORPCError continua propagando).
- Cidade: setHud só quando valor visível muda (posição/minimapa via DOM direto); setLoading quantizado; callbacks estáveis; cache de measureText/fonte/gradiente do céu.
- CSS: grão do filme (tela cheia, mix-blend) agora via transform no compositor; anel do NEXUS gira por transform (antes @property por frame); anel do botão "usar" via transform (antes inset → layout).
- Medido (CPU 4× throttle, cidade): 11.8 fps → 41.2 fps; long tasks 23 (1361ms) → 0; RecalcStyle/Layout 117+117 → 123+43 /3s; jsxDEV saiu do perfil. Outras telas 60fps.

## Rodada 23 — Guildas e social
- Guildas com diretório, brasões, pedidos de entrada, cargos, defesa configurável e progressão.
- Guerras entre guildas (24h, três ataques por piloto, defesa registrada no pareamento), chefe semanal com HP compartilhado e duelos internos x1/x2 ao vivo.
- Chat global e de guilda, PV com não lidas, bloqueio e perfis públicos. Acesso: Cidade → Sistemas → Social.
- Drizzle/Turso atualizado; tsc web e API aprovados. As 26 RPCs protegidas devolveram 401 sem sessão. Smoke Chromium com três contas confirmou privacidade de PV, permissões do chat, entrada por aprovação, ataque de guerra, x1/x2 e dano compartilhado no chefe; sem erros no navegador. Encerramento de guerra e subida de tier do chefe não verificados de ponta a ponta.
- Telas novas usam arte existente: a renovação visual completa ficou pendente por falta de créditos de geração.
- Bundle de produção sem processamento de mídia compilou; build completo ainda estava otimizando assets na verificação. Proxy Runable confirmado servindo MECHA CHAMPIONS e a RPC protegida de guilda.

## Rodada 24 — Base Aurora
- Spawn privado com Pesquisa, Comando, Hangar, Arquivo e saída para a cidade; consoles duplicados saíram da casa. Circuito de seis núcleos grava progresso parcial e paga 300 ouro uma vez.
- Véspera: sete setores, carta topográfica interativa, seis registros, sinal, posto de recarga, travas de motor e blindagem, salvamento e resgate.
- Chromium percorreu os seis registros, testou travas, melhorias, recarga, sinal, resgate, retomada e volta à cidade. Fixture confirmou pagamento único do circuito.

## Rodada 25 — Fronteira Galáctica
- Hangar com nave e piso em perspectiva 3D via CSS, resposta ao cursor, acabamento visual por equipamento e alternativa estática para movimento reduzido. Nova Bolsa física, novo atlas, catálogo privativo filtrável e pesquisa orbital combinando dados de duas fontes.
- Seis destinos adicionais, 20 setores por expedição variável, quatro janelas climáticas, perfis regionais, névoa cartográfica, checagem de alcance, mineração, ruínas, depósitos e recordes em cada destino. Patente e quatro trilhas de equipamento (teto 12 cada) regem a progressão.
- Mercado PvE no save: cinco mercadorias, sete entrepostos, lotes com impacto no preço, radar de fretes, contratos e marcos semanais. Não usa moeda da cidade nem mercado compartilhado ou PvP.
- Build completo e checagens TypeScript aprovados. Chromium confirmou CSS 3D responsivo, viagem, recarga de página, armazém, compra/venda, contrato, oficina, pesquisa e atlas. Fixture verificou exploração avançada, bônus de cartografia, resgate, validade de preços e virada semanal. A duração de longo prazo não foi medida.

## Rodada 26 — Arsenal de Identidade
- Catálogo com 108 reações animadas novas (120 no total), 24 retratos, 12 molduras e roda de oito favoritos por conta/dispositivo. Acessível pelo título e pela loja; visuais no perfil e reações na arena online.
- Cadastradas 13 ofertas no Autumn de teste: dez séries e três pacotes de compra única. A cotação do provedor confirmou USD; checkout permanece desabilitado na interface e no servidor. Nenhuma transação concluída ou cobrança real testada. Instruções para BRL em `packages/web/README.md`.
- 48 loops e cinco efeitos de áudio, com volumes independentes e mudo persistente. FFmpeg validou todos os áudios.
- Build e verificações TypeScript passaram. Chromium a 320 e 390 px confirmou catálogo, 36 itens no pacote de teste, animação, filtros, favoritos, troca de música e mixagem persistente. Conta nova equipou retrato e moldura grátis; duelo recebeu emote grátis e rejeitou emote premium sem compra. A API também recusou retrato premium e checkout, e as rotas protegidas retornaram 401 sem sessão.

## Rodada 27 — Pix Mercado Pago
- Decisão do usuário: Pix pelo Mercado Pago, repasse feito manualmente pelo titular no app para o Nubank.
- Credencial de teste verificada: identidade brasileira e Pix BRL pendente, em modo de teste, com QR retornado (HTTP 201). Ativação real requer credenciais live e verificação do recebimento e webhook.
- Checkout integrado ao Arsenal com QR, Pix Copia e Cola, consulta e recuperação de pendência. Banco atualizado; validação TypeScript, build e diff check passaram. Prévia HTTP 200 na porta gerenciada 4200.
- Chromium autenticado verificou QR real do sandbox, estado pendente sem liberar itens e isolamento entre contas; rotas privadas retornaram 401 sem sessão. Fixture local simulou aprovação e estorno e verificou liberação, revogação e rejeição de valor/conta/ambiente incorretos. Nenhum pagamento liquidado ou recebido.

## Rodada 28 — Arte IA e migração de pagamentos
- 108 ilustrações de reação adicionadas ao Arsenal e às reações online; 12 clássicos preservados. Nove novos sprites de efeitos de combate, com fila limitada e desativados sob movimento reduzido.
- Checkout Pix fechado para novos pedidos, mantendo consulta, webhook e inventário dos pedidos anteriores. Cartão pela Stripe ainda não integrado; falta configuração Autumn de produção vinculada à Stripe, em BRL. Nenhuma cobrança real.
- Build completo aprovado. Chromium em produção local confirmou catálogo de 120 reações, PNG animado e 401 nas três RPCs cosméticas sem sessão. Prévia autenticada em 320 px confirmou bloqueio do checkout e acesso aos itens grátis. Duelo de teste carregou nove sprites e desenhou efeito de ação; com movimento reduzido, não carregou nem desenhou os novos sprites.
- O domínio público ainda entregou `<title>Web</title>`; as mudanças foram verificadas na prévia do jogo, não no domínio publicado.

## Retorno ao Pix — Mercado Pago
- Restaurei checkout, QR, Copia e Cola, consulta e retomada no Arsenal. Build, TypeScript, teste de navegador com QR retornado pelo sandbox e fixture de aprovação/estorno passaram; as três RPCs continuam 401 sem sessão.
- Consulta somente leitura com a credencial de produção confirmou conta brasileira e método Pix ativo. `MP_PIX_MODE` continua `sandbox`: faltam assinatura do webhook e ID recebedor confirmado para produção. O domínio público ainda devolve a página do template, com 404 no webhook. Nenhuma cobrança real foi criada ou liquidada.
