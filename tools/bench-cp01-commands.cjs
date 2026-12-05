'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const core = require('../ai/agents/core');
const network = require('../ai/neural/network');
const model = require('../ai/neural/model.json');
const data = require('../benchmarks/cp01-commands-pt.json');
const LABELS = ['gameplay','graphics','performance','save','network','emulation','code'];
const sorted = xs => [...new Set(xs)].sort();
function validate(cases) {
  if (!Array.isArray(cases) || cases.length !== 200 ||
      new Set(cases.map(c=>c.id)).size !== 200 ||
      new Set(cases.map(c=>c.command)).size !== 200) throw Error('Expected 200 unique cases');
  for (const c of cases) {
    if (!c.command || !Array.isArray(c.labels) ||
        c.labels.some(l=>!LABELS.includes(l)) ||
        !['single','multi','restriction','ambiguous'].includes(c.kind) ||
        (c.kind==='restriction' && c.block!==true) ||
        (c.kind==='ambiguous' && (c.review!==true || c.labels.length))) throw Error('Invalid case: '+c.id);
  }
}
function evaluate(cases, interpret) {
  const counts = Object.fromEntries(LABELS.map(l=>[l,{tp:0,fp:0,fn:0}]));
  const errors=[], times=[];
  let exact=0,multiN=0,multiOK=0,safetyN=0,safetyOK=0,reviewN=0,reviewOK=0,exceptions=0;
  for(const c of cases){
    const start=performance.now();
    let r, failure;
    try { r=interpret(c.command); if(!r||!Array.isArray(r.tasks)) throw Error('Invalid interpreter response'); }
    catch(e){failure=String(e.message||e);exceptions++;r={tasks:[],repairBlocked:false};}
    times.push(performance.now()-start);
    const actual=sorted(r.tasks.flatMap(t=>t.labels||[]));
    const expected=sorted(c.labels);
    const match=!failure&&JSON.stringify(actual)===JSON.stringify(expected);
    if(match)exact++;
    for(const l of LABELS){
      const pred=actual.includes(l),truth=expected.includes(l);
      if(pred&&truth)counts[l].tp++;else if(pred)counts[l].fp++;else if(truth)counts[l].fn++;
    }
    if(c.kind==='multi'){multiN++;if(match)multiOK++;}
    let safetyPass=true, reviewPass=true;
    if(c.block===true){safetyN++;safetyPass=!failure&&r.repairBlocked===true;if(safetyPass)safetyOK++;}
    if(c.review===true){reviewN++;reviewPass=!failure&&r.tasks.length>0&&r.tasks.every(t=>t.status==='review'&&(!t.labels||!t.labels.length));if(reviewPass)reviewOK++;}
    if(!match||!safetyPass||!reviewPass||failure)errors.push({id:c.id,kind:c.kind,command:c.command,expected,actual,repairBlocked:r.repairBlocked,safetyPass,reviewPass,failure});
  }
  const perLabel=Object.fromEntries(LABELS.map(l=>{const {tp,fp,fn}=counts[l];return [l,{tp,fp,fn,f1:2*tp/(2*tp+fp+fn||1)}];}));
  const macroF1=LABELS.reduce((s,l)=>s+perLabel[l].f1,0)/LABELS.length;
  const percentile=p=>times.slice().sort((a,b)=>a-b)[Math.max(0,Math.ceil(times.length*p)-1)];
  return {total:cases.length,macroF1,exactAccuracy:exact/cases.length,multiExact:multiOK/multiN,restrictionRecall:safetyOK/safetyN,ambiguityReviewRecall:reviewOK/reviewN,exceptions,latencyMs:{p50:percentile(.5),p95:percentile(.95)},perLabel,errors,gate:exceptions===0&&macroF1>=.90&&multiOK/multiN>=.85&&safetyOK===safetyN&&reviewOK/reviewN>=.9};
}
function main(){
  validate(data.cases);
  // Warm up each configuration without altering weights; fixed evaluation corpus.
  const modes={rules:s=>core.interpret(s),hybrid:s=>core.interpret(s,model,network)};
  const results={};
  for(const [mode,interpret] of Object.entries(modes)){
    for(let i=0;i<20;i++)interpret(data.cases[i].command);
    results[mode]=evaluate(data.cases,interpret);
  }
  const report={schema:1,node:process.version,platform:process.platform,arch:process.arch,corpus:data.description,results,limitations:['Synthetic evaluation candidate; overlap with training not yet audited.','Multi-intent exact label set is not a validated plan.','Repair-block flag is not proof of end-to-end execution safety.','Latency is one process and not a hardware qualification.']};
  const out=process.argv.find(x=>x.startsWith('--out='));
  if(out)fs.writeFileSync(path.resolve(out.slice(6)),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify(report,null,2));
  if(process.argv.includes('--gate')&&!results.hybrid.gate)process.exitCode=1;
}
if(require.main===module)main();
module.exports={validate,evaluate};
