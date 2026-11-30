/* GF-AI-15 — independent native game factory; generation and smoke QA, no project mutation. */
(function(root){
'use strict';
function brief(value){
 const text=String(value||'').trim();
 if(!text||text.length>120000)throw Error('Informe ideia ou GDD de até 120 mil caracteres.');
 const normalized=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/(?:^|\n)\s*(?:genero|estilo)\s*:\s*futebol\b|\b(?:jogo de futebol|simulador de futebol|futebol raiz 2002)\b/.test(normalized))throw Error('Futebol usa o laboratório esportivo; este fluxo não gera esse motor.');
 return text;
}
function classify(qa){
 if(!qa?.ok)return 'SMOKE_FAILED';
 const s=qa.summary;
 if(!s||!Array.isArray(s.issues)||s.issues.some(i=>i.severity==='error'))return 'SMOKE_FAILED';
 if(s.issues.length||!s.telemetryAvailable||!Number.isFinite(s.framesAdvanced)||s.framesAdvanced<=0)return 'SMOKE_INCONCLUSIVE';
 return 'SMOKE_OBSERVED';
}
async function build(input,ad){
 const gdd=brief(input.gdd),update=ad.onUpdate||(()=>{});
 update('Interpretando GDD completo…');
 const spec=ad.parse(gdd);
 if(!spec||spec.designIR?.blocked?.length||['planned','blocked'].includes(spec.engineAvailability?.status))throw Error('Requisitos incompatíveis ou motor indisponível. Consulte o editor principal.');
 update('Gerando arquivos independentes…');
 const files={...ad.generate(spec,gdd)};
 if(!['index.html','game.js','style.css'].every(p=>typeof files[p]==='string'&&files[p].trim()))throw Error('Gerador retornou arquivos incompletos.');
 const command=gdd.slice(0,4000);
 const plan=ad.plan({instruction:command,spec,files});
 const lessons=ad.recall?ad.recall(command,spec.title):null;
 const report={version:'GF-AI-15',title:spec.title,genre:spec.genre,dimension:spec.dimension,stages:spec.stages?.length||0,planning:{roles:plan.agents,targets:plan.targets,excerptOnly:gdd.length>4000,execution:'native-generator-only'},requirements:{applied:spec.implementation?.applied||[],pending:spec.implementation?.pending||[],warnings:spec.implementation?.warnings||[]},lessons,projectMutated:false,gameplayVerified:false,published:false};
 files['PLANO_AGENTES_STUDIO.md']=ad.planReport(plan);
 files['GDD_original.md']=gdd;
 const html=ad.shell(spec.title,files['style.css'],files['game.js'],true,files);
 update('Executando teste curto em cópia independente…');
 let qa;
 try{qa=await ad.test(html,spec.genre,update);}catch(e){qa={ok:false,error:String(e.message||e).slice(0,500)};}
 report.qa=qa;report.status=classify(qa);
 report.limitations=['Motor determinístico existente, não geração livre por LLM.','Planejamento especializado não significa execução de agentes independentes.','Teste curto não valida campanha, qualidade artística, save, P2P ou FPS.','Requisitos pendentes permanecem pendentes.','Sem correção autônoma de jogos novos nesta etapa.'];
 files['RELATORIO_GF_AI_15.json']=JSON.stringify(report,null,2);
 return {files,report};
}
function setup(doc,win){
 const $=id=>doc.getElementById('gf-factory-'+id);if(!$('run'))return;
 let result=null,busy=false;
 const status=s=>$('status').textContent=s;
 function clear(){result=null;$('export').disabled=true;$('report').textContent='';}
 $('brief').addEventListener('input',()=>{if(!busy)clear();});
 $('copy').addEventListener('click',()=>{if(busy)return;$('brief').value=doc.getElementById('gdd').value;clear();status('GDD copiado. O original permanece intacto.');});
 $('run').addEventListener('click',async()=>{
  if(busy)return;busy=true;clear();$('run').disabled=$('copy').disabled=$('brief').disabled=true;
  try{
   result=await build({gdd:$('brief').value},{parse:gdd=>win.GameForgeParser.parseGdd(gdd),generate:win.GameForgeGenerator.generate,plan:win.GameForgeStudioOrchestrator.plan,planReport:win.GameForgeStudioOrchestrator.report,shell:win.GameForgeGenerator.shell,recall:(q,p)=>win.GameForgeEngineeringMemory.safeSearch(win.localStorage,q,p),test:win.GameForgeCandidateQA.single,onUpdate:status});
   $('report').textContent=JSON.stringify(result.report,null,2);
   $('export').disabled=result.report.status==='SMOKE_FAILED';
   status(result.report.status==='SMOKE_OBSERVED'?'Protótipo gerado; teste curto sem alertas. Revise antes de publicar.':result.report.status==='SMOKE_INCONCLUSIVE'?'Protótipo gerado; teste inconclusivo. ZIP de rascunho disponível, revisão obrigatória.':'Teste falhou; exportação bloqueada. Ajuste o GDD e tente novamente.');
  }catch(e){status(e.message);}finally{busy=false;$('run').disabled=$('copy').disabled=$('brief').disabled=false;}
 });
 $('export').addEventListener('click',()=>{if(!result||result.report.status==='SMOKE_FAILED'||busy)return;try{
  if(result.report.status==='SMOKE_INCONCLUSIVE'&&!win.confirm('O teste não foi conclusivo. Baixar somente como rascunho para revisão?'))return;
  const blob=win.GameForgeZip.zipFiles(result.files),url=win.URL.createObjectURL(blob),a=doc.createElement('a');
  a.href=url;a.download='gameforge-bot-'+(result.report.status==='SMOKE_OBSERVED'?'prototipo':'rascunho')+'.zip';a.click();setTimeout(()=>win.URL.revokeObjectURL(url),15000);
 }catch(e){status(e.message);}});
}
const api={brief,classify,build,setup};if(typeof module!=='undefined')module.exports=api;else{root.GameForgeGameFactory=api;setup(document,root);}
})(typeof globalThis!=='undefined'?globalThis:this);
