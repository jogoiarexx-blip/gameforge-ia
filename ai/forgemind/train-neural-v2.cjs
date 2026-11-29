const fs=require('node:fs'),path=require('node:path'),N=require('./neural.js'),data=require('./dataset-v2.json');
const experiment=function experiment(N,data){
 const configs=[{id:"balanced-12",epochs:12,rate:.1,seed:20261129},{id:"balanced-30",epochs:30,rate:.1,seed:20261129},{id:"balanced-60",epochs:60,rate:.06,seed:20261129}];
 const candidates=configs.map(config=>{const model=N.train(data.train,config),validation=N.evaluate(model,data.validation);return {config,model,validation};});
 candidates.sort((a,b)=>b.validation.correct-a.validation.correct||a.validation.falseRoutes-b.validation.falseRoutes||b.validation.acceptedCorrect-a.validation.acceptedCorrect||a.config.epochs-b.config.epochs);
 const best=candidates[0];
 // Gate suggestions using validation alone. Keep raw top-1 available for analysis.
 const policies=[{score:.65,margin:.2,known:2},{score:.80,margin:.30,known:2},{score:.90,margin:.45,known:3},{score:.97,margin:.60,known:3}];
 function evaluatePolicy(model,rows,policy){
  let correct=0,accepted=0,acceptedCorrect=0;const groups=new Map(),perClass={};
  for(const r of rows){const p=N.classify(model,r.text),ok=p.label===r.label,yes=!!policy&&p.label!=='other'&&p.known>=policy.known&&p.score>=policy.score&&p.margin>=policy.margin;
   const g=groups.get(r.group)||{total:0,correct:0};g.total++;g.correct+=Number(ok);groups.set(r.group,g);
   const c=perClass[r.label]||={total:0,correct:0,accepted:0,acceptedCorrect:0};c.total++;c.correct+=Number(ok);c.accepted+=Number(yes);c.acceptedCorrect+=Number(yes&&ok);
   correct+=Number(ok);accepted+=Number(yes);acceptedCorrect+=Number(yes&&ok);
  }
  return {total:rows.length,correct,accepted,acceptedCorrect,falseRoutes:accepted-acceptedCorrect,groups:groups.size,familyMacroAccuracy:groups.size?[...groups.values()].reduce((n,g)=>n+g.correct/g.total,0)/groups.size:null,perClass};
 }
 const validationPolicies=policies.map(policy=>({policy,metrics:evaluatePolicy(best.model,data.validation,policy)}));
 const eligible=validationPolicies.filter(r=>r.metrics.accepted>=10&&r.metrics.acceptedCorrect/r.metrics.accepted>=.9).sort((a,b)=>b.metrics.accepted-a.metrics.accepted||a.metrics.falseRoutes-b.metrics.falseRoutes);
 const policy=eligible[0]?.policy||null;
 const evaluation={version:1,selection:'validation top-1, fewer false routes, accepted correct, fewer epochs; policy requires >=10 accepted and >=90% precision on validation',candidates:candidates.map(({config,validation})=>({config,validation})),chosen:best.config,validationPolicies,policy,train:N.evaluate(best.model,data.train),validation:evaluatePolicy(best.model,data.validation,policy),test:evaluatePolicy(best.model,data.test,policy),audit:evaluatePolicy(best.model,data.audit,policy)};
 return {model:best.model,evaluation};
};
const {model,evaluation}=experiment(N,data);
const out='/* FM2-03 — generated from grouped training data. */\n(function(root){const bundle='+JSON.stringify({model,policy:evaluation.policy})+';root.GameForgeForgeNeuralV2=bundle;if(typeof module!==\'undefined\')module.exports=bundle;})(typeof globalThis!==\'undefined\'?globalThis:this);\n';
fs.writeFileSync(path.join(__dirname,'neural-v2-weights.js'),out);fs.writeFileSync(path.join(__dirname,'neural-v2-evaluation.json'),JSON.stringify(evaluation,null,2)+'\n');console.log(JSON.stringify({chosen:evaluation.chosen,policy:evaluation.policy,test:evaluation.test,audit:evaluation.audit},null,2));
