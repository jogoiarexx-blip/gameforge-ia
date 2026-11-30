'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const A=require('../js/autonomous-creation'),P=require('../js/parser');
const input={instruction:'Crie arena 3D com três fases',gdd:''};
const generated=()=>({'index.html':'html','game.js':'code','style.css':'css'});
const adapters={parse:P.parseGdd,generate:generated,test:async()=>({results:[{id:'canvas',result:'PASS'}]})};
test('runs parse/generate/QA and preserves partial coverage with actual requested phases',async()=>{
 const updates=[];const r=await A.run(input,{...adapters,onUpdate:s=>updates.push(s)});
 a.equal(r.spec.stages.length,3);a.equal(r.canUse,true);a.equal(r.report.completeGameVerified,false);
 a.equal(updates.length,4);a.ok(r.files['RELATORIO_CRIACAO_AUTONOMA.json']);
});
test('failed/error tests prevent use; inconclusive tests never imply complete',async()=>{
 for(const result of ['FAIL','ERROR','INCONCLUSIVE']){
  const r=await A.run(input,{...adapters,test:async()=>({results:[{result}]})});
  a.equal(r.canUse,result==='INCONCLUSIVE');a.equal(r.report.completeGameVerified,false);
  a.equal(r.report.status,result==='INCONCLUSIVE'?'NEEDS_REVIEW':'TEST_FAILED');
 }
});
test('invalid generation, empty evidence, rejected QA and unsupported requirements stop the cycle',async()=>{
 await a.rejects(A.run({},adapters));
 await a.rejects(A.run(input,{...adapters,generate:()=>({})}),/incompleta/);
 await a.rejects(A.run(input,{...adapters,test:async()=>({results:[]})}),/evidências/);
 await a.rejects(A.run(input,{...adapters,test:async()=>{throw Error('timeout');}}),/timeout/);
 await a.rejects(A.run(input,{...adapters,parse:()=>({designIR:{blocked:[{label:'online'}]}})}),/online/);
});
