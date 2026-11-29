/* FORGE-AI-06 — curated offline reference library. Examples are never executed. */
(function(root){
'use strict';
const rows=[
 {
  "id": "js-delta",
  "category": "JavaScript",
  "title": "Passo de tempo limitado",
  "keywords": "delta dt fps movimento velocidade",
  "symptom": "Movimento acelera ou salta após perder foco.",
  "solution": "Use segundos, limite delta e considere passos fixos para física.",
  "example": "const dt = Math.min(Math.max(elapsedSeconds, 0), 0.05);",
  "verify": "Compare deslocamento a 30/60/120 FPS; teste retorno de aba.",
  "limits": "Não use o clamp para simulações que precisam recuperar tempo real.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "js-array",
  "category": "JavaScript",
  "title": "Remoção segura de entidades",
  "keywords": "array splice inimigo mortos projeteis",
  "symptom": "Remoções pulam elementos durante a atualização.",
  "solution": "Itere do fim ou filtre fora do loop crítico.",
  "example": "for (let i = entities.length - 1; i >= 0; i--) { if (entities[i].dead) entities.splice(i, 1); }",
  "verify": "Remova dois elementos adjacentes e confirme o total.",
  "limits": "Splice pode ser caro para grandes coleções.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "js-async",
  "category": "JavaScript",
  "title": "Falhas de carregamento assíncrono",
  "keywords": "async await fetch promise 404 carregamento",
  "symptom": "Tela fica presa quando recurso falha.",
  "solution": "Verifique status HTTP e finalize o estado de loading no finally.",
  "example": "const response = await fetch(url); if (!response.ok) throw new Error('HTTP ' + response.status);",
  "verify": "Simule 404, timeout e resposta inválida.",
  "limits": "Trecho dentro de função async; o chamador deve tratar exceções.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "js-listener",
  "category": "JavaScript",
  "title": "Ciclo de vida de eventos",
  "keywords": "event listener vazamento reinicio duplicado",
  "symptom": "Cada reinício multiplica comandos.",
  "solution": "Use controlador por sessão e descarte listeners ao sair.",
  "example": "const controller = new AbortController(); window.addEventListener('keydown', onKey, { signal: controller.signal });",
  "verify": "Reinicie 20 vezes; uma tecla deve gerar uma única ação.",
  "limits": "Chame controller.abort() no teardown.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "js-null",
  "category": "JavaScript",
  "title": "DOM obrigatório versus opcional",
  "keywords": "null undefined dom id typeerror",
  "symptom": "Um objeto DOM não existe quando é acessado.",
  "solution": "Valide a inicialização; falhe claramente se o elemento for obrigatório.",
  "example": "const hud = document.getElementById('hud'); if (!hud) throw new Error('HUD ausente');",
  "verify": "Teste documento com e sem o elemento.",
  "limits": "Não silencie erro de componente obrigatório com optional chaining.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "js-state",
  "category": "JavaScript",
  "title": "Máquina de estados",
  "keywords": "estado state transition pausa morte menu",
  "symptom": "Estados incompatíveis ativos ao mesmo tempo.",
  "solution": "Centralize transições permitidas e efeitos de entrada e saída.",
  "example": "const allowed = { menu: ['playing'], playing: ['paused','dead'], paused: ['playing'], dead: ['menu'] };",
  "verify": "Tente pausar após morte e reiniciar repetidamente.",
  "limits": "Adapte transições ao design do jogo.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "html-path",
  "category": "Web",
  "title": "Caminhos relativos no GitHub Pages",
  "keywords": "github pages 404 caminho import textura",
  "symptom": "Assets quebram no subdiretório publicado.",
  "solution": "Use URL relativa ao módulo ou documento; valide capitalização.",
  "example": "const asset = new URL('./assets/player.glb', document.baseURI);",
  "verify": "Teste no endereço com nome do repositório, sem cache.",
  "limits": "A base precisa refletir a localização real do arquivo.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "css-hud",
  "category": "Web",
  "title": "HUD responsivo e área segura",
  "keywords": "hud css mobile tela notch interface",
  "symptom": "HUD invade controles ou fica fora da tela.",
  "solution": "Use safe-area, layout flex/grid e unidades responsivas.",
  "example": "padding: max(12px, env(safe-area-inset-top)) 12px;",
  "verify": "Teste paisagem, retrato e telas estreitas.",
  "limits": "Verifique também margens laterais e inferiores.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "touch-cancel",
  "category": "Entrada",
  "title": "Cancelar controles de toque",
  "keywords": "mobile touch pointercancel joystick blur",
  "symptom": "Botão virtual permanece pressionado.",
  "solution": "Limpe estado ao cancelar ponteiro e perder foco.",
  "example": "element.addEventListener('pointercancel', () => { input.fire = false; });",
  "verify": "Arraste para fora, alterne aplicativo e use dois dedos.",
  "limits": "Implemente também pointerup, lostpointercapture e blur.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "gamepad-edge",
  "category": "Entrada",
  "title": "Ação por borda do controle",
  "keywords": "gamepad controle dois jogadores botao pressed",
  "symptom": "Um toque dispara ação todo quadro.",
  "solution": "Compare estado atual e anterior por jogador.",
  "example": "const justPressed = pressed && !previousPressed;",
  "verify": "Segure botão por 2 segundos e conecte dois controles.",
  "limits": "Mantenha estado separado por controle e botão.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "physics-aabb",
  "category": "Física",
  "title": "Sobreposição AABB",
  "keywords": "aabb colisao hitbox parede 2d",
  "symptom": "Objetos se atravessam ou colidem fora do sprite.",
  "solution": "Compare limites físicos no mesmo sistema de coordenadas.",
  "example": "const hit = a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;",
  "verify": "Teste bordas, quinas, objetos distantes e sobreposição.",
  "limits": "Não resolve penetração nem movimento contínuo.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "physics-fixed",
  "category": "Física",
  "title": "Passo fixo com orçamento",
  "keywords": "fisica fixed timestep substep tunneling",
  "symptom": "Colisões variam com taxa de quadros.",
  "solution": "Acumule tempo e limite quantidade de passos por quadro.",
  "example": "while (accumulator >= step && steps < 5) { simulate(step); accumulator -= step; steps++; }",
  "verify": "Compare trajetória com FPS diferentes e atraso grande.",
  "limits": "Defina política de excedente; CCD pode ser necessário.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "physics-diagonal",
  "category": "Física",
  "title": "Normalizar direção diagonal",
  "keywords": "wasd diagonal velocidade vetor movimento",
  "symptom": "Diagonal é mais rápida que movimento axial.",
  "solution": "Normalize somente quando magnitude exceder 1.",
  "example": "const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }",
  "verify": "Compare velocidade axial e diagonal.",
  "limits": "Preserva intensidade analógica abaixo de 1.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "camera-smooth",
  "category": "Jogabilidade",
  "title": "Suavização independente de FPS",
  "keywords": "camera lerp suavizacao movimento",
  "symptom": "Câmera muda de suavidade conforme FPS.",
  "solution": "Use fator exponencial baseado no delta.",
  "example": "const alpha = 1 - Math.exp(-8 * dt); camera.position.lerp(target, alpha);",
  "verify": "Compare resposta após 1 segundo a 30 e 60 FPS.",
  "limits": "dt em segundos; target Vector3 compatível.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "football-ball",
  "category": "Jogabilidade",
  "title": "Posse e liberação da bola",
  "keywords": "futebol bola passe chute posse meio campo",
  "symptom": "Bola gruda no jogador ou é solta sem direção.",
  "solution": "Separe estado livre, posse e chute; libere dono antes de aplicar velocidade.",
  "example": "ball.owner = null; ball.velocity.copy(direction).normalize().multiplyScalar(power);",
  "verify": "Teste passe, chute, troca de posse e reinício.",
  "limits": "Exemplo usa vetores Three.js; valide direção não nula.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "npc-fsm",
  "category": "IA de jogo",
  "title": "Estados de inimigos",
  "keywords": "npc inimigo patrulha perseguicao ataque ia",
  "symptom": "Inimigo alterna ações de forma errática.",
  "solution": "Defina prioridades e transições explícitas, com histerese.",
  "example": "if (hp <= 0) state = 'dead'; else if (distance < attackRange) state = 'attack';",
  "verify": "Teste limite da distância, morte e retorno à patrulha.",
  "limits": "Exemplo parcial; implemente histerese e condições de saída.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "npc-budget",
  "category": "IA de jogo",
  "title": "Orçamento de atualização de NPCs",
  "keywords": "npc ia cpu distancia lod desempenho",
  "symptom": "Muitos NPCs causam quedas de FPS.",
  "solution": "Distribua decisões caras em grupos de quadros; mantenha física correta.",
  "example": "if (frame % 4 === npc.index % 4) updateDecision(npc);",
  "verify": "Meça tempo de IA e atraso de reação por distância.",
  "limits": "Não reduza atualização de colisões críticas.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "path-grid",
  "category": "IA de jogo",
  "title": "Busca de caminho em grade",
  "keywords": "pathfinding astar obstaculo navegacao",
  "symptom": "NPC tenta atravessar paredes.",
  "solution": "Marque células bloqueadas e use A* com custo/heurística compatíveis.",
  "example": "const h = Math.abs(goal.x-node.x) + Math.abs(goal.y-node.y);",
  "verify": "Teste destino inalcançável, corredores e obstáculos móveis.",
  "limits": "Manhattan serve para grade de quatro direções com custo unitário.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "three-instance",
  "category": "Three.js",
  "title": "Instancing de objetos repetidos",
  "keywords": "three instancedmesh draw calls arvores voxel",
  "symptom": "Muitos objetos iguais criam draw calls.",
  "solution": "Agrupe geometria e material compatíveis em InstancedMesh.",
  "example": "mesh.setMatrixAt(i, matrix); mesh.instanceMatrix.needsUpdate = true;",
  "verify": "Compare renderer.info.render.calls e imagem.",
  "limits": "Atualize bounds quando necessário; instancing não é ideal para materiais únicos.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "three-dispose",
  "category": "Three.js",
  "title": "Descarte de recursos GPU",
  "keywords": "three dispose textura memoria gpu vazamento",
  "symptom": "Memória aumenta após trocar fase.",
  "solution": "Descarte recursos de propriedade exclusiva e remova referências.",
  "example": "scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose();",
  "verify": "Troque fases repetidamente e compare contadores.",
  "limits": "Material pode ser array e textura requer descarte separado; não descarte recursos compartilhados.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "three-shadows",
  "category": "Three.js",
  "title": "Orçamento de sombras",
  "keywords": "shadow sombra luz pcf gpu desempenho",
  "symptom": "Sombras custam muitos quadros.",
  "solution": "Limite luzes com sombra, ajuste resolução e frustum ao trecho jogável.",
  "example": "light.shadow.mapSize.set(512, 512);",
  "verify": "Compare frame time GPU e artefatos próximos.",
  "limits": "Resolução menor reduz detalhe; evite alterar sem medição.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "three-pixel",
  "category": "Three.js",
  "title": "Limite de resolução de render",
  "keywords": "pixelratio dpr gpu mobile fps",
  "symptom": "Telas densas aumentam custo de fragmentos.",
  "solution": "Limite DPR por perfil e ajuste renderer e câmera no resize.",
  "example": "renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));",
  "verify": "Compare nitidez e GPU em tela de alta densidade.",
  "limits": "Não substitui resolução dinâmica nem otimização de geometria.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "three-color",
  "category": "Three.js",
  "title": "Espaço de cor de textura",
  "keywords": "colorspace textura cor srgb shader",
  "symptom": "Texturas ficam claras, escuras ou saturadas.",
  "solution": "Diferencie textura de cor de mapas de dados; confira pipeline.",
  "example": "albedoTexture.colorSpace = THREE.SRGBColorSpace;",
  "verify": "Compare albedo, normal map e saída renderizada.",
  "limits": "API depende da versão; normal/roughness não são sRGB.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "glb-mixer",
  "category": "Animação",
  "title": "Mixer e delta",
  "keywords": "glb gltf mixer animacao t pose",
  "symptom": "Modelo permanece em T-pose ou anima rápido.",
  "solution": "Selecione clip existente, inicie action e atualize mixer uma vez por quadro.",
  "example": "if (clip) mixer.clipAction(clip).play(); // no loop: mixer.update(dt);",
  "verify": "Teste idle, andar, ataque e morte.",
  "limits": "Adapte clipes ao modelo; não reinicie action a cada quadro.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "glb-crossfade",
  "category": "Animação",
  "title": "Transições de animação",
  "keywords": "crossfade animacao estado ataque andar",
  "symptom": "Animações pulam ou reiniciam continuamente.",
  "solution": "Troque action apenas quando o estado mudar, com blend.",
  "example": "nextAction.reset().play(); previousAction.crossFadeTo(nextAction, 0.2, false);",
  "verify": "Alterne idle/run/attack e verifique retorno.",
  "limits": "Verifique actions distintas e regras de prioridade.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "voxel-chunk",
  "category": "Procedural",
  "title": "Chunks e coordenadas negativas",
  "keywords": "voxel chunk mundo infinito coordenadas",
  "symptom": "Chunks falham ao cruzar coordenadas negativas.",
  "solution": "Use floor e resto normalizado para coordenadas locais.",
  "example": "const chunk = Math.floor(x / size); const local = ((x % size) + size) % size;",
  "verify": "Teste -1, -size, 0 e size.",
  "limits": "size inteiro positivo.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "voxel-faces",
  "category": "Procedural",
  "title": "Omitir faces internas",
  "keywords": "voxel meshing faces internas draw calls",
  "symptom": "Cada bloco desenha faces invisíveis.",
  "solution": "Emita face somente quando vizinho permite visibilidade.",
  "example": "if (!isOpaque(neighborX, neighborY, neighborZ)) emitFace();",
  "verify": "Compare contagem de faces de cubo sólido e bordas de chunk.",
  "limits": "Transparência e fronteiras precisam de regras específicas.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "world-seed",
  "category": "Procedural",
  "title": "Geração reproduzível por seed",
  "keywords": "seed procedural mapa aleatorio save",
  "symptom": "Mundo muda após recarregar.",
  "solution": "Use PRNG determinístico e seed por região, não Math.random global.",
  "example": "const regionKey = [seed, chunkX, chunkZ].join(':');",
  "verify": "Gere regiões em ordem diferente e compare resultados.",
  "limits": "A chave deve alimentar um PRNG/hashing determinístico implementado.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "save-version",
  "category": "Persistência",
  "title": "Save versionado com validação",
  "keywords": "save localstorage migracao checkpoint",
  "symptom": "Versão nova quebra progresso antigo.",
  "solution": "Valide versão e campos antes de aplicar; preserve backup.",
  "example": "if (!save || save.version !== 2 || !Array.isArray(save.items)) throw new Error('Save incompatível');",
  "verify": "Teste save antigo, inválido e recarga.",
  "limits": "Exemplo de validação parcial; faça migração explícita quando suportada.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "save-atomic",
  "category": "Persistência",
  "title": "Registrar falhas de gravação",
  "keywords": "localstorage quota save armazenamento",
  "symptom": "Interface informa salvamento apesar de quota cheia.",
  "solution": "Trate erro de storage antes de confirmar sucesso.",
  "example": "try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { reportSaveError(e); }",
  "verify": "Simule quota e confirme que não aparece sucesso.",
  "limits": "Não apague o save anterior para liberar espaço automaticamente.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "net-sequence",
  "category": "Multiplayer",
  "title": "Ordenação de snapshots",
  "keywords": "p2p webrtc multiplayer snapshot desync",
  "symptom": "Mensagens antigas sobrescrevem estado atual.",
  "solution": "Use sequência por sessão e ignore snapshots obsoletos.",
  "example": "if (packet.seq <= lastSeq) return; lastSeq = packet.seq;",
  "verify": "Entregue pacotes duplicados e fora de ordem.",
  "limits": "Valide payload, origem e reset de sessão; exemplo dentro de handler.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "net-interp",
  "category": "Multiplayer",
  "title": "Interpolação de estado remoto",
  "keywords": "multiplayer lag jitter interpolacao",
  "symptom": "Entidades remotas saltam entre snapshots.",
  "solution": "Interpola estados com buffer temporal e fator limitado.",
  "example": "const t = Math.max(0, Math.min(1, (renderTime-a.time)/(b.time-a.time)));",
  "verify": "Simule jitter e atraso; verifique suavidade.",
  "limits": "Exige b.time > a.time e relógio compatível.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "perf-pool",
  "category": "Desempenho",
  "title": "Reutilização de objetos",
  "keywords": "pool gc garbage projeteis particulas fps",
  "symptom": "Coleta de lixo causa picos durante combate.",
  "solution": "Reutilize objetos de ciclo de vida curto com limite de pool.",
  "example": "const projectile = free.pop() || createProjectile();",
  "verify": "Meça p95 de frame time durante combate repetido.",
  "limits": "Resete todos os campos ao reutilizar; limite crescimento.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "perf-profile",
  "category": "Desempenho",
  "title": "Medição de frame time",
  "keywords": "fps benchmark performance cpu gpu otimizar",
  "symptom": "Otimização sem métrica não mostra resultado.",
  "solution": "Meça uma cena reproduzível com aquecimento e distribuição de tempos.",
  "example": "const frameMs = performance.now() - frameStart; samples.push(frameMs);",
  "verify": "Compare mediana e p95 na mesma máquina e cena.",
  "limits": "Esse tempo mede o trecho instrumentado, não necessariamente GPU; limite amostras.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "qa-regression",
  "category": "Qualidade",
  "title": "Reprodução mínima e regressão",
  "keywords": "bug teste regressao qa reproduzir",
  "symptom": "Correções aparentemente resolvem bug mas quebram outra mecânica.",
  "solution": "Registre estado inicial, entrada, resultado esperado e observado.",
  "example": "const result = { scenario, expected, observed, passed: expected === observed };",
  "verify": "Reproduza antes/depois com cenário idêntico.",
  "limits": "Igualdade simples serve apenas para valores comparáveis.",
  "evidence": "CURATED_REFERENCE"
 },
 {
  "id": "arch-modules",
  "category": "Arquitetura",
  "title": "Separar simulação de apresentação",
  "keywords": "arquitetura modulo engine runtime renderer",
  "symptom": "Código monolítico dificulta mudanças.",
  "solution": "Separe estado, update, render e input com interfaces explícitas.",
  "example": "update(state, input, dt); render(state);",
  "verify": "Teste lógica sem DOM e depois integração visual.",
  "limits": "Exemplo de contrato; preserve ordem e efeitos existentes.",
  "evidence": "CURATED_REFERENCE"
 }
];
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const stop=new Set(['que','com','para','uma','dos','das','sem','jogo','erro','melhorar','corrigir','problema','como','fazer','mais','esta','esse','isto','isso','the','and']);
const tokens=s=>[...new Set((normalize(s).match(/[a-z0-9_$]{2,}/g)||[]).filter(w=>!stop.has(w)))];
const index=rows.map(r=>({r,kw:new Set(tokens(r.keywords)),title:new Set(tokens(r.title)),sym:new Set(tokens(r.symptom))}));
function search(query,opt={}){
 const q=tokens(String(query||'').slice(0,12000));
 const cat=String(opt.category||'');
 const limit=Number.isInteger(opt.limit)?Math.max(0,Math.min(50,opt.limit)):6;
 if(!q.length)return [];
 return index.filter(x=>!cat||x.r.category===cat).map(x=>({row:x.r,score:q.reduce((s,w)=>s+(x.kw.has(w)?5:0)+(x.title.has(w)?4:0)+(x.sym.has(w)?2:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.row.id.localeCompare(b.row.id)).slice(0,limit).map(x=>({...x.row,score:x.score}));
}
function list(category=''){return rows.filter(r=>!category||r.category===category).map(r=>({...r}));}
function categories(){return [...new Set(rows.map(r=>r.category))].sort();}
function mount(panel){
 if(!panel)return;const $=id=>panel.querySelector('#'+id);
 const cat=$('forge06-category');
 for(const name of categories()){const o=document.createElement('option');o.value=name;o.textContent=name;cat.append(o);}
 function render(){
  const q=$('forge06-query').value.trim(),category=cat.value;
  const results=q?search(q,{category,limit:12}):list(category);
  $('forge06-status').textContent=results.length+' referência(s) · '+rows.length+' no catálogo. Exemplos não executados.';
  const listEl=$('forge06-list');listEl.replaceChildren();
  for(const r of results){const card=document.createElement('article');card.className='agent01-card';
   for(const [tag,txt] of [['strong',r.title],['p',r.category+' · '+r.symptom],['p',r.solution],['pre',r.example],['p','Teste: '+r.verify],['p','Limite: '+r.limits]]){
    const el=document.createElement(tag);el.textContent=txt;if(tag==='pre'){el.style.whiteSpace='pre-wrap';el.style.overflowWrap='anywhere';}card.append(el);
   }listEl.append(card);
  }if(!results.length)listEl.textContent='Nenhum conhecimento correspondente. Tente termos específicos.';
 }
 $('forge06-search').addEventListener('click',render);cat.addEventListener('change',render);
 $('forge06-status').textContent=rows.length+' referências offline em '+categories().length+' categorias.';
}
const api={search,list,categories,count:rows.length,mount};
root.GameForgeForgeKnowledge=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
