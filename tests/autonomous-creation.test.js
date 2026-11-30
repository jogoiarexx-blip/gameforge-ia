'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const A=require('../js/autonomous-creation'),P=require('../js/parser'),QA=require('../js/scenario-qa'),Backup=require('../js/project-backup');
const input={instruction:'Crie arena 3D com três fases',gdd:''};
const generated=()=>({'index.html':'html','game.js':'code','style.css':'css'});
function suite(source,result='PASS'){
 const p=QA.plan(source);
 return {version:15,kind:'TYPED_QA_RESULT',codeFingerprint:p.codeFingerprint,requestFingerprint:p.requestFingerprint,
  completed:'2026-11-30',results:p.scenarios.filter(s=>s.selected).map(s=>({...s,result,reason:'fixture',measures:{},at:'2026-11-30'}))};
}
const adapters={parse:P.parseGdd,generate:generated,test:async s=>suite(s)};
test('runs parse/generate/QA with real requested phases and portable evidence',async()=>{
 const updates=[];const r=await A.run(input,{...adapters,onUpdate:s=>updates.push(s)});
 a.equal(r.spec.stages.length,3);a.equal(r.canUse,true);a.equal(r.report.completeGameVerified,false);
 a.equal(updates.length,4);a.ok(r.files['RELATORIO_CRIACAO_AUTONOMA.json']);
 const saved=Backup.decode(Backup.encode({name:'Arena',instruction:input.instruction,files:r.files}));
 a.deepEqual(saved.files,r.files);a.match(saved.files['COMANDO_ORIGINAL.md'],/arena 3D/);
 a.ok(QA.validResult(JSON.parse(saved.files['RESULTADOS_TESTES_GF15.json']),{...input,spec:r.spec},saved.files));
});
test('failed/error tests prevent use; inconclusive or pending requirements require review',async()=>{
 for(const result of ['FAIL','ERROR','INCONCLUSIVE']){
  const r=await A.run(input,{...adapters,test:async s=>suite(s,result)});
  a.equal(r.canUse,result==='INCONCLUSIVE');a.equal(r.report.completeGameVerified,false);
  a.equal(r.report.status,result==='INCONCLUSIVE'?'NEEDS_REVIEW':'TEST_FAILED');
 }
 const r=await A.run(input,{...adapters,parse:()=>({...P.parseGdd('',input.instruction),implementation:{pending:[{description:'Nova mecânica'}]}})});
 a.equal(r.report.status,'NEEDS_REVIEW');a.deepEqual(r.report.pending,['Nova mecânica']);
});
test('invalid generation, rejected QA and unsupported requirements stop the cycle',async()=>{
 await a.rejects(A.run({},adapters));
 await a.rejects(A.run(input,{...adapters,generate:()=>({})}),/incompleta/);
 await a.rejects(A.run(input,{...adapters,test:async()=>{throw Error('timeout');}}),/timeout/);
 await a.rejects(A.run(input,{...adapters,parse:()=>({designIR:{blocked:[{label:'online'}]}})}),/online/);
});
test('missing, stale, duplicate or malformed QA evidence cannot authorize a candidate',async()=>{
 for(const mutate of [
  s=>({...s,codeFingerprint:'outro'}),s=>({...s,requestFingerprint:'outro'}),s=>({...s,results:[]}),
  s=>({...s,results:s.results.slice(1)}),s=>({...s,results:[...s.results,s.results[0]]}),
  s=>({...s,results:[{...s.results[0],result:'UNKNOWN'},...s.results.slice(1)]})
 ])await a.rejects(A.run(input,{...adapters,test:async source=>mutate(suite(source))}));
 await a.rejects(A.run(input,{...adapters,test:async source=>{const s=suite(source);source.files['engine-3d.js']='changed';return s;}}),/alterado/);
});
test('candidate guard detects edits in every file, engine, asset manifest and project context',()=>{
 const baseline={request:'pedido',projectId:'id',generation:1,spec:'{}',name:'Arena',files:{...generated(),'engine-3d.js':'engine','ASSET_LIBRARY.json':'{}'}};
 a.ok(A.unchanged(baseline,{...baseline,files:{...baseline.files}}));
 for(const path of Object.keys(baseline.files))a.equal(A.unchanged(baseline,{...baseline,files:{...baseline.files,[path]:'changed'}}),false);
 for(const key of ['request','projectId','generation','spec','name'])a.equal(A.unchanged(baseline,{...baseline,[key]:'changed'}),false);
 a.equal(A.unchanged(baseline,{...baseline,files:{...baseline.files,extra:'new'}}),false);
});
