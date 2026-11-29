/* FORGE-AI-12 — bounded static workflow, explicit staging, no autonomous execution. */
(function(root){
'use strict';
const dep=(name,path)=>root[name]||(typeof require==='function'?require(path):null);
function analyze(input={},log='',deps={}){
 const instruction=String(input.instruction||'').trim();
 if(!instruction||instruction.length>4000)throw Error('Informe um pedido principal de até 4.000 caracteres.');
 const normalized={...input,instruction};
 const specialist=deps.specialist||dep('GameForgeForgeSpecialists','./forgemind-specialists');
 const repair=deps.repair||dep('GameForgeForgeRepair','./forgemind-repair');
 const plan=specialist.coordinate({...normalized,log});
 let lessons=[];
 try{const evidence=deps.evidence||(root.localStorage&&root.GameForgeForgeEvidence?.open(root.localStorage));if(evidence&&input.projectId)lessons=evidence.lessons(instruction,input.projectId,4);}catch{}

 const semantic=root.GameForgeForgeSemantic||(typeof require==='function'?require('../ai/forgemind/semantic'):null);
 const related=semantic?semantic.retrieve(instruction+' '+log,4):[];
 const codeAnalysis=root.GameForgeForgeCodeAnalysis||(typeof require==='function'?require('../ai/forgemind/code-analysis'):null);
 const structural=codeAnalysis&&Object.keys(input.files||{}).length?codeAnalysis.inspect({files:input.files}):null;
 let review=null,blocked='';
 if(plan.restrictions.length||plan.protectedFiles.includes('game.js'))blocked='Há restrições: revise manualmente antes de preparar alterações.';
 else if(!plan.selected.some(s=>s.id==='programmer'))blocked='Pedido não selecionou programação; consulte o especialista correspondente.';
 else try{review=repair.scan(normalized);}catch(e){blocked=e.message;}
 return {plan,review,blocked,instruction,related,structural,lessons,execution:'NOT_RUN',approvalRequired:true};
}
function prepare(input,analysis,selected,confirmed,deps={}){
 if(!analysis?.review||analysis.blocked||confirmed!==true)throw Error('Confirme o contexto e selecione correções de uma análise válida.');
 const repair=deps.repair||dep('GameForgeForgeRepair','./forgemind-repair');
 if(String(input.instruction||'').trim()!==analysis.instruction||input.files?.['game.js']!==analysis.review.source)throw Error('Projeto ou pedido mudou. Analise novamente.');
 return repair.prepare(input,{source:analysis.review.source,instruction:analysis.instruction,selected});
}
function report(a){return {checkpoint:'FORGE-AI-12',mode:'STATIC_REVIEW',plan:a.plan,related:a.related,structural:a.structural,lessons:a.lessons,blocked:a.blocked,candidates:a.review?.options||[],execution:'NOT_RUN',approvalRequired:true};}
function mount(panel,getInput,onStage){
 if(!panel)return;
 const $=id=>panel.querySelector('#'+id),status=t=>{$('forge12-status').textContent=t;};
 let last=null;
 function reset(){last=null;$('forge12-options').replaceChildren();$('forge12-plan').replaceChildren();$('forge12-confirm').checked=false;$('forge12-stage').disabled=true;$('forge12-export').disabled=true;}
 function add(el,tag,text){const n=document.createElement(tag);n.textContent=text;el.append(n);}
 $('forge12-analyze').addEventListener('click',()=>{
  reset();
  try{
   last=analyze(getInput(),$('forge12-log').value);const el=$('forge12-plan');
   for(const s of last.plan.selected){add(el,'strong',s.name);for(const step of s.steps)add(el,'p',step);for(const t of s.techniques)add(el,'p',t.title+' — '+t.solution);}
   for(const t of last.related){add(el,'strong','Referência relacionada: '+t.title);add(el,'p',t.solution+' | Teste: '+t.verify);}
   if(last.structural){add(el,'strong','Análise estrutural (somente leitura)');for(const f of last.structural.findings.slice(0,8))add(el,'p',f.file+(f.line?':'+f.line:'')+' — '+f.message);}
   for(const r of last.lessons){add(el,'strong','Experiência local: '+r.operation);add(el,'p',r.status+' · '+r.outcome+' · '+r.humanReview+(r.reviewNote?' · '+r.reviewNote:''));if(r.performance)add(el,'p','FPS observado: '+r.performance.before.fpsMedian+' → '+r.performance.after.fpsMedian+' (não controlado)');add(el,'p',r.warning);}
   for(const r of last.plan.unresolved)add(el,'p',r);
   for(const r of last.plan.restrictions)add(el,'p','Restrição: '+r);
   for(const w of last.plan.warnings)add(el,'p',w);
   for(const r of last.review?.options||[]){const l=document.createElement('label');l.className='repo-source-opt';const c=document.createElement('input');c.type='checkbox';c.value=r.id;l.append(c,document.createTextNode(' Linha '+r.line+': '+r.expression+' → '+r.proposedExpression));$('forge12-options').append(l);}
   $('forge12-stage').disabled=!last.review?.options.length;
   $('forge12-export').disabled=false;status(last.blocked||((last.review?.options.length||0)+' candidato(s) lexical(is). Nenhuma alteração aplicada.'));
  }catch(e){status(e.message);}
 });
 $('forge12-stage').addEventListener('click',()=>{try{const i=getInput(),selection=[...$('forge12-options').querySelectorAll('input:checked')].map(x=>x.value),p=prepare(i,last,selection,$('forge12-confirm').checked);onStage(p,i,last.review.source);reset();status('Proposta preparada. Revise o diff e aprove para executar o QA existente.');}catch(e){status(e.message);}});
 $('forge12-export').addEventListener('click',()=>{if(!last)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report(last),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='FORGEMIND_WORKFLOW.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
const api={analyze,prepare,report,mount};
root.GameForgeForgeWorkflow=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
