/* GF-AI-13: two disposable instrumented previews, no project writes. */
(function(root){
'use strict';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function sameFiles(a,b){const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(p=>Object.hasOwn(b,p)&&a[p]===b[p]);}
function summarize(report){
 const issues=Array.isArray(report.issues)?report.issues.map(i=>({type:String(i.type||'unknown').slice(0,60),severity:String(i.severity||'warning'),message:String(i.message||'').slice(0,400)})):null;
 if(!issues)throw Error('QA sem lista de alertas.');
 const before=report.before?.telemetry,after=report.after?.telemetry;
 return {issues,passes:(report.passes||[]).map(String).slice(0,20),framesAdvanced:Number.isFinite(before?.frames)&&Number.isFinite(after?.frames)?after.frames-before.frames:null,pixels:report.pixels||null,telemetryAvailable:!!before&&!!after};
}
function decide(base,candidate){
 if(!base.ok||!candidate.ok)return {status:base.ok&&!candidate.ok?'REGRESSION':'INCONCLUSIVE',newAlerts:[],reason:base.ok&&!candidate.ok?'A proposta não concluiu o teste que a base concluiu.':'A base não concluiu o teste; não há comparação confiável.'};
 const counts=new Map(),key=i=>i.type+'|'+i.severity+(i.type==='runtime'?'|'+i.message:'');
 for(const i of base.summary.issues)counts.set(key(i),(counts.get(key(i))||0)+1);
 const added=[];
 for(const i of candidate.summary.issues){const k=key(i),n=counts.get(k)||0;if(n)counts.set(k,n-1);else added.push(i);}
 if(added.some(i=>i.severity==='error')||base.summary.telemetryAvailable&&!candidate.summary.telemetryAvailable)return {status:'REGRESSION',newAlerts:added,reason:'Novo erro ou perda de telemetria observado.'};
 if(added.length||candidate.summary.issues.some(i=>i.severity==='error')||!base.summary.telemetryAvailable||!candidate.summary.telemetryAvailable)return {status:'INCONCLUSIVE',newAlerts:added,reason:'Alertas, erros existentes ou telemetria insuficiente exigem revisão.'};
 return {status:'NO_NEW_ALERTS',newAlerts:[],reason:'Nenhum novo alerta observado no roteiro curto; não é aprovação de gameplay.'};
}
function frameFor(doc){
 const f=doc.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.setAttribute('referrerpolicy','no-referrer');f.setAttribute('aria-hidden','true');f.setAttribute('tabindex','-1');f.setAttribute('title','GameForge teste descartável GF-AI-13');
 f.style.cssText='position:fixed;left:-20000px;top:0;width:960px;height:600px;opacity:0;pointer-events:none;border:0;';doc.body.appendChild(f);return f;
}
function guardHtml(html){
 const csp=String(html).match(/<meta http-equiv="Content-Security-Policy"[^>]*>/i);
 if(!csp||!csp[0].includes("default-src 'none'")||!csp[0].includes("connect-src 'none'"))throw Error('Prévia sem política de isolamento esperada.');
 return html.replace(csp[0],csp[0]+'<script>HTMLElement.prototype.focus=function(){};window.focus=function(){};</script>');
}
async function trial(html,genre,adapters,onUpdate){
 let f,t;
 try{
  f=adapters.frameFactory();f.srcdoc=guardHtml(html);
  t=adapters.transport(f);let connected=false;
  for(let i=0;i<3;i++){try{await t.send('ping');connected=true;break;}catch(e){await adapters.sleep(150);}}
  if(!connected)throw Error('Prévia não respondeu ao QA.');
  t.close();t=null;
  const report=await adapters.run(f,genre,onUpdate);
  return {ok:true,summary:summarize(report)};
 }catch(e){return {ok:false,error:String(e.message||e).slice(0,500)};}
 finally{if(t)t.close();if(f)f.remove();}
}
async function compare(input,overrides={}){
 const adapters={frameFactory:()=>frameFor(root.document),transport:f=>root.GameForgeVisualQA.transport(f),run:(f,g,u)=>root.GameForgeVisualQA.run(f,g,u),sleep,...overrides};
 const update=input.onUpdate||(()=>{});
 update('Testando cópia da versão original…');
 const baseline=await trial(input.baselineHtml,input.genre,adapters,m=>update('Original: '+m));
 update('Testando cópia da proposta…');
 const candidate=await trial(input.candidateHtml,input.genre,adapters,m=>update('Proposta: '+m));
 return {version:'GF-AI-13',...decide(baseline,candidate),baseline,candidate,isolated:true,projectMutated:false,gameplayVerified:false,limitations:['Roteiro curto de inicialização, movimento, renderização e disparo quando aplicável.','Quadros observados não são benchmark FPS. Telemetria pode ser incompleta ou manipulada pelo código.','Iframe de origem opaca com CSP restritiva; não é isolamento de processos nem proteção contra travamento por loop infinito.','Não comprova campanha, save, multiplayer, segurança ou ausência de regressões.']};
}
async function single(html,genre,onUpdate=()=>{},overrides={}){
 const adapters={frameFactory:()=>frameFor(root.document),transport:f=>root.GameForgeVisualQA.transport(f),run:(f,g,u)=>root.GameForgeVisualQA.run(f,g,u),sleep,...overrides};
 return trial(html,genre,adapters,onUpdate);
}
const api={sameFiles,summarize,decide,guardHtml,compare,single};if(typeof module!=='undefined')module.exports=api;else root.GameForgeCandidateQA=api;
})(typeof globalThis!=='undefined'?globalThis:this);
