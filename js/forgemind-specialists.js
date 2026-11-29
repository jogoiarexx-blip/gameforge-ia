/* FORGE-AI-10 — deterministic specialist coordinator, no LLM, shell or writes. */
(function(root){
'use strict';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const specialists=[
 {id:'programmer',name:'Programação e correção',pattern:/\b(?:javascript|typescript|codigo|funcao|referenceerror|typeerror|syntaxerror|undefined|import|404|bug|corrig\w*)\b/,categories:['JavaScript','Web','Arquitetura'],recipes:['reference','null','syntax','asset'],steps:['Localizar a ocorrência e conferir escopo/importação.','Revisar candidatos lexicais no painel de correções; não inventar funções vazias.'],panel:'forge05-panel'},
 {id:'graphics',name:'Gráficos e shaders',pattern:/\b(?:graf\w*|shader\w*|webgl|three\.js|textur\w*|sombra\w*|ilumin\w*|glb|gltf|animac\w*|hud)\b/,categories:['Three.js','Animação','Web'],recipes:['lighting','animation','asset'],steps:['Identificar versão, material, luz e configuração do renderer.','Comparar imagem e custo da cena antes/depois.'],panel:'forge04-panel'},
 {id:'performance',name:'Desempenho',pattern:/\b(?:fps|lag|trav\w*|otimiz\w*|desempenho|lod|draw calls?|cpu|gpu|vram|ram|memoria)\b/,categories:['Desempenho','Three.js','Procedural'],recipes:['fps'],steps:['Medir a prévia antes de alterar qualidade.','Comparar na mesma fase, resolução e máquina; não confundir contadores com tempo GPU.'],panel:'forge09-panel'},
 {id:'physics',name:'Física e colisões',pattern:/\b(?:fisica|colis\w*|hitbox\w*|atravess\w*|gravidade|tunneling|collider\w*)\b/,categories:['Física','Jogabilidade'],recipes:['collision','camera'],steps:['Separar collider e representação visual; verificar delta e escala.','Testar quinas, piso, velocidade alta e FPS baixo.'],panel:'forge04-panel'},
 {id:'npc',name:'IA de NPCs',pattern:/\b(?:npc\w*|inimig\w*|boss|chef\w*|patrulh\w*|pathfinding|pedestr\w*|persegu\w*)\b/,categories:['IA de jogo','Física'],recipes:['npc'],steps:['Conferir estados, navegação e limites de atualização.','Reproduzir transições de ataque, morte e reinício.'],panel:'forge06-panel'},
 {id:'network',name:'Multiplayer e P2P',pattern:/\b(?:p2p|multiplayer|webrtc|desync|sincroniz\w*|reconex\w*|snapshot\w*|latencia)\b/,categories:['Multiplayer','Persistência'],recipes:['network'],steps:['Conferir autoridade, mensagens, validação e sessão.','Testar dois clientes, atraso e reconexão; não confundir dois controles com P2P.'],panel:'forge06-panel'},
 {id:'gameplay',name:'Criação de mecânicas',pattern:/\b(?:gdd|mecanica\w*|missao|missoes|campanha|fase\w*|inventar\w*|crafting|futebol|bola|corrida|controle\w*|save|checkpoint|sobreviv\w*|moviment\w*)\b/,categories:['Jogabilidade','Entrada','Persistência','Procedural'],recipes:['save','mobile','camera'],steps:['Verificar os contratos do runtime e preservar o GDD.','Preparar somente mecânicas compatíveis; marcar sistemas inéditos como pendentes.'],panel:'forge08-panel'},
 {id:'emulation',name:'Emulação e recompilação',pattern:/\b(?:emula\w*|recomp\w*|decomp\w*|rpcs3|ghidra|ps[123]|snes|ppu|spu|rsx|opcode|mailbox|spurs|hle|mips|6502)\b/,categories:[],recipes:[],steps:['Fixar plataforma, edição, hash, revisão e roteiro reproduzível.','Localizar primeira divergência contra referência; comparar registradores, memória, sincronização ou buffers gráficos conforme o sintoma.','Encaminhar logs ao laboratório de emulação existente; não aplicar stubs de sucesso nem endereços presumidos.'],panel:null},
 {id:'quality',name:'Testes e regressões',pattern:/\b(?:teste\w*|qa|regress\w*|valid\w*|benchmark|erro\w*|falh\w*)\b/,categories:['Qualidade'],recipes:[],steps:['Registrar estado inicial, entrada e resultado esperado.','Executar teste específico e QA geral após aprovação; ausência de novos alertas não prova resolução.'],panel:'forge07-panel'}
];
const stop=new Set(['que','com','para','uma','dos','das','sem','jogo','melhorar','corrigir','problema']);
function dep(name,local){return root[name]||(typeof require==='function'?require(local):null);}
function positive(text){return norm(text).split(/[;\n.!?]+|\bmas\b|\bporem\b/).map(s=>s.split(/\b(?:nao|sem|nunca|evitar|preservar|manter|mantenha)\b/)[0]).join(' ');}
function select(instruction,log,mode){
 const p=positive(instruction),l=norm(log);
 if(mode&&mode!=='auto'){const s=specialists.find(x=>x.id===mode);if(!s)throw Error('Especialista inválido.');return [s];}
 return specialists.filter(s=>s.pattern.test(p)||s.pattern.test(l));
}
function coordinate(input={},options={},deps={}){
 const instruction=String(input.instruction||'').trim(),log=String(input.log||'');
 if(!instruction&&!log.trim())throw Error('Descreva um problema ou informe um log.');
 if(instruction.length>4000||log.length>12000)throw Error('Pedido ou log excede o limite.');
 const files=input.files||{},query=instruction+'\n'+log,mode=options.mode||'auto';
 const router=deps.router||dep('GameForgeStudioOrchestrator','./studio-orchestrator');
 const library=deps.library||dep('GameForgeForgeKnowledge','./forgemind-knowledge');
 const repo=deps.repo||dep('GameForgeRepoKnowledge','./repository-knowledge');
 const diagnostic=deps.diagnostic||dep('GameForgeForgeStatic','./forgemind-static');
 const mechanics=deps.mechanics||dep('GameForgeForgeMechanics','./forgemind-mechanics');
 const route=router.plan({instruction,files,spec:input.spec});
 const chosen=select(instruction,log,mode),unknown=chosen.length===0;
 if(chosen.length&&!chosen.some(s=>s.id==='quality'))chosen.push(specialists.find(s=>s.id==='quality'));
 const warnings=[],protectedFiles=route.protectedFiles||[];
 let report=null;
 if(Object.keys(files).length&&chosen.some(s=>s.id!=='emulation'&&s.id!=='quality')){
  try{report=diagnostic.diagnose({query:instruction,log,files});}catch(e){warnings.push('Diagnóstico de código indisponível: '+e.message);}
 }
 const rows=chosen.map(s=>{
  const techniques=s.categories.flatMap(category=>library.search(query,{category,limit:2})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,4);
  const recipes=(report?.recipes||[]).filter(r=>s.recipes.includes(r.id));
  let findings=[],references=[],availableMechanics=[];
  if(s.id==='programmer')findings=(report?.suggestions||[]).filter(r=>!protectedFiles.includes(r.file)).slice(0,8).map(r=>({file:r.file,line:r.line,description:r.expression+' → '+r.proposedExpression,evidence:'LEXICAL_CANDIDATE'}));
  if(s.id==='gameplay'&&files['game.js']){
   try{availableMechanics=mechanics.inspect(input).templates.map(t=>({id:t.id,name:t.name,checks:t.checks}));}catch(e){warnings.push('Mecânicas configuráveis indisponíveis: '+e.message);}
  }
  if(s.id==='emulation')references=repo.learningPlan(query,4).references.filter(r=>/\b(?:emula\w*|recomp\w*|decomp\w*|rpcs3|ppu|spu|rsx|snes|ps[123]|opcode|mips|6502)\b/.test(norm(r.repository+' '+r.title+' '+r.lesson)));
  const history=options.evidence?.search?options.evidence.search(query,4):[];
  return {id:s.id,name:s.name,mode:'STATIC_ADVISORY',status:'ANALYZED',steps:[...s.steps],techniques,recipes,findings,references,availableMechanics,panel:s.panel,history:s.id==='quality'?history:[],execution:'NOT_RUN',writes:false};
 });
 const tasks=rows.map((r,i)=>({order:i+1,specialist:r.id,action:r.steps[0],status:'REVIEW_REQUIRED'}));
 return {checkpoint:'FORGE-AI-10',mode:'STATIC_COORDINATION',instruction,selected:rows,tasks,restrictions:route.restrictions||[],protectedFiles,warnings:[...warnings,...(report?.warnings||[])],unresolved:unknown?['Nenhum especialista corresponde ao pedido; informe sintomas e contexto.']:[],diagnostic:report?{filesScanned:report.filesScanned,skipped:report.skipped,locations:report.locations,symbols:report.symbols}:null,approvalRequired:true,execution:'NOT_RUN',writes:false};
}
function mount(panel,getInput){
 if(!panel)return;const $=id=>panel.querySelector('#'+id),status=t=>{$('forge10-status').textContent=t;};
 let last=null;
 for(const s of specialists){const o=document.createElement('option');o.value=s.id;o.textContent=s.name;$('forge10-mode').append(o);}
 function add(container,tag,text){const e=document.createElement(tag);e.textContent=text;container.append(e);return e;}
 $('forge10-run').addEventListener('click',()=>{
  last=null;$('forge10-export').disabled=true;$('forge10-result').replaceChildren();
  try{
   let evidence=null;try{evidence=root.GameForgeForgeEvidence?.open(root.localStorage);}catch{}
   const i=getInput();last=coordinate({...i,instruction:$('forge10-query').value.trim()||i.instruction,log:$('forge10-log').value},{mode:$('forge10-mode').value,evidence});
   const result=$('forge10-result');
   add(result,'p','Coordenador: '+last.selected.length+' especialista(s) consultado(s). Nenhuma tarefa executada.');
   for(const p of last.restrictions)add(result,'p','Restrição: '+p);
   for(const p of last.unresolved)add(result,'p',p);
   for(const r of last.selected){
    const card=document.createElement('article');card.className='agent01-card';add(card,'strong',r.name);
    for(const s of r.steps)add(card,'p',s);
    for(const t of r.techniques)add(card,'p',t.title+' — '+t.solution+' | Teste: '+t.verify);
    for(const q of r.recipes)add(card,'p',q.title+' — '+q.solution);
    for(const f of r.findings)add(card,'p',f.file+':'+f.line+' · '+f.description);
    for(const m of r.availableMechanics)add(card,'p','Contrato disponível: '+m.name);
    for(const ref of r.references)add(card,'p','Referência: '+ref.repository+'/'+ref.path+' — '+ref.lesson);
    for(const q of r.history)add(card,'p','Histórico não conclusivo: '+q.status+' · '+q.project+' · '+q.instruction);
    if(r.panel){const b=add(card,'button','Abrir ferramenta');b.type='button';b.className='outline small';b.addEventListener('click',()=>{const target=document.getElementById(r.panel);if(target){const d=target.closest('details');if(d)d.open=true;target.scrollIntoView({block:'start'});}});}
    if(r.id==='emulation')add(card,'p','Integração com ai/emulation depende da consolidação da branch principal. Nenhum emulador foi executado.');
    result.append(card);
   }
   for(const w of last.warnings)add(result,'p',w);
   status('Plano de especialistas pronto para revisão.');$('forge10-export').disabled=false;
  }catch(e){status(e.message);}
 });
 $('forge10-export').addEventListener('click',()=>{if(!last)return;const url=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='FORGEMIND_ESPECIALISTAS.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
const api={coordinate,mount,count:specialists.length+1};
root.GameForgeForgeSpecialists=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
