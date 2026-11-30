/* GF-AI-08: bot-assisted workflow; Studio owns all mutations. */
(function(root){
'use strict';
const actions={create:'generate',improve:'improve',expand:'improve',fix:'qa-run'};
function prepare({kind,instruction='',gdd='',context},adapters){
 if(!Object.hasOwn(actions,kind))throw Error('Modo inválido.');
 const command=instruction.trim()||(kind==='create'?gdd.trim():'');
 if(!command)throw Error('Escreva o pedido antes de analisar.');
 if(command.length>4000)throw Error('Resuma o pedido do bot em até 4000 caracteres. O GDD integral permanece no Studio.');
 if(kind!=='create'&&!context?.active)throw Error('Crie ou abra um projeto primeiro.');
 const files=kind==='create'?{}:context.files;
 const report=adapters.cycle({command,files},adapters.agentAdapters,adapters.run);
 const lessons=adapters.retrieve?adapters.retrieve(command,context?.name||""):null;
 return {kind,command,action:actions[kind],report,lessons,omitted:kind==='create'?0:context.omitted,canContinue:report.status!=='partial',projectMutated:false,gameplayVerified:false};
}
function same(a,b){
 if(a.kind!==b.kind||a.instruction!==b.instruction||a.gdd!==b.gdd||a.projectKey!==b.projectKey)return false;
 const x=a.context,y=b.context;if(x.name!==y.name||x.active!==y.active||x.omitted!==y.omitted)return false;
 const keys=Object.keys(x.files);return keys.length===Object.keys(y.files).length&&keys.every(k=>Object.hasOwn(y.files,k)&&x.files[k]===y.files[k]);
}
function setup(doc,win){
 const $=id=>doc.getElementById(id),plan=$('gf-gamebot-plan'),next=$('gf-gamebot-next');if(!plan||!next)return;
 let last=null,busy=false;
 const status=s=>$('gf-gamebot-status').textContent=s;
 function snapshot(){
  let context=null;
  const receive=e=>{context=e.detail;};
  doc.addEventListener('gameforge:ai-project-context',receive,{once:true});
  try{doc.dispatchEvent(new win.CustomEvent('gameforge:ai-request-project'));}finally{doc.removeEventListener('gameforge:ai-project-context',receive);}
  if(!context)throw Error('Contexto do Studio indisponível.');
  const selected=$('gf-gamebot-mode').value;
  const kind=selected!=='auto'?selected:Object.keys(actions).find(k=>$('gf-quick-'+k).getAttribute('aria-pressed')==='true')||'create';
  return {kind,instruction:$('instruction').value,gdd:$('gdd').value,projectKey:$('project-name').value,context:{...context,active:!$('gf-quick-improve').disabled}};
 }
 plan.addEventListener('click',async()=>{
  if(busy)return;busy=true;plan.disabled=true;next.disabled=true;last=null;$('gf-gamebot-report').textContent='';
  try{
   const input=snapshot();status('Carregando e executando agentes locais…');
   if(!await win.GameForgeStudioAI.load())throw Error('Não foi possível carregar os módulos da IA.');
   let model=null;
   try{const r=await win.fetch('./ai/neural/model.json');if(r.ok)model=await r.json();}catch{}
   const result=prepare(input,{cycle:win.GameForgeAgentCycle.cycle,run:win.GameForgeAgents.run,retrieve:(q,p)=>win.GameForgeEngineeringMemory.safeSearch(win.localStorage,q,p),agentAdapters:{network:win.GameForgeNeural,model,graph:win.GameForgeStudioIntelligence.dependencyGraph,knowledge:win.GameForgeRepoKnowledge,codeLab:win.GameForgeCodeLab,emulation:win.GameForgeEmulationLab,memory:win.GameForgeEmulationMemory}});
   $('gf-gamebot-report').textContent=JSON.stringify(result,null,2);$('gf-gamebot-details').open=true;
   if(!same(input,snapshot()))throw Error('O projeto ou pedido mudou durante a análise. Analise novamente.');
   if(result.canContinue){last={input,result};next.disabled=false;}
   const count=result.report.events.filter(e=>e.status==='executed').length;
   status(count+' etapas executadas pelo bot; '+result.omitted+' arquivos omitidos. '+(model?'Rede neural disponível. ':'Somente regras (pesos indisponíveis). ')+(result.canContinue?'Revise o relatório e continue no Studio.':'Falha parcial: revise o relatório antes de repetir.')+' Candidatos do bot não são aplicados.');
  }catch(e){status(e.message);}finally{busy=false;plan.disabled=false;}
 });
 next.addEventListener('click',()=>{
  if(!last)return;
  try{
   if(!same(last.input,snapshot()))throw Error('O pedido ou projeto mudou. Analise novamente.');
   const action=$(last.result.action);if(!action||action.disabled)throw Error('Ação indisponível: finalize ou descarte propostas pendentes.');
   next.disabled=true;last=null;
   for(let p=action.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
   action.click();status('Ação encaminhada ao Studio. A geração, aprovação e os testes usam os controles normais; confira o resultado.');
  }catch(e){next.disabled=true;last=null;status(e.message);}
 });
}
const api={prepare,same,setup};if(typeof module!=='undefined')module.exports=api;else{root.GameForgeGameWorkflow=api;setup(document,root);}
})(typeof globalThis!=='undefined'?globalThis:this);
