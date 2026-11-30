/* One bounded creation run. Generated code is tested only in the Studio sandbox. */
(function(root){
'use strict';
const QA=root.GameForgeScenarioQA||(typeof require==='function'?require('./scenario-qa'):null);
function sameFiles(a,b){
 const keys=Object.keys(a||{});
 return keys.length===Object.keys(b||{}).length&&keys.every(p=>Object.hasOwn(b,p)&&a[p]===b[p]);
}
function unchanged(before,after){
 return before.request===after.request&&before.projectId===after.projectId&&before.generation===after.generation&&
  before.spec===after.spec&&before.name===after.name&&sameFiles(before.files,after.files);
}
function validateSuite(suite,source){
 if(!QA.validResult(suite,source,source.files))throw Error('Evidências ausentes ou de outro código/pedido.');
 const expected=QA.plan(source).scenarios.filter(s=>s.selected).map(s=>s.id),seen=new Set();
 for(const row of suite.results){
  if(!row||!expected.includes(row.id)||seen.has(row.id)||!['PASS','FAIL','ERROR','INCONCLUSIVE'].includes(row.result))throw Error('Resultado de QA inválido ou duplicado.');
  seen.add(row.id);
 }
 if(expected.some(id=>!seen.has(id)))throw Error('QA incompleto: faltam cenários obrigatórios.');
}
async function run(input,adapters){
 const events=[],step=stage=>{events.push(stage);adapters.onUpdate?.(stage);};
 if(!input.instruction?.trim()&&!input.gdd?.trim())throw Error('Descreva o jogo ou forneça um GDD.');
 step('Interpretando pedido');
 const spec=adapters.parse(input.gdd||'',input.instruction||'',input.options||{});
 if(['blocked','planned'].includes(spec.engineAvailability?.status))throw Error(spec.engineAvailability.reason||'Motor ainda indisponível.');
 if(spec.designIR?.blocked?.length)throw Error('Requisitos incompatíveis: '+spec.designIR.blocked.map(x=>x.label).join(', '));
 step('Gerando projeto candidato');
 const files=adapters.generate(spec,input.gdd||'');
 for(const path of ['index.html','game.js','style.css'])if(typeof files[path]!=='string'||!files[path].trim())throw Error('Geração incompleta: '+path);
 const baseline={...files};
 const source={instruction:input.instruction||'',gdd:input.gdd||'',spec,files};
 step('Testando candidato isolado');
 const suite=await adapters.test(source);
 if(!sameFiles(baseline,files))throw Error('Código alterado durante o QA; gere outro candidato.');
 validateSuite(suite,source);
 const results=suite.results,failed=results.some(r=>['FAIL','ERROR'].includes(r.result));
 const pending=(spec.implementation?.pending||[]).map(x=>x.description||String(x));
 const uncertain=pending.length>0||results.some(r=>r.result!=='PASS');
 const report={version:1,status:failed?'TEST_FAILED':uncertain?'NEEDS_REVIEW':'OBSERVED_PARTIAL',
  events,pending,results,genre:spec.genre,dimension:spec.dimension,stages:spec.stages?.length||0,completeGameVerified:false,
  limitations:spec.limitations||[],note:'Testes básicos não comprovam campanha completa, todos os requisitos ou desempenho em hardware real.'};
 step('Ciclo concluído');
 files['COMANDO_ORIGINAL.md']='# Comando original\n\n'+(input.instruction||'');
 files['RESULTADOS_TESTES_GF15.json']=JSON.stringify(suite,null,2);
 files['RELATORIO_TESTES_GF15.md']=QA.report(suite);
 files['RELATORIO_CRIACAO_AUTONOMA.json']=JSON.stringify(report,null,2);
 return {spec,files,report,canUse:!failed};
}
const api={run,unchanged,sameFiles,validateSuite};if(typeof module!=='undefined')module.exports=api;else root.GameForgeAutonomousCreation=api;
})(typeof globalThis!=='undefined'?globalThis:this);
