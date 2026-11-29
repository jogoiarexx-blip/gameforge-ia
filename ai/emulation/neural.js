/* GF-EMU-06 — tiny supervised neural classifier; advisory, not a generative LLM. */
(function(root){
'use strict';
const LABELS=['cpu','gpu','recomp','performance','repair','other'], D=256,H=16;
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const words=s=>normalize(s).slice(0,14000).match(/[a-z0-9_]{2,}/g)||[];
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0)%D;}
function vector(text){const x=new Float64Array(D);for(const w of new Set(words(text))){x[hash('w:'+w)]+=2;const s='^'+w+'$';for(let i=0;i+2<s.length;i++)x[hash('c:'+s.slice(i,i+3))]+=.4;}let n=0;for(const v of x)n+=v*v;if(n>0){n=Math.sqrt(n);for(let i=0;i<D;i++)x[i]/=n;}return x;}
function valid(m){if(!m||m.version!==1||m.input!==D||m.hidden!==H||!Array.isArray(m.labels)||m.labels.join(',')!==LABELS.join(',')||!Array.isArray(m.vocab)||m.vocab.length>10000||m.vocab.some(v=>typeof v!=='string'))throw Error('Modelo inválido');for(const [k,n] of [['w1',D*H],['b1',H],['w2',H*LABELS.length],['b2',LABELS.length]])if(!Array.isArray(m[k])||m[k].length!==n||m[k].some(v=>!Number.isFinite(v)||Math.abs(v)>100))throw Error('Peso inválido: '+k);return m;}
function forward(m,x){const h=new Float64Array(H),p=new Float64Array(LABELS.length);for(let j=0;j<H;j++){let v=m.b1[j];for(let i=0;i<D;i++)v+=x[i]*m.w1[j*D+i];h[j]=Math.tanh(v);}for(let k=0;k<p.length;k++){let v=m.b2[k];for(let j=0;j<H;j++)v+=h[j]*m.w2[k*H+j];p[k]=v;}const max=Math.max(...p);let sum=0;for(let k=0;k<p.length;k++){p[k]=Math.exp(p[k]-max);sum+=p[k];}for(let k=0;k<p.length;k++)p[k]/=sum;return {h,p};}
function classify(model,text){const m=valid(model),vocab=new Set(m.vocab),w=[...new Set(words(text))],known=w.filter(x=>vocab.has(x)).length;const {p}=forward(m,vector(text));const scores=LABELS.map((label,i)=>({label,score:p[i]})).sort((a,b)=>b.score-a.score);const best=scores[0],margin=best.score-scores[1].score;const accepted=known>=2&&best.score>=.65&&margin>=.20&&best.label!=='other';return {label:best.label,score:best.score,margin,knownWords:known,accepted,agent:accepted?best.label:null,scores,warning:'Pontuações softmax não calibradas; classificação auxiliar, não diagnóstico confirmado.'};}
function train(rows,{seed=6026,epochs=180,rate=.12}={}){
 if(!Array.isArray(rows)||rows.length<6||rows.length>5000||!Number.isInteger(epochs)||epochs<1||epochs>500||!(rate>0&&rate<=1))throw Error('Treino inválido');
 let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const init=n=>Array.from({length:n},()=> (random()-.5)*.18);
 const m={version:1,input:D,hidden:H,labels:[...LABELS],vocab:[...new Set(rows.flatMap(r=>words(r.text)))].sort(),w1:init(D*H),b1:Array(H).fill(0),w2:init(H*LABELS.length),b2:Array(LABELS.length).fill(0)};
 const data=rows.map(r=>{const y=LABELS.indexOf(r.label);if(y<0||typeof r.text!=='string'||!r.text.trim())throw Error('Exemplo inválido');return {x:vector(r.text),y};});
 for(let epoch=0;epoch<epochs;epoch++){const order=data.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  for(const i of order){const {x,y}=data[i],{h,p}=forward(m,x),delta=Array.from(p,(v,k)=>v-(k===y?1:0)),dh=Array(H).fill(0);for(let j=0;j<H;j++){let s=0;for(let k=0;k<LABELS.length;k++)s+=delta[k]*m.w2[k*H+j];dh[j]=s*(1-h[j]*h[j]);}for(let k=0;k<LABELS.length;k++){m.b2[k]-=rate*delta[k];for(let j=0;j<H;j++)m.w2[k*H+j]-=rate*delta[k]*h[j];}for(let j=0;j<H;j++){m.b1[j]-=rate*dh[j];for(let q=0;q<D;q++)if(x[q])m.w1[j*D+q]-=rate*dh[j]*x[q];}}
 }
 for(const k of ['w1','b1','w2','b2'])m[k]=m[k].map(v=>Math.round(v*1e6)/1e6);return valid(m);
}
function evaluate(m,rows){const confusion=Object.fromEntries(LABELS.map(a=>[a,Object.fromEntries(LABELS.map(b=>[b,0]))]));let correct=0,accepted=0,acceptedCorrect=0,falseRoutes=0;for(const r of rows){if(!LABELS.includes(r.label))throw Error('Rótulo inválido');const p=classify(m,r.text);confusion[r.label][p.label]++;if(p.label===r.label)correct++;if(p.accepted){accepted++;if(p.label===r.label)acceptedCorrect++;else falseRoutes++;}}return {total:rows.length,correct,accepted,acceptedCorrect,falseRoutes,confusion};}
const api={LABELS,D,H,train,classify,evaluate,valid};root.GameForgeEmulationNeural=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
