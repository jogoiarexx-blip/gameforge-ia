/* FORGE-AI-05 — selected, reviewable repairs for known JS API spellings. */
(function(root){
'use strict';
const fixes=Object.freeze({"Math.Pi":"Math.PI","Math.pi":"Math.PI","Number.isNan":"Number.isNaN","Array.isarray":"Array.isArray","JSON.Stringify":"JSON.stringify","JSON.Parse":"JSON.parse","Math.SQRT":"Math.sqrt","Math.Pow":"Math.pow","Math.Abs":"Math.abs","Math.Floor":"Math.floor","Math.Ceil":"Math.ceil","Math.Round":"Math.round","Math.Random":"Math.random","Object.Keys":"Object.keys","Object.Values":"Object.values","Object.Entries":"Object.entries","Number.isFiniteNumber":"Number.isFinite","Array.From":"Array.from"});
function deps(){
 return {diagnostics:root.GameForgeForgeStatic||(typeof require==='function'?require('./forgemind-static'):null),router:root.GameForgeStudioOrchestrator||(typeof require==='function'?require('./studio-orchestrator'):null)};
}
function scan(input={},d=deps()){
 const files=input.files||{},source=files['game.js'],instruction=String(input.instruction||'').trim();
 if(typeof source!=='string'||!source.length||source.length>1200000)throw Error('game.js ausente ou fora do limite de análise.');
 if(instruction.length>4000)throw Error('Instrução excede 4.000 caracteres.');
 const route=d.router.plan({instruction,files,spec:input.spec});
 if(route.protectedFiles.includes('game.js'))throw Error('game.js protegido pela instrução.');
 const report=d.diagnostics.diagnose({query:instruction,files:{'game.js':source}});
 const options=report.suggestions.filter(s=>{
  if(s.file!=='game.js'||!Object.hasOwn(fixes,s.expression)||fixes[s.expression]!==s.proposedExpression)return false;
  const start=s.offset-(s.expression.length-s.before.length);
  // Only contiguous spellings; no edits across comments or formatting.
  return start>=0&&source.slice(start,start+s.expression.length)===s.expression;
 }).map(s=>({id:String(s.offset)+':'+s.expression,offset:s.offset,line:s.line,before:s.before,after:s.after,expression:s.expression,proposedExpression:s.proposedExpression}));
 return {source,instruction,options,warnings:report.warnings||[]};
}
function prepare(input={},review={},d=deps()){
 const current=scan(input,d);
 if(review.source!==current.source||review.instruction!==current.instruction)throw Error('Código ou instrução mudou: refaça o diagnóstico.');
 if(!Array.isArray(review.selected)||review.selected.length<1||review.selected.length>12||new Set(review.selected).size!==review.selected.length)throw Error('Selecione de 1 a 12 correções distintas.');
 const selected=review.selected.map(id=>{const match=current.options.find(x=>x.id===id);if(!match)throw Error('Correção não reconhecida.');return match;}).sort((a,b)=>b.offset-a.offset);
 let next=current.source,last=next.length;
 for(const x of selected){
  if(x.offset+x.before.length>last||next.slice(x.offset,x.offset+x.before.length)!==x.before)throw Error('Conflito de trechos.');
  next=next.slice(0,x.offset)+x.after+next.slice(x.offset+x.before.length);last=x.offset;
 }
 const route=d.router.plan({instruction:current.instruction,files:input.files,spec:input.spec});
 const proposedFiles={...input.files,'game.js':next};
 const candidate=d.router.stage({currentFiles:input.files,proposedFiles,route});
 return {candidate,applied:[],pending:['Confirmar escopo e executar QA após aprovação.'],selected:selected.reverse(),execution:'NOT_RUN',approvalRequired:true};
}
function mount(panel,getInput,onStage){
 if(!panel)return;const $=id=>panel.querySelector('#'+id);let review=null;
 const status=t=>{$('forge05-status').textContent=t;};
 function reset(){review=null;$('forge05-list').replaceChildren();$('forge05-stage').disabled=true;$('forge05-confirm').checked=false;}
 $('forge05-scan').addEventListener('click',()=>{
  reset();
  try{
   review=scan(getInput());
   for(const row of review.options){
    const label=document.createElement('label');label.className='repo-source-opt';
    const check=document.createElement('input');check.type='checkbox';check.value=row.id;
    label.append(check,document.createTextNode(' Linha '+row.line+': '+row.expression+' → '+row.proposedExpression));
    $('forge05-list').append(label);
   }
   status(review.options.length?review.options.length+' candidato(s) lexical(is). Verifique se o objeto global não foi redefinido.':'Nenhuma grafia conhecida encontrada; isso não comprova ausência de bugs.');
   $('forge05-stage').disabled=!review.options.length;
  }catch(e){status(e.message);}
 });
 $('forge05-stage').addEventListener('click',()=>{
  try{
   if(!review||!$('forge05-confirm').checked)throw Error('Confirme a revisão dos trechos selecionados.');
   const selected=[...$('forge05-list').querySelectorAll('input:checked')].map(x=>x.value);
   const input=getInput(),result=prepare(input,{source:review.source,instruction:review.instruction,selected});
   onStage(result,input,review.source);
   reset();status('Proposta enviada à seção Melhorar sem recomeçar. Revise o diff e use Aprovar e testar; nada foi aplicado ainda.');
  }catch(e){status(e.message);}
 });
}
const api={scan,prepare,mount,ruleCount:Object.keys(fixes).length};
root.GameForgeForgeRepair=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
