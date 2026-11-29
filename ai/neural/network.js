'use strict';
(function(root){
function features(s,D){
 const x=new Float64Array(D);const words=String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().match(/[a-z0-9]+/g)||[];
 function add(t,w){let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);x[(h>>>0)%D]+=w;}
 for(const w of words){add("w:"+w,2);const p="^"+w+"$";for(let i=0;i+3<=p.length;i++)add("c:"+p.slice(i,i+3),.45);}
 let n=Math.sqrt(x.reduce((a,b)=>a+b*b,0))||1;return Array.from(x,v=>v/n);
}
function forward(x,m){const {D,H,K,w1,b1,w2,b2}=m;const h=b1.map((b,j)=>{let z=b;for(let i=0;i<D;i++)z+=x[i]*w1[j*D+i];return Math.tanh(z)});const z=b2.map((b,k)=>{for(let j=0;j<H;j++)b+=h[j]*w2[k*H+j];return b});const mx=Math.max(...z),e=z.map(v=>Math.exp(v-mx)),sum=e.reduce((a,b)=>a+b,0);return {h,p:e.map(v=>v/sum)};}
function predict(s,m){if(typeof s!=="string"||!s.trim()||s.length>4000)throw new Error("Digite de 1 a 4000 caracteres.");const p=forward(features(s,m.D),m).p;const ranked=m.labels.map((label,i)=>({label,score:p[i]})).sort((a,b)=>b.score-a.score);const best=ranked[0];return {label:best.label==="other"||best.score<.55||best.score-ranked[1].score<.15?"review":best.label,ranked,warning:"Triagem experimental; não executa código nem confirma causas. Scores não calibrados."};}
const api={features,forward,predict};if(typeof module!=='undefined')module.exports=api;else root.GameForgeNeural=api;
})(typeof globalThis!=='undefined'?globalThis:this);
