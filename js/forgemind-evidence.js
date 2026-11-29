/* FORGE-AI-07 — local QA observations, not neural training or verified bug fixes. */
(function(root){
'use strict';
const KEY='gameforge.forgemind.evidence.v1',MAX=100;
const statuses=['OBSERVED_ONLY','NO_NEW_ALERT_TYPES','POSSIBLE_REGRESSION','NOT_COMPLETED','CONTEXT_CHANGED'];
const runtimeKeys=['game.js','style.css','engine-3d.js','ASSET_CENARIO.b64','ASSET_CENARIO.json','ASSET_LIBRARY.json'];
function snapshot(input={}){
 return {projectId:String(input.projectId||''),generation:Number(input.generation)||0,title:String(input.title||''),genre:String(input.genre||''),sources:runtimeKeys.map(k=>[k,String(input.files?.[k]||'')])};
}
function same(a,b){return !!a&&!!b&&a.projectId===b.projectId&&a.generation===b.generation&&a.title===b.title&&a.genre===b.genre&&a.sources.length===b.sources.length&&a.sources.every((x,i)=>x[0]===b.sources[i][0]&&x[1]===b.sources[i][1]);}
function revision(s){
 let h=2166136261;for(const [,v] of s.sources){for(let i=0;i<v.length;i++){h^=v.charCodeAt(i);h=Math.imul(h,16777619);}h^=0xff;h=Math.imul(h,16777619);}
 return (h>>>0).toString(16).padStart(8,'0');
}
function summarize(report){
 if(!report||!Array.isArray(report.issues)||!Array.isArray(report.passes)||typeof report.scenario!=='string')return null;
 const issueTypes=report.issues.map(i=>String(i?.type||'unknown').slice(0,80)).slice(0,50);
 return {scenario:report.scenario.slice(0,160),genre:String(report.genre||'').slice(0,80),issues:report.issues.length,passes:report.passes.length,issueTypes};
}
function classify(before,after,contextChanged=false){
 if(contextChanged)return 'CONTEXT_CHANGED';
 if(!after)return 'NOT_COMPLETED';
 if(!before||before.scenario!==after.scenario||before.genre!==after.genre)return 'OBSERVED_ONLY';
 const prior=new Set(before.issueTypes);
 return after.issues>before.issues||after.issueTypes.some(x=>!prior.has(x))?'POSSIBLE_REGRESSION':'NO_NEW_ALERT_TYPES';
}
const trim=(s,n)=>String(s||'').trim().slice(0,n);
const reviewStates=['USER_ATTESTED_PASS','USER_ATTESTED_FAIL','INCONCLUSIVE'];
const outcomes=['APPLIED','ROLLED_BACK','UNCONFIRMED'];
const finite=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
function specSummary(spec){
 const quality=spec?.worldOptions?.quality||spec?.renderProfile?.quality;
 return {stages:Array.isArray(spec?.stages)?spec.stages.length:null,quality:['auto','low','medium','high'].includes(quality)?quality:null};
}
function metricSummary(m){
 if(!m||!Number.isInteger(m.stage)||m.stage<1||typeof m.genre!=='string'||typeof m.mode!=='string'||!Number.isInteger(m.windows)||m.windows<5||!finite(m.durationMs)||m.durationMs<500)throw Error('Medição incompleta.');
 for(const k of ['fpsMedian','drawCalls','triangles','pixelRatio'])if(!finite(m[k]))throw Error('Métrica inválida.');
 return {stage:m.stage,genre:trim(m.genre,80),mode:trim(m.mode,40),windows:m.windows,durationMs:m.durationMs,fpsMedian:m.fpsMedian,drawCalls:m.drawCalls,triangles:m.triangles,pixelRatio:m.pixelRatio};
}
function performanceSummary(a,b){
 if(!a||!b||!a.projectId||a.projectId!==b.projectId||a.generation!==b.generation||a.viewport!==b.viewport||typeof a.viewport!=='string')throw Error('Contextos de medição incompatíveis.');
 const before=metricSummary(a.metrics),after=metricSummary(b.metrics);
 if(before.stage!==after.stage||before.genre!==after.genre||before.mode!==after.mode)throw Error('Fase ou modo de renderização diferente.');
 return {before,after,viewport:trim(a.viewport,40),fpsDelta:Math.round((after.fpsMedian-before.fpsMedian)*100)/100,trianglesDelta:after.triangles-before.triangles,drawDelta:after.drawCalls-before.drawCalls,evidence:'OBSERVATIONAL_COMPARISON',at:new Date().toISOString()};
}
function open(storage){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw Error('Armazenamento indisponível.');
 function read(){
  const raw=storage.getItem(KEY);if(raw===null)return [];
  let data;try{data=JSON.parse(raw);}catch{throw Error('Histórico inválido; preservado.');}
  if(data?.version!==1||!Array.isArray(data.entries)||data.entries.length>MAX||data.entries.some(r=>!r||!statuses.includes(r.status)||typeof r.id!=='string'||typeof r.instruction!=='string'||typeof r.project!=='string'))throw Error('Histórico inválido; preservado.');
  return data.entries;
 }
 function write(entries){storage.setItem(KEY,JSON.stringify({version:1,entries}));}
 function record(event){
  if(!event||!event.afterRevision||!event.beforeRevision)throw Error('Revisões ausentes.');
  const before=summarize(event.before),after=summarize(event.after);
  const row={id:root.crypto?.randomUUID?.()||('qa-'+Date.now()+'-'+Math.random().toString(36).slice(2)),project:trim(event.project,100),instruction:trim(event.instruction,600),beforeRevision:trim(event.beforeRevision,80),afterRevision:trim(event.afterRevision,80),status:classify(before,after,event.contextChanged===true),before,after,at:new Date().toISOString(),humanReview:'PENDING'};
  row.projectId=trim(event.projectId,120);
  row.operation=trim(event.operation,180)||'Melhoria geral';
  row.outcome=outcomes.includes(event.outcome)?event.outcome:'UNCONFIRMED';
  row.beforeSpec=specSummary(event.beforeSpec);row.afterSpec=specSummary(event.afterSpec);
  row.checks=Array.isArray(event.checks)?event.checks.slice(0,8).map(x=>trim(x,240)).filter(Boolean):[];
  const entries=read();if(entries.length>=MAX)throw Error('Histórico cheio; exporte e remova registros antigos.');
  write([...entries,row]);return row;
 }
 function review(id,status,note){
  if(!reviewStates.includes(status)||typeof note!=='string'||note.trim().length<10||note.length>600)throw Error('Informe um resultado e uma descrição concreta (10–600 caracteres).');
  const entries=read(),r=entries.find(x=>x.id===id);
  if(!r)throw Error('Observação não encontrada.');
  if(status==='USER_ATTESTED_PASS'&&(r.outcome!=='APPLIED'||r.status==='POSSIBLE_REGRESSION'||r.status==='NOT_COMPLETED'||r.status==='CONTEXT_CHANGED'||!r.after))throw Error('Não registre aprovação em alteração desfeita, regressão ou QA inconclusivo.');
  r.humanReview=status;r.reviewNote=trim(note,600);r.reviewedAt=new Date().toISOString();write(entries);return r;
 }
 function attachPerformance(id,a,b){
  const entries=read(),r=entries.find(x=>x.id===id);
  if(!r||r.outcome!=='APPLIED'||!r.projectId||r.projectId!==a?.projectId||r.projectId!==b?.projectId||r.beforeRevision!==a.revision||r.afterRevision!==b.revision||a.revision===b.revision)throw Error('Medições não correspondem às revisões registradas.');
  r.performance=performanceSummary(a,b);write(entries);return r;
 }
 function lessons(query,projectId,limit=5){
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const stop=new Set(['jogo','melhorar','corrigir','fazer','mais','para','como','problema','alterar','quero','continuar']);
  const terms=[...new Set((norm(query).match(/[a-z0-9]{4,}/g)||[]).filter(t=>!stop.has(t)))];
  if(!projectId||!terms.length)return [];
  return read().slice().reverse().filter(r=>r.projectId===projectId).map(r=>({r,score:terms.filter(t=>norm(r.instruction+' '+(r.operation||'')).includes(t)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,Math.max(0,Math.min(10,Number(limit)||5))).map(({r,score})=>({id:r.id,operation:r.operation,status:r.status,outcome:r.outcome,humanReview:r.humanReview,reviewNote:r.reviewNote||'',beforeSpec:r.beforeSpec,afterSpec:r.afterSpec,performance:r.performance||null,score,warning:'Experiência local, não prova de solução ou autorização para reaplicar.'}));
 }
 function remove(id){const rows=read(),next=rows.filter(r=>r.id!==id);if(next.length===rows.length)return false;write(next);return true;}
 function search(query,limit=5){const terms=String(query||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]{4,}/g)||[];if(!terms.length)return [];return read().slice().reverse().filter(r=>{const text=(r.instruction+' '+r.project).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return terms.some(t=>text.includes(t));}).slice(0,Math.max(0,Math.min(20,Number(limit)||5)));}
 return {list:read,record,remove,search,review,attachPerformance,lessons,backup:()=>JSON.stringify({version:1,entries:read()},null,2)};
}
const labels={OBSERVED_ONLY:'Observado sem comparação válida',NO_NEW_ALERT_TYPES:'Sem aumento ou novo tipo de alerta observado',POSSIBLE_REGRESSION:'Possível regressão',NOT_COMPLETED:'QA não concluído',CONTEXT_CHANGED:'Contexto alterado durante o teste'};
function describe(r){return labels[r.status]||r.status;}
function mount(panel){
 if(!panel)return;const $=id=>panel.querySelector('#'+id);const status=t=>{$('forge07-status').textContent=t;};
 const db=()=>open(root.localStorage);
 function render(){
  const rows=db().list().slice().reverse();$('forge07-list').replaceChildren();
  for(const r of rows){const card=document.createElement('article');card.className='agent01-card';
   for(const [tag,txt] of [['strong',describe(r)],['p',r.project+' · '+r.instruction],['p','Revisões: '+r.beforeRevision+' → '+r.afterRevision],['p','Alertas: '+(r.before?.issues??'sem referência')+' → '+(r.after?.issues??'não observado')+' · '+(r.humanReview||'PENDING')]]){const el=document.createElement(tag);el.textContent=txt;card.append(el);}
   function line(t){const p=document.createElement('p');p.textContent=t;card.append(p);}
   line('Operação: '+(r.operation||'não registrada')+' · '+(r.outcome||'UNCONFIRMED'));
   if(r.beforeSpec&&r.afterSpec)line('Fases: '+(r.beforeSpec.stages??'?')+' → '+(r.afterSpec.stages??'?')+' · Qualidade: '+(r.beforeSpec.quality??'?')+' → '+(r.afterSpec.quality??'?'));
   for(const c of r.checks||[])line('Verificação específica: '+c);
   if(r.performance)line('Medição observacional: '+r.performance.before.fpsMedian+' → '+r.performance.after.fpsMedian+' FPS · triângulos '+r.performance.before.triangles+' → '+r.performance.after.triangles);
   if(r.reviewNote)line('Revisão declarada: '+r.reviewNote);
   const select=document.createElement('select');select.setAttribute('aria-label','Resultado da revisão humana');
   for(const [value,text] of [['','Selecione resultado'],['USER_ATTESTED_PASS','Teste específico aprovado por mim'],['USER_ATTESTED_FAIL','Teste específico falhou'],['INCONCLUSIVE','Inconclusivo']]){const o=document.createElement('option');o.value=value;o.textContent=text;select.append(o);}
   const note=document.createElement('textarea');note.maxLength=600;note.rows=2;note.placeholder='Descreva o teste executado e o resultado';note.setAttribute('aria-label','Evidência da revisão');card.append(select,note);
   const save=document.createElement('button');save.type='button';save.className='outline small';save.textContent='Registrar revisão';save.addEventListener('click',()=>run(()=>{db().review(r.id,select.value,note.value);render();}));card.append(save);
   const b=document.createElement('button');b.type='button';b.className='outline small';b.textContent='Remover registro';b.addEventListener('click',()=>{if(root.confirm('Remover esta observação?'))run(()=>{db().remove(r.id);render();});});card.append(b);$('forge07-list').append(card);
  }status(rows.length+' / '+MAX+' observações locais. Nenhuma equivale a confirmação do bug corrigido.');
 }
 function run(fn){try{fn();}catch(e){status(e.message);}}
 $('forge07-refresh').addEventListener('click',()=>run(render));
 $('forge07-export').addEventListener('click',()=>run(()=>{const url=URL.createObjectURL(new Blob([db().backup()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='FORGEMIND_QA_HISTORY.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
 run(render);
}
const api={snapshot,same,revision,summarize,classify,specSummary,performanceSummary,open,describe,mount};
root.GameForgeForgeEvidence=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
