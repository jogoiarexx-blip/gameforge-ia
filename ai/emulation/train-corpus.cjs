'use strict';
const fs=require('node:fs'),path=require('node:path'),N=require('./neural'),B=require('./neural-corpus'),W=require('./neural-weights'),C=require('./corpus-v2.json'),D=require('./neural-dataset.json');
const options={"seed":7026,"epochs":65,"rate":0.1},rows=B.expand(C),model=N.train(rows,options),comparison=B.compare(N,W,model,C,D.holdout);
const report={version:1,options,seeds:C.seeds.length,sourceSeeds:C.seeds.filter(x=>x.kind==='author-paraphrase-of-inspected-source').length,expanded:rows.length,holdout:C.holdout.length,heldRepositories:[...new Set(C.holdout.filter(x=>x.source!==undefined).map(x=>x.repo))],...comparison,limitations:C.limitations};
const weights='/* Generated candidate GF-EMU-07, not automatically active. */\n(function(root){const model='+JSON.stringify(model)+';root.GameForgeEmulationCandidate=model;if(typeof module!==\'undefined\')module.exports=model;})(typeof globalThis!==\'undefined\'?globalThis:this);\n';
fs.writeFileSync(path.join(__dirname,'neural-candidate.js'),weights);fs.writeFileSync(path.join(__dirname,'corpus-evaluation.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
