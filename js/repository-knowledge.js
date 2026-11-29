/* GameForge v0.8: referências de repositórios inspecionados, cache offline. */
(function(root){'use strict';
  const rows=[{"id":"character-facing","repository":"jogoiarexx-blip/Madruga-Survival","path":"src/characters/player-facing.js","url":"https://github.com/jogoiarexx-blip/Madruga-Survival/blob/main/src/characters/player-facing.js","category":"Animação","title":"Direção do personagem independente do controle da câmera","summary":"Separa a orientação visual do personagem da transformação WASD relativa à câmera. Usa menor arco angular e suavização temporal.","guidance":"Calcular o deslocamento em coordenadas de mundo; atualizar yaw visual a partir da velocidade real; ataque/olhar manual podem ter prioridade. Não inverter WASD ao girar a malha.","verify":"Testar W/A/S/D, diagonal, ré, ataque e yaw em +/-π.","keywords":"personagem andando de re direção invertida camera yaw controle wasd animacao giro virar costas frente movimentacao ataque","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"goblin-foot-plant","repository":"jogoiarexx-blip/Madruga-Survival","path":"src/characters/goblin-foot-plant.js","url":"https://github.com/jogoiarexx-blip/Madruga-Survival/blob/main/src/characters/goblin-foot-plant.js","category":"Animação","title":"Contato do pé com terreno em rig Mixamo","summary":"Aplica pesos por fase de passada e âncoras dos pés ao terreno, com limites de rotação, deslocamento e reset do contato por clipe.","guidance":"Buscar ossos do esqueleto, obter altura real do chão, misturar correção IK CCD limitada e não modificar animação de morte/ataque. Desativar se os ossos estiverem ausentes.","verify":"Capturar frames do ciclo Walk/Run; avaliar penetração, escorregamento, subida e transições.","keywords":"pe atravessa chao escorrega walk run foot sliding foot plant ik ccd mixamo ossos joelho quadril animacao rig altura","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"zombie-foot-plant","repository":"jogoiarexx-blip/Madruga-Survival","path":"src/characters/zombie-foot-plant.js","url":"https://github.com/jogoiarexx-blip/Madruga-Survival/blob/main/src/characters/zombie-foot-plant.js","category":"Animação","title":"Fixação de pés de zumbis com orçamento","summary":"Aplica IK CCD leve e levanta o root para minimizar penetração, com ação limitada a inimigos próximos.","guidance":"Aplicar somente no alcance da câmera; limitar ângulos e alcance; detectar o clipe; manter ajustes opcionais e reversíveis.","verify":"Testar pausa, mudança de clipe, subida, ataque, idle e presença de ossos.","keywords":"zumbi pé atravessando terreno foot plant ik inimigo perto deformado sliding fps personagem animacao","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"retarget-quaternion","repository":"jogoiarexx-blip/Crisis-no-vale","path":"js/animation-retarget.mjs","url":"https://github.com/jogoiarexx-blip/Crisis-no-vale/blob/main/js/animation-retarget.mjs","category":"Animação","title":"Retargeting de animação entre poses de repouso","summary":"Converte quaternions locais entre rests de origem e destino. Substitui canais rotacionais compartilhados, mantendo demais tracks e duração.","guidance":"Mapear ossos e rest poses; normalizar quaternions; validar tamanhos das trilhas; não copiar indiscriminadamente translações nem escalas.","verify":"Testar pose T, bone names, clipe Walk, hierarquia e transições.","keywords":"retarget rig animacao glb gltf t pose mixamo ossos quat quaternion caminhada skeleton transferir animacoes","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"bone-aliases","repository":"jogoiarexx-blip/Hulk-Smash","path":"src/rig-map.mjs","url":"https://github.com/jogoiarexx-blip/Hulk-Smash/blob/main/src/rig-map.mjs","category":"Personagens 3D","title":"Normalização de nomes de ossos GLTF","summary":"Resolve aliases para ossos com nomes sanitizados pelo GLTFLoader e denuncia ossos obrigatórios ausentes.","guidance":"Normalizar prefixos Mixamo e sufixos numéricos; montar mapa anatômico; impedir animação incompleta sem reporte de ossos faltantes.","verify":"Testar GLB com nomes alternativos, omissão de Head/Hips e hierarquias.","keywords":"glb rig ossos bone skeleton personagem malha t pose animationmixamo nomes exportacao deformado animacao","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"loop-fixed-step","repository":"jogoiarexx-blip/Operacao-eden","path":"src/core/GameLoop.js","url":"https://github.com/jogoiarexx-blip/Operacao-eden/blob/main/src/core/GameLoop.js","category":"Arquitetura","title":"Game loop fixo e pausa sem acumular tempo","summary":"Loop único com passo de 1/60 s, limite de substeps, renderização interpolada e proteção contra rAF duplicado.","guidance":"Separar step(dt) de render(alpha); bloquear simulação durante pausa; limitar grandes saltos temporais quando a aba retoma.","verify":"Testar pausa, retomada, aba em segundo plano, frame instável e dupla inicialização.","keywords":"game loop fps passo fixo fixed timestep update render pausa menu travamento desempenho simulacao requestanimationframe","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"door-safe-room","repository":"jogoiarexx-blip/Operacao-eden","path":"tests/safe-room-doors.test.js","url":"https://github.com/jogoiarexx-blip/Operacao-eden/blob/main/tests/safe-room-doors.test.js","category":"Mundo","title":"Portas de safe room sem colisores extras","summary":"Teste de portas internas: abertura por proximidade e condições dos obstáculos, sem criar colisores indevidos.","guidance":"Manter grafo de portas coerente e separar elementos visuais de colisores; preservar obstáculos exigidos pela progressão.","verify":"Testar abertura, bloqueio por caixas, saída/entrada, portas recíprocas e número de colisores.","keywords":"porta sala segura safe room transicao cenario sala salvar colisao bloqueado nao abre cutscene","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"door-graph","repository":"jogoiarexx-blip/Crisis-no-vale","path":"js/door-safety.mjs","url":"https://github.com/jogoiarexx-blip/Crisis-no-vale/blob/main/js/door-safety.mjs","category":"Mundo","title":"Verificação do grafo de portas e chegada segura","summary":"Valida portas recíprocas entre áreas e procura coordenada de chegada sem colisão com paredes e objetos.","guidance":"Checar ID duplicado, lado, área-alvo e retorno; procurar spawn livre com raio do jogador e múltiplas margens.","verify":"Testar teleporte de ida/volta, loops, jogador preso em parede e porta sem retorno.","keywords":"porta teleporte volta fase backtracking colisao sala destino bug spawn corredor checkpoint passagem","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"gpu-resource-dispose","repository":"jogoiarexx-blip/Driver-2-Three-js","path":"js/engine/gpu-resources.js","url":"https://github.com/jogoiarexx-blip/Driver-2-Three-js/blob/main/js/engine/gpu-resources.js","category":"Performance","title":"Liberação de recursos WebGL sem destruir assets compartilhados","summary":"Acompanha posse de geometrias, materiais e texturas clonadas de GLB; preserva recursos compartilhados em cache.","guidance":"Distinguir geometria/material de instância e asset compartilhado; descartar recursos próprios só quando objeto for removido.","verify":"Criar/remover carros repetidamente e medir memória GPU e objetos corrompidos.","keywords":"memoria gpu dispose memory leak three glb travamento clones instancing cache texturas desempenho carros","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"visibility-budget","repository":"jogoiarexx-blip/Asas-de-Brumaria","path":"src/world/VisibilityBudget.js","url":"https://github.com/jogoiarexx-blip/Asas-de-Brumaria/blob/main/src/world/VisibilityBudget.js","category":"Performance","title":"LOD decorativo baseado em distância e altitude","summary":"Define raio de visibilidade com histerese e altera apenas folhagens/grama decorativas, sem afetar terreno, missões ou colisores.","guidance":"Desabilitar geometria visual distante, mas nunca removê-la da lógica de gameplay; usar histerese para impedir piscar nas bordas.","verify":"Sobrevoar borda de chunks e comparar popping, FPS e permanência dos colisores.","keywords":"lod culling ilha floresta mundo aberto vegetacao relva distancia render draw calls otimizar fps desempenho chunks","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"adaptive-graphics","repository":"jogoiarexx-blip/Asas-de-Brumaria","path":"src/systems/GraphicsQuality.js","url":"https://github.com/jogoiarexx-blip/Asas-de-Brumaria/blob/main/src/systems/GraphicsQuality.js","category":"Performance","title":"Qualidade gráfica adaptativa para PC e celular","summary":"Ajusta pixel ratio, sombras e preset com amostras de FPS; protege dispositivos móveis contra custo gráfico excessivo.","guidance":"Expor opções manual/auto; aplicar limites de DPR; suavizar mudanças com cooldown; não degradar dados do save ou física.","verify":"Medir FPS por hardware e verificar estabilidade em resolução alta/baixa e pausa.","keywords":"otimização celular android mobile grafico fps dpr pixelratio qualidade sombra adaptativa desempenho travamento","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"shader-warmup","repository":"jogoiarexx-blip/Asas-de-Brumaria","path":"src/systems/GraphicsWarmupPlan.js","url":"https://github.com/jogoiarexx-blip/Asas-de-Brumaria/blob/main/src/systems/GraphicsWarmupPlan.js","category":"Performance","title":"Preaquecimento de shaders e texturas por variantes","summary":"Descobre combinações de malha/material/textura inclusive em inimigos ocultos, remove duplicatas e divide aquecimento em lotes.","guidance":"Preparar shaders por variantes de skin/instância/cor antes de combate; fatiar lotes para evitar travamento em loading.","verify":"Comparar spikes de frame na primeira aparição dos inimigos antes/depois.","keywords":"shader stutter precompilar congelamento lag webgl warmup loading texture materiais animacao fps","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"forest-webp","repository":"jogoiarexx-blip/Madruga-Survival","path":"src/world/forest-billboards.js","url":"https://github.com/jogoiarexx-blip/Madruga-Survival/blob/main/src/world/forest-billboards.js","category":"Performance","title":"Impostores WebP em oito ângulos com escala por alfa","summary":"Sprites de árvores seguem oito vistas e limites alfa reais, evitando plantas deslocadas ou variação de escala.","guidance":"Pré-carregar e reutilizar texturas; selecionar vista pela posição da câmera e alinhar piso/silhueta com GLB; evitar canvas por frame.","verify":"Girar ao redor da árvore, comparar silhueta/altura e conferir consumo de memória.","keywords":"webp arvore low poly planta textura lod impostor billboard sprite piscando distancia objeto fundo otimização","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"vehicle-physics","repository":"jogoiarexx-blip/Driver-2-Three-js","path":"js/physics/arcade-dynamics.js","url":"https://github.com/jogoiarexx-blip/Driver-2-Three-js/blob/main/js/physics/arcade-dynamics.js","category":"Veículos","title":"Física arcade independente do renderizador","summary":"Componente de aceleração, direção, deriva lateral, massa e resposta de colisão independente da cena Three.js.","guidance":"Separar integração de física do render; limitar dt; definir parâmetros por categoria de veículo; testar frente/ré e curvas.","verify":"Executar testes determinísticos de frenagem, colisão, derrapagem e transferência de impulso.","keywords":"caminhao carro moto veiculo corrida direcao acelerar drift colisao massa fisica velocidade gamepad volante","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"horn-shop","repository":"jogoiarexx-blip/Carga-pesada","path":"source/src/horn-shop.mjs","url":"https://github.com/jogoiarexx-blip/Carga-pesada/blob/main/source/src/horn-shop.mjs","category":"Oficina","title":"Catálogo de buzinas com comprar, equipar e prévia","summary":"Mantém catálogo de itens separado da interface; compra permanente por caminhão e equipar item já adquirido sem pagar de novo.","guidance":"Validar compra/posse/seleção e saldo; exibir loja acessível em telas pequenas; usar prévia sonora independente da compra.","verify":"Testar compra repetida, saldo negativo, troca de caminhão, controles mobile e abertura da loja.","keywords":"caminhão oficina buzinas horn shop comprar loja garagem equipar audio moedas progresso menu","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"engine-upgrades","repository":"jogoiarexx-blip/Carga-pesada","path":"source/src/engine-tuning.mjs","url":"https://github.com/jogoiarexx-blip/Carga-pesada/blob/main/source/src/engine-tuning.mjs","category":"Oficina","title":"Progressão de motores escalonados por caminhão","summary":"Usa catálogo de séries, estágios até nível 6 e custo exponencial por etapa, separado de geometria e UI.","guidance":"Manter progressão de potência e preço como funções puras; recalcular velocidade/aceleração por nível; persistir compra.","verify":"Testar preços dobrando, teto de upgrades, troca de veículo e custo insuficiente.","keywords":"motor turbo oficina desempenho preco dobro upgrade caminhão tunar velocidade acelerar loja","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"workshop-framing","repository":"jogoiarexx-blip/Carga-pesada","path":"source/src/workshop-camera.mjs","url":"https://github.com/jogoiarexx-blip/Carga-pesada/blob/main/source/src/workshop-camera.mjs","category":"Câmera","title":"Enquadramento de veículo completo em telas estreitas","summary":"Calcula distância de câmera com bounds reais do caminhão e área útil descontando menus da oficina.","guidance":"Usar FOV e aspecto da viewport para enquadrar objeto completo; reservar margens para controles; proteger notebooks/telefones.","verify":"Comparar capturas em 360x740, 768x600, 1366x768 sem cortar para-choques ou cabine.","keywords":"oficina menu caminhão cortado camera distancia enquadramento cabecote tela pequena notebook celular viewport fov","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"inventory-tests","repository":"jogoiarexx-blip/Madruga-Survival","path":"tests/v216-inventory-ui.mjs","url":"https://github.com/jogoiarexx-blip/Madruga-Survival/blob/main/tests/v216-inventory-ui.mjs","category":"Inventário","title":"Testes de inventário, hotbar e arrastar/soltar","summary":"Testa categorias únicas, filtros, atalhos de consumíveis, eventos drag/drop e valores inválidos como __proto__.","guidance":"Separar lógica pura de estoque/UI; validar chaves de item e persistência; não consumir item ao atribuir slot.","verify":"Testar combinações de inventário, busca, drag&drop, eventos duplicados e salvamento.","keywords":"inventario hotbar mochila armazenar item arrastar drop menu equipamentos bug undefined interface","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"rider-animation","repository":"jogoiarexx-blip/Asfalto-Brutal","path":"js/rider-animation.js","url":"https://github.com/jogoiarexx-blip/Asfalto-Brutal/blob/main/js/rider-animation.js","category":"Animação","title":"Animação de piloto e arma sem afetar física","summary":"Pose procedural de braços, arma, cabeça e pernas em função de ataque, velocidade, curva, dano e bloqueio.","guidance":"Misturar poses com dt e rig explícito; nunca usar braços invisíveis; manter simulação da moto separada da animação.","verify":"Testar braços esquerdo/direito, queda, ataque, pilotagem, armas visíveis e FPS variável.","keywords":"moto piloto personagem braço invisivel arma ataque soco movimentacao animacao gamepad fisica","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"contact-ik","repository":"jogoiarexx-blip/Hulk-Smash","path":"src/contact-ik.mjs","url":"https://github.com/jogoiarexx-blip/Hulk-Smash/blob/main/src/contact-ik.mjs","category":"Animação","title":"Cálculos puros para IK limitado de contato","summary":"Funções de amortecimento, alcance máximo de membros e metas de contato das mãos/pés.","guidance":"Limitar distância de contato pelo comprimento dos ossos e suavizar pesos com dt; não criar deformações impossíveis.","verify":"Testar mão atravessando parede, pé deformado, limites de alcance e transição.","keywords":"ik mao pe osso contato parede batida personagem colisao animação torso alcance deformação rig","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"asset-catalog","repository":"jogoiarexx-blip/assets-3d-pra-jogos-glb","path":"scripts/build-catalog.cjs","url":"https://github.com/jogoiarexx-blip/assets-3d-pra-jogos-glb/blob/main/scripts/build-catalog.cjs","category":"Assets","title":"Catálogo GLB com verificação SHA e duplicatas","summary":"Valida metadados de arquivo no Git (nome, SHA e tamanho), rejeitando duplicatas de caminho e conteúdo.","guidance":"Não importar GLB cegamente; verificar tamanho/hash e registrar licença/origem. Não carregar modelos grandes na inicialização do Studio.","verify":"Testar SHA incorreto, nome duplicado, asset quebrado e arquivo ausente.","keywords":"assets glb modelos 3d personagens rig catalogo importar duplicado tamanho hash texturas mesh modelo","verified":"código-fonte inspecionado via GitHub em 2026-11-11"},{"id":"shmup-phase-manifest","repository":"jogoiarexx-blip/navinha-arcade","path":"js/phase-manifest.js","url":"https://github.com/jogoiarexx-blip/navinha-arcade/blob/main/js/phase-manifest.js","category":"Estrutura","title":"Manifesto leve de fases com assets sob demanda","summary":"Cada fase define nome, tema, script e recursos exclusivos, separados do carregamento inicial.","guidance":"Criar registro de fases com ids explícitos, temas e necessidades de assets; só carregar fases próximas; prever fallback para recursos indisponíveis.","verify":"Verificar fases 1..N, nomes, transições, ausência de duplicidade de scripts e inicialização sem todos os assets.","keywords":"nave navinha shmup shoot em up fases manifest assets loading transicao ondas fase preload desempenho","verified":"código-fonte inspecionado via GitHub em 2026-11-12"},{"id":"shmup-weapon-levels","repository":"jogoiarexx-blip/navinha-arcade","path":"js/upgrades.js","url":"https://github.com/jogoiarexx-blip/navinha-arcade/blob/main/js/upgrades.js","category":"Combate","title":"Padrões evolutivos de tiro e power-ups contextualizados","summary":"Três níveis de tiro (único, duplo, espalhado), melhorias por coleta e chance maior de recuperação quando a vida está baixa.","guidance":"Definir padrões de projéteis como dados; impor cadência máxima e teto de projéteis; melhorar armas sem exceder recursos.","verify":"Simular upgrade nível 1→3, cadência, tiros múltiplos, coleta e dano ao chefe no mesmo quadro.","keywords":"navinha tiro armas power up melhoria escudo vida upgrades nave shoot shmup projeteis multitiro","verified":"código-fonte inspecionado via GitHub em 2026-11-12"},{"id":"shmup-phase-stars","repository":"jogoiarexx-blip/navinha-arcade","path":"js/levels.js","url":"https://github.com/jogoiarexx-blip/navinha-arcade/blob/main/js/levels.js","category":"Progressão","title":"Objetivos secundários e classificação por fase","summary":"Fases com pontuação por objetivos, incluindo conclusão, resgates e realização sem receber dano.","guidance":"Registrar objetivos por fase sem misturar com estado global; reiniciar métricas por fase e conceder estrelas somente ao completar.","verify":"Testar reset, resgates não realizados, perfeição e conclusão de última fase.","keywords":"nave fase resgate estrelas pontuacao objetivos missao level ranking salvar progressao","verified":"código-fonte inspecionado via GitHub em 2026-11-12"},{"id":"shmup-wave-config","repository":"jogoiarexx-blip/Neon-Sky-Force","path":"stages/stage01.js","url":"https://github.com/jogoiarexx-blip/Neon-Sky-Force/blob/main/stages/stage01.js","category":"Fases","title":"Configuração individual de ondas e chefes","summary":"Fase declara bossLife, bossName, tipos de inimigos, cores e padrões de ondas (line, V, zigzag, elite).","guidance":"Gerar estágios a partir do GDD com configuração separada do loop; validar tipos e padrões, intensificar dificuldade gradualmente.","verify":"Testar registro por fase, padrões e bossName, spawn único e carregamento independente.","keywords":"jogo de nave shoot em up shmup onda wave v line zigzag elite inimigo boss chefe neon sky force fase","verified":"código-fonte inspecionado via GitHub em 2026-11-12"},{"id":"shmup-difficulty-ramp","repository":"jogoiarexx-blip/Neon-Sky-Force","path":"stages/stage10.js","url":"https://github.com/jogoiarexx-blip/Neon-Sky-Force/blob/main/stages/stage10.js","category":"Balanceamento","title":"Dificuldade progressiva e variedade nas fases finais","summary":"Fase final aumenta velocidade e vida do chefe e combina ondas ambush, escort, swarm, cross e elite.","guidance":"Aplicar limites de densidade de projéteis e curvas de dificuldade por fase, não aumentar tudo indiscriminadamente.","verify":"Comparar fase inicial/final, taxa de spawn, densidade, capacidade de esquiva e rendimento em celular.","keywords":"navinha nave dificuldade fases finais chefe boss ataque onda ambush escort swarm cross inimigos neon sky force","verified":"código-fonte inspecionado via GitHub em 2026-11-12"},{"id":"dragon-boss-state","repository":"jogoiarexx-blip/Dragon-Fury","path":"boss-system.js","url":"https://github.com/jogoiarexx-blip/Dragon-Fury/blob/main/boss-system.js","category":"Chefes","title":"Chefe com fases, proteção contra recompensa duplicada","summary":"Chefes têm estado de entrada, fases por saúde e flag destroyed para impedir double destroy quando tiros simultâneos reduzem HP a zero.","guidance":"Criar máquina de estados de boss com entrada, combate, transição e morte idempotente; marcar destruído antes de premiações.","verify":"Testar dois tiros no mesmo frame, troca de fases 66%/33%, pontuação única e transição única.","keywords":"dragon fury boss chefe dragon ataque padrao fases hp vida barra morte duplicada pontuacao tiros shmup","verified":"código-fonte inspecionado via GitHub em 2026-11-12"},{"id":"dragon-enemy-archetypes","repository":"jogoiarexx-blip/Dragon-Fury","path":"enemy-types.js","url":"https://github.com/jogoiarexx-blip/Dragon-Fury/blob/main/enemy-types.js","category":"Inimigos","title":"Catálogo de inimigos com comportamentos e ataques por tipo","summary":"Define arquétipos com vida, velocidade, dano, tipo de projétil, ataque e deslocamento zigzag, wave, dive e erratic.","guidance":"Separar dados da IA de movimento e do render; associar tipos validados a fases e adicionar limites de disparo.","verify":"Testar comportamento scout/sniper/tank, saídas da tela, spawn, dano e tiros independentes de FPS.","keywords":"jogo navinha dragao inimigos ai movimentos zigzag wave dive straight sniper spread projeteis ataque","verified":"código-fonte inspecionado via GitHub em 2026-11-12"},{"id":"dragon-performance-budget","repository":"jogoiarexx-blip/Dragon-Fury","path":"OPTIMIZATION-NOTES.md","url":"https://github.com/jogoiarexx-blip/Dragon-Fury/blob/main/OPTIMIZATION-NOTES.md","category":"Performance","title":"Orçamento de efeitos sem reduzir dificuldade","summary":"Limita FPS, usa colisões circulares ao quadrado, descarte fora da viewport e quantidade de partículas dependente de qualidade.","guidance":"Manter loop estável e limites de efeitos; reduzir partículas e sombras sob baixo FPS sem reduzir número, HP nem ataque de inimigos.","verify":"Comparar FPS, quantidade de projéteis, objetos temporários e comportamento equivalente em qualidade baixa/alta.","keywords":"shmup navinha desempenho efeitos particulas explosoes fps otimizar mobile celular memoria culling colisao dragon fury","verified":"código-fonte inspecionado via GitHub em 2026-11-12"},{"id":"eden-fixed-step-audited","repository":"jogoiarexx-blip/Operacao-eden","path":"src/core/GameLoop.js","category":"Arquitetura","title":"Simulação fixa desacoplada do render","summary":"Acumulador de 1/60 segundo, máximo cinco substeps, pausa sem tempo acumulado e inicialização idempotente.","guidance":"Adaptar a arquitetura de passo fixo ao runtime serializado do GameForge e medir a regressão em 30/60/120 FPS; manter o render separado da simulação.","verify":"CI com avanço determinístico, pausa, retomada e travamento de aba.","keywords":"loop fisica fixed timestep game loop deterministico fps pausa render simulacao","verified":"código-fonte conferido via GitHub em 2026-11-15","url":"https://github.com/jogoiarexx-blip/Operacao-eden/blob/main/src/core/GameLoop.js"},
{"id":"navinha-save-checkpoint-audited","repository":"jogoiarexx-blip/navinha-arcade","path":"js/save-manager.js","category":"Persistência","title":"Checkpoint validado sem salvar entidades temporárias","summary":"Serializa apenas progressão e atributos essenciais, limita números e recria entidades de fase no carregamento.","guidance":"Criar esquema versionado de save, validar dados e descartar inimigos e projéteis antigos; adaptar por gênero sem copiar variáveis globais do jogo.","verify":"Testar corrupção de JSON, troca de versão, retomada e ausência de projéteis fantasmas.","keywords":"salvar save checkpoint progressao carregar jogo campanha localstorage persistencia","verified":"código-fonte conferido via GitHub em 2026-11-15","url":"https://github.com/jogoiarexx-blip/navinha-arcade/blob/main/js/save-manager.js"},
{"id":"neon-sprite-cache-audited","repository":"jogoiarexx-blip/Neon-Sky-Force","path":"js/performance-renderer.js","category":"Renderização","title":"Cache de sprite para reduzir desenho por quadro","summary":"Pré-renderiza a nave por nível de arma em canvas auxiliar; mantém efeitos de escudo e propulsão dinâmicos.","guidance":"Usar cache limitado por chave de aparência e qualidade, invalidar em troca de skin ou resolução e manter animações/efeitos em camada dinâmica.","verify":"Comparar draw calls, memória e frame time em celular; checar estados de escudo e dano.","keywords":"sprite cache canvas render performance gradiente drawimage gpu fps mobile nave","verified":"código-fonte conferido via GitHub em 2026-11-15","url":"https://github.com/jogoiarexx-blip/Neon-Sky-Force/blob/main/js/performance-renderer.js"},
{"id":"dragon-collision-audited","repository":"jogoiarexx-blip/Dragon-Fury","path":"collision-system.js","category":"Física","title":"Despachante de colisões por categorias","summary":"Centraliza pares jogador-inimigo, projétil-inimigo, coleta, chefe e escoltas, usando AABB e círculos.","guidance":"Extrair detecção geométrica pura e despachar respostas por tipo; evitar loops quadráticos para grandes quantidades usando grade espacial.","verify":"Testar contato tangente, invulnerabilidade, múltiplos acertos e remoção segura.","keywords":"colisao fisica aabb circulo tiro inimigo boss hitbox grid spatial","verified":"código-fonte conferido via GitHub em 2026-11-15","url":"https://github.com/jogoiarexx-blip/Dragon-Fury/blob/main/collision-system.js"}];
  // GF-003: padrões extraídos dos arquivos efetivamente inspecionados em 16/11/2026.
  // Orientações para reimplementação; não copia assets, história, código integral nem
  // promete que essas mecânicas já existam no GameForge.
  rows.push(
    {id:'goldeneye-objectives-corpus',repository:'jogoiarexx-blip/goldeneye-077',path:'src/missions.js',
     url:'https://github.com/jogoiarexx-blip/goldeneye-077/blob/main/src/missions.js',
     category:'Missões e objetivos',title:'FPS tático com objetivos tipados por dificuldade',
     summary:'Missões com objetivos de dispositivo, terminal, alarmes e saída, distintos da eliminação de inimigos.',
     guidance:'Criar estados de missão orientados por dados e eventos; não fingir que todo objetivo pode ser concluído por matar inimigos.',
     verify:'Teste de missão com alarme, terminal e saída; não abrir portal antes dos pré-requisitos.',
     keywords:'goldeneye 007 fps tiro primeira pessoa objetivos alarme terminal missao dispositivo espionagem',
     verified:'Código-fonte conferido via GitHub em 16/11/2026'},
    {id:'folclorevania-skilltree-corpus',repository:'jogoiarexx-blip/Folclorevania',path:'js/systems/skillTree.js',
     url:'https://github.com/jogoiarexx-blip/Folclorevania/blob/main/js/systems/skillTree.js',
     category:'Progressão',title:'Árvore de habilidades validada e com pré-requisitos',
     summary:'Nós de habilidade possuem max, requires e modificadores de dano, defesa e mobilidade, com dados de save versionados.',
     guidance:'Implementar habilidades com limites por rank, pré-requisitos, custos e serialização validada antes de mostrar como funcional.',
     verify:'Testar pré-requisitos, rank máximo, pontos insuficientes, recuperação de save corrompido e novos upgrades.',
     keywords:'folclorevania metroidvania plataforma arvore habilidades upgrade progressao xp rank pre requisitos salvar',
     verified:'Código-fonte conferido via GitHub em 16/11/2026'},
    {id:'godfather-player-progression-corpus',repository:'jogoiarexx-blip/Godfather',path:'js/player-progression.js',
     url:'https://github.com/jogoiarexx-blip/Godfather/blob/main/js/player-progression.js',
     category:'Progressão e economia',title:'Melhoria de vida, stamina, armadura e kits em ambiente seguro',
     summary:'Tabelas de custo e níveis de atributos, consumíveis limitados e validação de compras em zona segura.',
     guidance:'Separar dados de custo de efeitos, validar estado antes da compra, evitar compra duplicada e manter save compatível.',
     verify:'Testar saldo negativo, saúde máxima, compra fora da zona segura, ranks máximos e migração de progressão.',
     keywords:'godfather gta top down visao superior cidade 2d mafia loja vida armadura estamina dinheiro comprar munição',
     verified:'Código-fonte conferido via GitHub em 16/11/2026'},
    {id:'brumaria-glb-animation-corpus',repository:'jogoiarexx-blip/Asas-de-Brumaria',path:'src/entities/dragonClipMap.js',
     url:'https://github.com/jogoiarexx-blip/Asas-de-Brumaria/blob/main/src/entities/dragonClipMap.js',
     category:'GLB e animação',title:'Mapa de clipes GLB com estados e fallbacks seguros',
     summary:'Reconhece idle, walk, takeoff, fly, glide, land, attack e hurt, sem associar ataque a idle.',
     guidance:'Inspecionar clipes reais antes de atribuir estados; implementar fallback que preserve intenção e não cause ataques automáticos.',
     verify:'Testar GLB sem idle, ataque/hurt ausentes, poses em voo e troca de estados sem T-pose.',
     keywords:'brumaria dragao 3d montaria glb animacao clip map animation mixer fly glide idle attack walk land',
     verified:'Código-fonte conferido via GitHub em 16/11/2026'},
    {id:'neon-stage-manifest-corpus',repository:'jogoiarexx-blip/Neon-Sky-Force',path:'js/core/stage-manifest.js',
     url:'https://github.com/jogoiarexx-blip/Neon-Sky-Force/blob/main/js/core/stage-manifest.js',
     category:'Carregamento de fases',title:'Índice de fases de navinha com scripts carregados sob demanda',
     summary:'O manifesto traz nome, chefe, tema, script e arquivos de pré-carregamento para cada fase.',
     guidance:'Manter manifestos leves; carregar somente a próxima fase, validar referências e evitar pré-carregar todos os assets 3D.',
     verify:'Testar fase inexistente, 404 de scripts, fallback offline, transição de fase e orçamento de memória.',
     keywords:'neon sky force nave navinha shoot em up vertical fases stage manifest waves scripts lazy load',
     verified:'Código-fonte conferido via GitHub em 16/11/2026'},
    {id:'grim-stage-assets-corpus',repository:'jogoiarexx-blip/Grim-Grove-Survivor',path:'js/stages/stage-01.js',
     url:'https://github.com/jogoiarexx-blip/Grim-Grove-Survivor/blob/main/js/stages/stage-01.js',
     category:'Assets e fases',title:'Fase define bioma, tipos de inimigos, boss e atlas visual',
     summary:'Um registro de fase amarra identificadores de inimigo/boss a caminhos de sprites e atlases.',
     guidance:'Separar metadados de renderização, resolver assets pela fase e aplicar fallback para arquivo ausente.',
     verify:'Testar referências inexistentes, carregamento por fase e ausência de assets duplicados em memória.',
     keywords:'grim grove survivor mapa tiles boss stage assets atlas sprite inimigo fase bioma webp',
     verified:'Código-fonte conferido via GitHub em 16/11/2026'}
  );
  // GF-EMU-01: estudos de documentação, isolados de pedidos de jogos comuns.
  const emulationRows=[
  {
    "id": "emu-core-routing",
    "repository": "jogoiarexx-blip/Neo-multi-emulador",
    "path": "config/cores.json",
    "url": "https://github.com/jogoiarexx-blip/Neo-multi-emulador/blob/main/config/cores.json",
    "category": "Emulação e recompilação",
    "title": "Núcleos modulares e compatibilidade por plataforma",
    "summary": "O manifesto diferencia NES JavaScript, SNES Snes9x/bsnes, GB Gambatte, GBA ARM7TDMI experimental e Arcade com backend local.",
    "guidance": "Separar frontend, adapter, core, entrada, áudio, vídeo e persistência; selecionar por sistema e capacidades; informar dependência ausente, não chamar de incompatibilidade da ROM.",
    "verify": "Testar roteamento de extensões, core ausente, boot com ROM de teste legal, save e controle; processo aberto não prova gameplay.",
    "keywords": "emulacao emulador neo multi cores core gambatte mame fbneo arcade gameboy gb gbc gba nes snes retroarch backend adapter",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "5de62151e2231fed8c4059f59eec2523483154f2",
    "evidenceType": "configuration",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-nes-mappers",
    "repository": "jogoiarexx-blip/Neo-nes",
    "path": "README.md",
    "url": "https://github.com/jogoiarexx-blip/Neo-nes/blob/main/README.md",
    "category": "Emulação e recompilação",
    "title": "NES: mappers, IRQ, áudio e estado",
    "summary": "O README descreve mappers 19 e 85, banking PRG/CHR, mirroring e IRQ, com síntese FM experimental.",
    "guidance": "Modelar CPU, PPU, APU, barramento, mapper e relógio; versionar registradores e RAM em save states. Nunca confundir aproximação de áudio com precisão de hardware.",
    "verify": "Usar ROMs de teste redistribuíveis; testar banking, IRQ, mirroring, áudio, rewind e restauração determinística.",
    "keywords": "emulacao emulador nes neo nes famicom 6502 2a03 ppu apu mapper mappers namco vrc7 prg chr irq mirroring rewind",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "6ec03c96742dd24da9f59ee818fae3080a063b36",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-gba-timing",
    "repository": "jogoiarexx-blip/Neo-multi-emulador",
    "path": "README.md",
    "url": "https://github.com/jogoiarexx-blip/Neo-multi-emulador/blob/main/README.md",
    "category": "Emulação e recompilação",
    "title": "GBA: ARM/THUMB, pipeline, interrupções e vídeo",
    "summary": "O README relata ajustes de PC arquitetural, B/BL, IRQ HLE, VBlankIntrWait, OBJ e acessos desalinhados; core experimental.",
    "guidance": "Isolar instruções, pipeline e flags; depois mapear IRQ, DMA, temporizadores e PPU; separar erros de boot de problemas do render.",
    "verify": "Vetores ARM/THUMB com flags e PC, IRQ/VBlank, alinhamento, sprites e boot de ROM de teste por 120 frames; não inferir campanha completa.",
    "keywords": "emulacao emulador gba game boy advance arm thumb arm7tdmi pipeline irq vblank intrwait dma obj oam rom boot",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "f6cc8aefe70ec5ef2dcedbdc6fd46dcb2dd6bc9f",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-snes-web",
    "repository": "jogoiarexx-blip/Snes-Nova",
    "path": "README.md",
    "url": "https://github.com/jogoiarexx-blip/Snes-Nova/blob/main/README.md",
    "category": "Emulação e recompilação",
    "title": "SNES no navegador: runtime, ROM e persistência",
    "summary": "O README documenta Snes9x, bsnes opcional, parser de ROM, IndexedDB, watchdog, runtime local/CDN e restrições COOP/COEP.",
    "guidance": "Identificar região, mapper, SRAM, header, hash e chips especiais; manter core estável padrão e fallback explícito; verificar suporte a WASM e threads no host.",
    "verify": "Testar ROM legal sem/com header, save SRAM, IndexedDB, cache offline, watchdog e host sem isolamento cross-origin.",
    "keywords": "emulacao emulador snes super nintendo snes9x bsnes emulatorjs wasm coop coep rom sram header checksum indexeddb",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "a7b13a566c019c6984480efdf9df1b6f723dfb85",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-snes-recomp",
    "repository": "jogoiarexx-blip/Forja65-Portar-jogo-snes",
    "path": "VALIDACAO.md",
    "url": "https://github.com/jogoiarexx-blip/Forja65-Portar-jogo-snes/blob/main/VALIDACAO.md",
    "category": "Emulação e recompilação",
    "title": "SNES: recompilação estática e cobertura de CFG",
    "summary": "A validação REV216 registra 746 estados observados e regressões de DMA/WRAM; não certifica campanha completa nem EXE Windows.",
    "guidance": "Separar descoberta de blocos e estados de entrada, tradução 65C816 e runtime de hardware; usar fallback explícito para fluxo dinâmico; não confundir cobertura de CFG com port nativo completo.",
    "verify": "Testar flags e modos M/X, bancos, branches indiretos, DMA/WRAM, comparação de estados e gameplay com referência; publicar limites.",
    "keywords": "recomp recompilacao decomp forja65 snes 65c816 65816 cfg dma wram estados bomberman port nativo",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "5a831430d5d0f08dbf05517761caad0e6720f1bf",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-ps3-bringup",
    "repository": "jogoiarexx-blip/Twisted-Metal-ps3-recomp",
    "path": "README.md",
    "url": "https://github.com/jogoiarexx-blip/Twisted-Metal-ps3-recomp/blob/main/README.md",
    "category": "Emulação e recompilação",
    "title": "PS3: pipeline PPU/SPU e diagnóstico de boot",
    "summary": "O README descreve lifting PPU, imagens SPU, NIDs HLE, SPURS e backend RSX/D3D12; os scripts incluem modos de diagnóstico que podem forçar estados.",
    "guidance": "Identificar edição/hash do ELF, mapear funções/TOC/NIDs, separar PPU e SPU, rastrear mailbox, DMA e filas; comparar transições com RPCS3. Tratar forced world, autopress e stubs como diagnóstico, nunca como prova de fluxo normal.",
    "verify": "Reproduzir boot sem flags forçadas, menu com controle real, seleção, carregamento, gameplay e retorno; medir filas e comparar checkpoints.",
    "keywords": "ps3 twisted metal recomp recompilacao ppu spu spurs jobqueue mailbox nid hle rpcs3 elf boot menu travado deadlock",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "ef8719bde2556b2194682657f64fa9355dce66da",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-ps3-render",
    "repository": "jogoiarexx-blip/Infamous-Festival-blood-recomp",
    "path": "README.md",
    "url": "https://github.com/jogoiarexx-blip/Infamous-Festival-blood-recomp/blob/main/README.md",
    "category": "Emulação e recompilação",
    "title": "PS3: RSX, shaders, cores e render targets",
    "summary": "O README de 28/11 relata cena verde localizada no terceiro alvo da geometria, sem comparação do alvo com RPCS3 nem correção.",
    "guidance": "Capturar a mesma cena e passagem no runtime e no RPCS3; comparar formatos, swizzle, endian, bindings de textura, MRT, constantes e shaders; localizar primeira divergência, não aplicar filtro global.",
    "verify": "Verificar buffers intermediários e imagem final, materiais translúcidos, diferentes cenas; validar controle e gameplay separadamente.",
    "keywords": "ps3 infamous festival blood recomp rpcs3 rsx shader shaders render target mrt textura verde amarelo cor swizzle d3d12",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "c548f4c4f04497fa414d718ce770495fe3909488",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-perf-evidence",
    "repository": "jogoiarexx-blip/Infamous-Festival-blood-recomp",
    "path": "CODEX_DESEMPENHO_RECOMP.md",
    "url": "https://github.com/jogoiarexx-blip/Infamous-Festival-blood-recomp/blob/main/CODEX_DESEMPENHO_RECOMP.md",
    "category": "Emulação e recompilação",
    "title": "Recomp: medir CPU/GPU e sincronização sem mascarar bugs",
    "summary": "O relatório distingue flip solicitado, chamadas de render, instrumentação e FPS de apresentação; uma pausa artificial piorou o teste e foi descartada.",
    "guidance": "Perfilar espera de PPU/SPU, filas e GPU/fences; usar decompilação focal para confirmar contratos; otimizar hotpaths com equivalência e fallback por ISA. Priorizar CPUs antigas e GPU GTX 1050 como alvo de teste, não como desempenho comprovado.",
    "verify": "Executar três runs pareadas sem sonda, mesma cena e input, medir FPS apresentado, 1% low, p95 e avanço real; conferir imagem e save antes de aceitar ganho.",
    "keywords": "recomp emulacao ps3 infamous fps desempenho cpu gpu gtx 1050 avx2 sse fma flip profiling profiler gargalo stutter benchmark sincronizacao",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "4e671a792a1a15b75f0a5d240d02d326719dc883",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-ps2-render",
    "repository": "jogoiarexx-blip/Recomp-vcs",
    "path": "docs/PROGRESS.md",
    "url": "https://github.com/jogoiarexx-blip/Recomp-vcs/blob/main/docs/PROGRESS.md",
    "category": "Emulação e recompilação",
    "title": "PS2: EE, IOP, VU, GS e compatibilidade de GPU",
    "summary": "O relatório descreve VIF/GIF, CLUT, DMA, VU e GS; registra problemas de TDR em GPUs Pascal com backend opt-in.",
    "guidance": "Separar EE/IOP/VU, GS, SPU2, VFS e memory card; investigar formatos, alinhamento, limites de DMA e profundidade antes de trocar shaders; oferecer backend alternativo e fallback para GPU antiga.",
    "verify": "Testar entrada, cena 3D, texturas, áudio, saves reais, cadeia DMA longa e GPU Pascal; VBlank não é FPS apresentado.",
    "keywords": "ps2 recomp vice city stories vcs pcsx2 emotion engine ee iop vu0 vu1 gs vif gif clut dma spu2 pascal tdr memory card",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "66a399ed9c25057313fb99d7bc9b60ee7c3f2ee6",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  },
  {
    "id": "emu-gba-hybrid",
    "repository": "jogoiarexx-blip/Crash-Native-Windows.",
    "path": "README.md",
    "url": "https://github.com/jogoiarexx-blip/Crash-Native-Windows./blob/main/README.md",
    "category": "Emulação e recompilação",
    "title": "Port híbrido: tradução e reconstrução não são equivalentes",
    "summary": "O README distingue motor reconstruído, tradução ARM/Thumb experimental e alvo híbrido ainda sem validação Windows completa.",
    "guidance": "Preservar identidade das versões, separar contratos de física/save/input e só compartilhar módulos quando equivalência for demonstrada. Manter ROM local e builds independentes.",
    "verify": "Testar build nativa, boot, fase completa, estados equivalentes e saves; não chamar seletor de dois motores de integração híbrida completa.",
    "keywords": "crash gba recomp decomp port hibrido hybrid arm thumb traducao reconstrucao nativo windows rom",
    "verified": "Documento ou manifesto conferido via GitHub em 28/11/2026; não execução independente",
    "sourceBlob": "3488966c3ca91cc67747fd27ab07a191aba96422",
    "evidenceType": "document",
    "licenseStatus": "Uso conceitual; licença de redistribuição não verificada. Não copiar ROMs, BIOS, chaves, assets ou código proprietário.",
    "application": "Referência de diagnóstico offline; não implementa um emulador, recompilador ou correção automática no GameForge."
  }
];
  rows.push(...emulationRows);
  const studied=root.GameForgeRepositoryLessons||(typeof require==='function'?require('./repository-lessons'):null);
  if(studied)rows.push(...studied.entries);
  const stop=new Set('para como com que uma uns umas por seu sua seus suas meu meus jogo jogos criar crie faca fazer colocar quero vamos mais menos de do da das dos em no na nos nas o a os as um e ou ser ter ele ela'.split(' '));
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const aliasGroups=[
   ['peixinho','peixinhos','peixe','peixes'],['racao','comida','alimentacao','alimentar'],
   ['cresce','crescer','crescimento'],['preco','valor'],['vender','venda'],
   ['boneco','bonecos','personagem','personagens'],['frames','frame','quadro','quadros'],
   ['guardar','reaproveitar','reutilizar','cache'],['ferrugem','enferrujado'],
   ['salvar','salvamento','save'],['recuperar','restaurar','recuperacao'],
   ['missao','missoes','quest','quests'],['peca','pecas'],['equipar','equipamento','equipamentos'],
   ['travando','lento','desempenho'],['distante','distancia'],['turno','turnos']
  ];
  const words=s=>{
   const result=new Set((norm(s).match(/[a-z0-9]+/g)||[]).filter(w=>w.length>=3&&!stop.has(w)));
   for(const group of aliasGroups)if(group.some(w=>result.has(w)))for(const w of group)result.add(w);
   return result;
  };
  function rank(query,limit=5,pinned=[]){
    const text=norm(String(query||'').slice(0,70000));const q=words(text);
    const emulationScope=/\b(?:emul(?:ador(?:es)?|acao|ar)|recomp(?:ilacao|ilar)?|decomp(?:ilacao|ilar)?|rpcs3|pcsx2|emulatorjs|snes9x|bsnes|forja65|neo nes|neo multi|ps[123]|playstation|65c816|65816|arm7tdmi|arm thumb|mapper(?:s)?|spurs|spu|rsx|vif|vu1|gambatte|fbneo|mame|gba|game boy advance|roms?|twisted metal|festival of blood|vice city stories)\b/.test(text);
    const pinnedIds=[...new Set((Array.isArray(pinned)?pinned:[]).filter(x=>typeof x==='string'))].slice(0,8);
    const byId=new Map(rows.map(r=>[r.id,r]));
    const chosen=pinnedIds.map(id=>byId.get(id)).filter(Boolean).slice(0,limit);
    const used=new Set(chosen.map(p=>p.id));
    const tokens=text.match(/[a-z0-9]+/g)||[];
    function score(p){
      const tag=norm(p.keywords),title=norm(p.title),desc=norm(p.summary+' '+p.guidance);
      const kws=words(tag),titles=words(title),descs=words(desc);
      let result=0;for(const w of q){if(kws.has(w))result+=5;if(titles.has(w))result+=3;if(descs.has(w))result+=1;}
      for(let i=0;i<tokens.length-1;i++)if(tokens[i].length>=3&&tokens[i+1].length>=3&&tag.includes(tokens[i]+' '+tokens[i+1]))result+=7;
      return result;
    }
    return chosen.concat(rows.filter(p=>!used.has(p.id)&&(emulationScope||!p.id.startsWith('emu-'))).map(p=>({p,score:score(p)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.p.id.localeCompare(b.p.id)).slice(0,Math.max(0,limit-chosen.length)).map(x=>x.p));
  }
  function learningPlan(query,limit=4){
    return {version:1,method:'Catálogo curado e busca lexical; não fine-tuning de modelo externo',
      references:rank(query,Math.max(1,Math.min(6,limit))).map(r=>({id:r.id,repository:r.repository,path:r.path,url:r.url,
       title:r.title,lesson:r.guidance,verify:r.verify,evidence:r.evidenceType||'legacy-reference',
       sourceBlob:r.sourceBlob||null,license:r.licenseStatus||'Licença não revalidada nesta revisão',
       status:'reference',application:r.application||'Referência de arquitetura; exige implementação e teste próprios.'})),
      note:'Selecionar uma técnica não importa código ou assets e não comprova execução da mecânica no jogo.'};
  }
  function learningReport(plan){
    return '# Técnicas selecionadas para o pedido\n\n'+plan.note+'\n\n'+plan.references.map(r=>
     '## '+r.title+'\n- Fonte: '+r.repository+' / '+r.path+'\n- Link: '+r.url+'\n- Tipo de evidência: '+r.evidence+
     '\n- Blob conferido: '+(r.sourceBlob||'referência anterior')+'\n- Técnica: '+r.lesson+'\n- Testar: '+r.verify+
     '\n- Aplicação: '+r.application+'\n- Licença: '+r.license+'\n').join('\n');
  }
  function report(references){
    return '# Referências de projetos reais\n\nCatálogo curado de projetos públicos, incluindo revisão seletiva de duas contas em 17/11/2026. Não significa que o código foi importado ou executado.\n\n'+(references||[]).map(r=>'## '+r.title+'\n- Origem: '+r.repository+' / '+r.path+'\n- Link: '+r.url+'\n- Técnica: '+r.guidance+'\n- Teste recomendado: '+r.verify+'\n').join('\n');
  }
  root.GameForgeRepoKnowledge={entries:rows,rank,report,learningPlan,learningReport};
  if(typeof module!=='undefined')module.exports=root.GameForgeRepoKnowledge;
})(typeof globalThis!=='undefined'?globalThis:this);
