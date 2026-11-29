'use strict';
const fs=require('node:fs'),path=require('node:path');const {features,forward,predict}=require('./network');
function train(data,D,H,seed,epochs){
 const labels=Object.keys(data),K=labels.length;let st=seed>>>0;const rnd=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296};
 const m={version:1,D,H,K,labels,w1:Array.from({length:D*H},()=> (rnd()*2-1)*Math.sqrt(6/(D+H))),b1:Array(H).fill(0),w2:Array.from({length:H*K},()=> (rnd()*2-1)*Math.sqrt(6/(H+K))),b2:Array(K).fill(0)};
 const rows=labels.flatMap((l,y)=>data[l][0].map(s=>({x:features(s,D),y})));
 for(let ep=0;ep<epochs;ep++){for(let i=rows.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}const lr=.07/(1+ep*.012);
 for(const {x,y} of rows){const {h,p}=forward(x,m);const d=p.map((v,k)=>v-(k===y?1:0));const dh=h.map((v,j)=>{let q=0;for(let k=0;k<K;k++)q+=d[k]*m.w2[k*H+j];return q*(1-v*v)});for(let k=0;k<K;k++){m.b2[k]-=lr*d[k];for(let j=0;j<H;j++)m.w2[k*H+j]-=lr*(d[k]*h[j]+.0002*m.w2[k*H+j])}for(let j=0;j<H;j++){m.b1[j]-=lr*dh[j];for(let i=0;i<D;i++)m.w1[j*D+i]-=lr*(dh[j]*x[i]+.0002*m.w1[j*D+i])}}}
 for(const k of ["w1","b1","w2","b2"])m[k]=m[k].map(v=>Number(v.toFixed(6)));return m;
}
function evaluate(data,m,part){let n=0,correct=0,accepted=0,acceptedCorrect=0,errors=[];for(const l of Object.keys(data))for(const s of data[l][part]){const r=predict(s,m),raw=r.ranked[0].label; n++;if(raw===l)correct++;if(r.label!=="review"){accepted++;if(r.label===l)acceptedCorrect++;}if(raw!==l)errors.push({text:s,expected:l,predicted:raw});}return {n,correct,accuracy:correct/n,accepted,acceptedCorrect,errors};}
const data=require('./dataset.json');const model=train(data,384,20,19371,120);const metrics={train:evaluate(data,model,0),holdout:evaluate(data,model,1),seed:19371,epochs:120,parameters:model.w1.length+model.b1.length+model.w2.length+model.b2.length};fs.writeFileSync(path.join(__dirname,'model.json'),JSON.stringify(model)+'\n');fs.writeFileSync(path.join(__dirname,'metrics.json'),JSON.stringify(metrics,null,2)+'\n');console.log(JSON.stringify(metrics,null,2));
