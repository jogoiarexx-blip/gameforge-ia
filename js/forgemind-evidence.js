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
  const entries=read();if(entries.length>=MAX)throw Error('Histórico cheio; exporte e remova registros antigos.');
  write([...entries,row]);return row;
 }
 function remove(id){const rows=read(),next=rows.filter(r=>r.id!==id);if(next.length===rows.length)return false;write(next);return true;}
 function search(query,limit=5){const terms=String(query||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]{4,}/g)||[];if(!terms.length)return [];return read().slice().reverse().filter(r=>{const text=(r.instruction+' '+r.project).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return terms.some(t=>text.includes(t));}).slice(0,Math.max(0,Math.min(20,Number(limit)||5)));}
 return {list:read,record,remove,search,backup:()=>JSON.stringify({version:1,entries:read()},null,2)};
}
const labels={OBSERVED_ONLY:'Observado sem comparação válida',NO_NEW_ALERT_TYPES:'Sem aumento ou novo tipo de alerta observado',POSSIBLE_REGRESSION:'Possível regressão',NOT_COMPLETED:'QA não concluído',CONTEXT_CHANGED:'Contexto alterado durante o teste'};
function describe(r){return labels[r.status]||r.status;}
function mount(panel){
 if(!panel)return;const $=id=>panel.querySelector('#'+id);const status=t=>{$('forge07-status').textContent=t;};
 const db=()=>open(root.localStorage);
 function render(){
  const rows=db().list().slice().reverse();$('forge07-list').replaceChildren();
  for(const r of rows){const card=document.createElement('article');card.className='agent01-card';
   for(const [tag,txt] of [['strong',describe(r)],['p',r.project+' · '+r.instruction],['p','Revisões: '+r.beforeRevision+' → '+r.afterRevision],['p','Alertas: '+(r.before?.issues??'sem referência')+' → '+(r.after?.issues??'não observado')+' · revisão humana pendente']]){const el=document.createElement(tag);el.textContent=txt;card.append(el);}
   const b=document.createElement('button');b.type='button';b.className='outline small';b.textContent='Remover registro';b.addEventListener('click',()=>{if(root.confirm('Remover esta observação?'))run(()=>{db().remove(r.id);render();});});card.append(b);$('forge07-list').append(card);
  }status(rows.length+' / '+MAX+' observações locais. Nenhuma equivale a confirmação do bug corrigido.');
 }
 function run(fn){try{fn();}catch(e){status(e.message);}}
 $('forge07-refresh').addEventListener('click',()=>run(render));
 $('forge07-export').addEventListener('click',()=>run(()=>{const url=URL.createObjectURL(new Blob([db().backup()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='FORGEMIND_QA_HISTORY.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
 run(render);
}
const api={snapshot,same,revision,summarize,classify,open,describe,mount};
root.GameForgeForgeEvidence=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
