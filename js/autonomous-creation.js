/* One bounded creation run. Generated code is tested only in the Studio sandbox. */
(function(root){
'use strict';
async function run(input,adapters){
 const events=[],step=(stage)=>{events.push(stage);adapters.onUpdate?.(stage);};
 if(!input.instruction?.trim()&&!input.gdd?.trim())throw Error('Descreva o jogo ou forneça um GDD.');
 step('Interpretando pedido');
 const spec=adapters.parse(input.gdd||'',input.instruction||'',input.options||{});
 if(spec.engineAvailability&&spec.engineAvailability.status!=='prototype'&&spec.engineAvailability.status!=='available'&&['blocked','planned'].includes(spec.engineAvailability.status))throw Error(spec.engineAvailability.reason||'Motor ainda indisponível.');
 if(spec.designIR?.blocked?.length)throw Error('Requisitos incompatíveis: '+spec.designIR.blocked.map(x=>x.label).join(', '));
 step('Gerando projeto candidato');
 const files=adapters.generate(spec,input.gdd||'');
 for(const path of ['index.html','game.js','style.css'])if(typeof files[path]!=='string'||!files[path].trim())throw Error('Geração incompleta: '+path);
 step('Testando candidato isolado');
 const source={instruction:input.instruction||'',gdd:input.gdd||'',spec,files};
 const suite=await adapters.test(source);
 const results=suite?.results;
 if(!Array.isArray(results)||!results.length)throw Error('O teste não retornou evidências.');
 const failed=results.some(r=>['FAIL','ERROR'].includes(r.result));
 const uncertain=results.some(r=>r.result!=='PASS');
 const pending=(spec.implementation?.pending||[]).map(x=>x.description||String(x));
 const report={version:1,status:failed?'TEST_FAILED':uncertain?'NEEDS_REVIEW':'OBSERVED_PARTIAL',
  events,pending,results,completeGameVerified:false,
  note:'Testes básicos não comprovam campanha completa, todos os requisitos ou desempenho em hardware real.'};
 step('Ciclo concluído');
 files['RESULTADOS_TESTES_GF15.json']=JSON.stringify(suite,null,2);
 files['RELATORIO_CRIACAO_AUTONOMA.json']=JSON.stringify(report,null,2);
 return {spec,files,report,canUse:!failed};
}
const api={run};if(typeof module!=='undefined')module.exports=api;else root.GameForgeAutonomousCreation=api;
})(typeof globalThis!=='undefined'?globalThis:this);
