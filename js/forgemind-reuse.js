/* FORGE-AI-11 — repository references and typed, portable mechanic presets. */
(function(root){
'use strict';
const refs=[
 {
  "id": "mare-inventory",
  "project": "Maré Perdida",
  "repository": "jogoiarexx-blip/mare-perdida",
  "commit": "0822dfa3863c18da8faea0bab0437d11b2aadab0",
  "path": "src/player/Inventory.ts",
  "blob": "1915449afd243faa3573ea4325d216985d360837",
  "title": "Inventário e crafting",
  "keywords": "inventario crafting receita mochila hotbar barra rapida",
  "summary": "Inventário por slots com empilhamento, excedente explícito e operações de consumo/fabricação.",
  "dependencies": "ITEMS, RecipeDef, esquema de slots e regras de capacidade.",
  "verify": "Adaptar catálogo de itens e persistência antes de implementar; testar capacidade, custos repetidos e excedentes.",
  "license": "Não revalidada; referência conceitual, sem redistribuição.",
  "status": "REFERENCE_ONLY"
 },
 {
  "id": "mare-chunks",
  "project": "Maré Perdida",
  "repository": "jogoiarexx-blip/mare-perdida",
  "commit": "0822dfa3863c18da8faea0bab0437d11b2aadab0",
  "path": "src/world/ChunkLayout.ts",
  "blob": "fa25961079a07a4c984e60c9a16010f509150ac4",
  "title": "Chunks e ilhas",
  "keywords": "chunk procedural ilha mundo seed lod mapa",
  "summary": "Chaves por coordenadas, RNG por região e perfis de altura por bioma.",
  "dependencies": "SeededRng, escala de mundo, contratos de altura e save regional.",
  "verify": "Reimplementar interface de coordenadas; testar negativos, bordas e ordem de geração.",
  "license": "Não revalidada; referência conceitual, sem redistribuição.",
  "status": "REFERENCE_ONLY"
 },
 {
  "id": "football-ball",
  "project": "Futebol Raiz 2002",
  "repository": "jogoiarexx-blip/Futebol-Raiz-2002",
  "commit": "b859ed1efbd7f64d72c969320440af5687723b59",
  "path": "src/game/ball.js",
  "blob": "6480a01aee2ef26ef5f28b0fa98f16c4332fc6f1",
  "title": "Física da bola e posse",
  "keywords": "futebol bola passe chute posse kickoff fisica",
  "summary": "Delega física livre e previsão ao GameForgeSports; aquisição e posse dependem de estado da partida.",
  "dependencies": "GameForgeSports, jogadores, clima, regras da partida e funções de input.",
  "verify": "Usar o contrato de física disponível na main após integração; testar passe, posse, saída e reinício.",
  "license": "Não revalidada; referência conceitual, sem redistribuição.",
  "status": "REFERENCE_ONLY"
 },
 {
  "id": "football-p2p",
  "project": "Futebol Raiz 2002",
  "repository": "jogoiarexx-blip/Futebol-Raiz-2002",
  "commit": "b859ed1efbd7f64d72c969320440af5687723b59",
  "path": "src/network/p2p-core.js",
  "blob": "8b4793fda72ba558648a4816c093cf8a76a6f30b",
  "title": "Sequência e interpolação P2P",
  "keywords": "p2p multiplayer rede jitter snapshot latencia sincronizacao",
  "summary": "Núcleo sem transporte com sequência, estimativa de jitter, interpolação e extrapolação limitada.",
  "dependencies": "Contrato de snapshots, relógio, transporte e validação de mensagens.",
  "verify": "Integrar núcleo P2P da main sem duplicá-lo; simular atraso, perda e pacotes fora de ordem; testar dois clientes.",
  "license": "Não revalidada; referência conceitual, sem redistribuição.",
  "status": "REFERENCE_ONLY"
 },
 {
  "id": "driver-collision",
  "project": "Driver 2",
  "repository": "jogoiarexx-blip/Driver-2-Three-js",
  "commit": "8af1fbca56b23c593ba034472b6879026d38c489",
  "path": "js/physics/vehicle-collisions.js",
  "blob": "43ceb7a9066551fb63c5100b52f3cd62e78877de",
  "title": "Colisões de veículos",
  "keywords": "driver carro veiculo colisao fisica impacto collider",
  "summary": "Classe independente do renderer, dimensões físicas, eixos orientados e contato varrido.",
  "dependencies": "Contrato de posição, heading, velocidade, dimensões e estado de dano.",
  "verify": "Adaptar unidades e integração com física estática; testar cruzamentos, alta velocidade e dano por par.",
  "license": "Não revalidada; referência conceitual, sem redistribuição.",
  "status": "REFERENCE_ONLY"
 },
 {
  "id": "goldeneye-missions",
  "project": "GoldenEye 077",
  "repository": "jogoiarexx-blip/goldeneye-077",
  "commit": "ecd9e6a4fa6b25a2f6f3ae03a27f0dc272fe2298",
  "path": "src/missions.js",
  "blob": "dca1847cb3a29a30463dd173312090bef73afa26",
  "title": "Objetivos por dificuldade",
  "keywords": "goldeneye missao objetivo campanha dificuldade fps",
  "summary": "Dados de missão separam objetivos identificados, tipos e parâmetros por dificuldade.",
  "dependencies": "Executor de objetivos, gatilhos, dificuldade e transição de fase.",
  "verify": "Adaptar somente o contrato conceitual; não importar nomes, roteiro ou assets. Testar saída bloqueada e objetivos por dificuldade.",
  "license": "Não revalidada; referência conceitual, sem redistribuição.",
  "status": "REFERENCE_ONLY"
 }
];
const types={survive:{min:5,max:180},collect:null,eliminate:null,encounter:{min:1,max:24},boss:null,laps:{min:1,max:8},shop:{min:0,max:9999}};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function search(query=''){
 const q=norm(query).match(/[a-z0-9]{3,}/g)||[];
 return refs.map(r=>({r,score:q.reduce((n,w)=>n+(norm(r.keywords+' '+r.title+' '+r.project).includes(w)?1:0),0)})).filter(x=>!q.length||x.score>0).sort((a,b)=>b.score-a.score||a.r.id.localeCompare(b.r.id)).map(x=>({...x.r}));
}
function engine(){return root.GameForgeForgeMechanics||(typeof require==='function'?require('./forgemind-mechanics'):null);}
function parsePreset(raw){
 if(typeof raw!=='string'||raw.length>4096)throw Error('Preset inválido ou excede 4 KB.');
 let x;try{x=JSON.parse(raw);}catch{throw Error('JSON inválido.');}
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!['format','version','mechanic','value','origin'].includes(k))||x.format!=='gameforge.mechanic-preset'||x.version!==1||!Object.hasOwn(types,x.mechanic))throw Error('Formato ou mecânica não suportada.');
 const t=types[x.mechanic];
 if(t?(!Number.isInteger(x.value)||x.value<t.min||x.value>t.max):x.value!==null)throw Error('Parâmetro incompatível.');
 if(typeof x.origin!=='string'||!x.origin.trim()||x.origin.length>120)throw Error('Origem declarada inválida.');
 return {format:x.format,version:1,mechanic:x.mechanic,value:x.value,origin:x.origin};
}
function capture(input={},id,phase){
 const info=engine().inspect(input),template=info.templates.find(t=>t.id===id);
 if(!template)throw Error('Mecânica não suportada no jogo de origem.');
 if(!template.global&&(!Number.isInteger(phase)||phase<0||phase>=info.stages.length))throw Error('Fase inválida.');
 const m=info.source.match(/\bconst GAME_SPEC = (\{[^\n]*\});/),spec=JSON.parse(m[1]),row=spec.stageConfig?.[phase]||{};
 let value=null;
 if(['survive','collect','eliminate'].includes(id)){
  if(row.mission!==id||row.missionSteps?.length||row.npcQuest&&!row.npcQuest.sideQuest)throw Error('Objetivo simples não configurado nesta fase.');
  if(id==='survive')value=row.seconds;
 }else if(id==='encounter')value=row.enemies;
 else if(id==='boss'&&row.boss!=='yes')throw Error('Chefe não configurado explicitamente.');
 else if(id==='laps')value=row.laps;
 else if(id==='shop'){if(spec.combatEconomy?.enabled!==true)throw Error('Loja não ativa.');value=spec.combatEconomy.startingCredits;}
 return parsePreset(JSON.stringify({format:'gameforge.mechanic-preset',version:1,mechanic:id,value:value??null,origin:String(spec.title||'Projeto GameForge').slice(0,120)}));
}
function prepare(input,raw,phase,baseline){
 const preset=parsePreset(raw),info=engine().inspect(input);
 if(info.source!==baseline)throw Error('Projeto mudou desde a seleção.');
 if(!info.templates.some(t=>t.id===preset.mechanic))throw Error('Preset incompatível com o jogo de destino.');
 // Never accept imported code, filenames, arbitrary keys, or executable text.
 const result=engine().prepare(input,{id:preset.mechanic,phase,value:preset.value},baseline);
 return {...result,title:result.title+' (preset reutilizado)',origin:preset.origin,execution:'NOT_RUN'};
}
function mount(panel,getInput,onStage){
 if(!panel)return;const $=id=>panel.querySelector('#'+id),status=t=>{$('forge11-status').textContent=t;};let loaded=null;
 function renderReferences(){
  const el=$('forge11-refs');el.replaceChildren();
  for(const r of search($('forge11-query').value)){
   const card=document.createElement('article');card.className='agent01-card';
   for(const [tag,text] of [['strong',r.project+' · '+r.title],['p',r.summary],['p','Dependências: '+r.dependencies],['p',r.verify],['p',r.license]]){
    const node=document.createElement(tag);node.textContent=text;card.append(node);
   }
   const link=document.createElement('a');link.href='https://github.com/'+r.repository+'/blob/'+r.commit+'/'+r.path;link.textContent=r.path+' · referência';link.target='_blank';link.rel='noopener noreferrer';card.append(link);el.append(card);
  }
  if(!el.children.length)el.textContent='Nenhuma referência correspondente.';
 }
 $('forge11-search').addEventListener('click',renderReferences);
 $('forge11-load').addEventListener('click',()=>{
  loaded=null;$('forge11-kind').replaceChildren();$('forge11-phase').replaceChildren();$('forge11-copy').disabled=true;$('forge11-import').disabled=true;
  try{
   loaded=engine().inspect(getInput());
   for(const t of loaded.templates){const o=document.createElement('option');o.value=t.id;o.textContent=t.name;$('forge11-kind').append(o);}
   loaded.stages.forEach((name,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=(i+1)+' — '+name;$('forge11-phase').append(o);});
   $('forge11-copy').disabled=!loaded.templates.length;$('forge11-import').disabled=!loaded.templates.length;
   status('Jogo selecionado. Exporte configuração existente ou cole preset para preparar proposta.');
  }catch(e){status(e.message);}
 });
 $('forge11-copy').addEventListener('click',()=>{try{const i=getInput();if(!loaded||i.files['game.js']!==loaded.source)throw Error('Atualize o jogo selecionado.');$('forge11-json').value=JSON.stringify(capture(i,$('forge11-kind').value,Number($('forge11-phase').value)),null,2);status('Preset criado. Copie o JSON ou baixe o arquivo; não contém código.');}catch(e){status(e.message);}});
 $('forge11-download').addEventListener('click',()=>{try{const p=parsePreset($('forge11-json').value),url=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='FORGEMIND_MECHANIC_PRESET.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){status(e.message);}});
 $('forge11-import').addEventListener('click',()=>{try{if(!loaded)throw Error('Selecione o jogo de destino.');const i=getInput(),r=prepare(i,$('forge11-json').value,Number($('forge11-phase').value),loaded.source);onStage(r,i,loaded.source);status('Proposta preparada. Origem declarada: '+r.origin+'. Revise e aprove para testar.');loaded=null;$('forge11-import').disabled=true;$('forge11-copy').disabled=true;}catch(e){status(e.message);}});
 renderReferences();
}
const api={search,parsePreset,capture,prepare,mount,count:refs.length};
root.GameForgeForgeReuse=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
