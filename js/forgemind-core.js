/* FORGE-AI-01 — offline, deterministic decision support, not a language model. */
(function(root){
'use strict';
function evaluate(input={},deps={}){
 const development=deps.development||root.GameForgeDevelopment||(typeof require==='function'?require('./development-engine'):null);
 const routing=deps.routing||root.GameForgeStudioOrchestrator||(typeof require==='function'?require('./studio-orchestrator'):null);
 const knowledge=deps.knowledge||root.GameForgeRepoKnowledge||(typeof require==='function'?require('./repository-knowledge'):null);
 const instruction=String(input.instruction||'').trim();
 if(!instruction)throw Error('Descreva uma melhoria.');
 if(instruction.length>12000)throw Error('Pedido excede 12.000 caracteres.');
 if(!input.spec||typeof input.files?.['game.js']!=='string')throw Error('Crie ou restaure um jogo antes de consultar a ForgeMind.');
 const plan=development.plan(instruction,input.spec,input.files);
 const route=plan.orchestration||routing.plan({instruction,spec:input.spec,files:input.files});
 const tasks=plan.tasks.map(t=>({title:t.title,possible:!!t.possible,reason:t.rationale}));
 const pending=Array.from(new Set(plan.pending||[]));
 const restrictions=route.restrictions||[],protectedFiles=route.protectedFiles||[];
 const references=knowledge.learningPlan(instruction,4).references;
 const library=root.GameForgeForgeKnowledge||(typeof require==='function'?require('./forgemind-knowledge'):null);
 const techniques=library?library.search(instruction,{limit:4}):[];
 const hasLocal=!!plan.supported&&tasks.some(t=>t.possible);
 const next=restrictions.length||protectedFiles.length?'REVIEW_REQUIRED':hasLocal&&!pending.length&&tasks.every(t=>t.possible)?'LOCAL_CANDIDATE':hasLocal?'PARTIAL_REVIEW':'EXTERNAL_OR_MANUAL';
 const reasons={REVIEW_REQUIRED:'Há restrições explícitas: revise o escopo antes de preparar qualquer proposta.',LOCAL_CANDIDATE:'Há regras locais compatíveis; prepare uma proposta no motor de evolução e revise o diff.',PARTIAL_REVIEW:'Apenas parte do pedido parece coberta; divida o trabalho e revise.',EXTERNAL_OR_MANUAL:'O motor local não identificou uma alteração suportada; encaminhe manualmente para um especialista.'};
 return {version:1,checkpoint:'FORGE-AI-01',mode:'DETERMINISTIC_ADVISORY',next,reason:reasons[next],tasks,pending,restrictions,protectedFiles,references,techniques,tests:plan.tests||[],execution:'NOT_RUN',approvalRequired:true};
}
function mount(panel,getInput){
 if(!panel)return;
 const $=id=>panel.querySelector('#'+id);
 function show(){
  $('forge01-result').replaceChildren();
  try{
   const r=evaluate(getInput());
   const add=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;$('forge01-result').append(el);};
   $('forge01-status').textContent=r.reason;
   add('strong','Recomendação da ForgeMind');
   for(const t of r.tasks)add('p',(t.possible?'Regra candidata: ':'Não suportado: ')+t.title+' — '+t.reason);
   for(const p of r.pending)add('p','Pendente: '+p);
   for(const p of r.restrictions)add('p','Restrição: '+p);
   add('strong','Referências do catálogo (não aplicadas)');
   if(!r.references.length)add('p','Nenhuma referência correspondente.');
   for(const ref of r.references){add('p',ref.title+' · '+ref.repository+'/'+ref.path+' — '+ref.lesson);add('p','Verificar: '+ref.verify);}
   add('strong','Biblioteca de programação (não aplicada)');
   for(const t of r.techniques){add('p',t.title+' — '+t.solution);add('p','Teste: '+t.verify+' | Limite: '+t.limits);}
   if(!r.techniques.length)add('p','Nenhuma técnica correspondente.');
   add('strong','Memória de soluções revisadas (não aplicadas)');
   try{
    const matches=root.GameForgeForgeMemory?.open(root.localStorage).search(getInput().instruction,4)||[];
    if(!matches.length)add('p','Nenhuma solução correspondente.');
    for(const m of matches){add('p',m.title+' · '+m.project+' — '+m.solution);add('p','Origem: '+m.source+' | Evidência declarada: '+m.evidence);}
   }catch(e){add('p','Memória indisponível: '+e.message);}
   add('strong','Histórico de QA relacionado (não prova correção)');
   try{
    const history=root.GameForgeForgeEvidence?.open(root.localStorage).search(getInput().instruction,4)||[];
    if(!history.length)add('p','Nenhuma observação relacionada.');
    for(const q of history)add('p',root.GameForgeForgeEvidence.describe(q)+' · '+q.project+' · '+q.instruction+' | alertas '+(q.before?.issues??'sem referência')+' → '+(q.after?.issues??'não observado'));
   }catch(e){add('p','Histórico indisponível: '+e.message);}
   add('strong','Especialistas internos');
   const b=document.createElement('button');b.type='button';b.className='outline small';b.textContent='Abrir coordenador de especialistas';b.addEventListener('click',()=>{const target=document.getElementById('forge10-panel');if(target){const d=target.closest('details');if(d)d.open=true;target.scrollIntoView({block:'start'});}});$('forge01-result').append(b);
   add('strong','Testes necessários (não executados)');
   for(const t of r.tests)add('p',t);
  }catch(e){$('forge01-status').textContent=e.message;}
 }
 $('forge01-evaluate').addEventListener('click',show);
}
root.GameForgeForgeMind={evaluate,mount};
if(typeof module!=='undefined')module.exports=root.GameForgeForgeMind;
})(typeof globalThis!=='undefined'?globalThis:this);
