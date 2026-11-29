/* FORGE-AI-02 — local, curated memory. No neural training or automatic QA. */
(function(root){
'use strict';
const KEY='gameforge.forgemind.memory.v1',MAX=100;
const clean=(value,max,name)=>{if(typeof value!=='string'||!value.trim()||value.trim().length>max)throw Error(name+' deve conter de 1 a '+max+' caracteres.');return value.trim();};
function normalize(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
const stop=new Set(['com','para','uma','que','dos','das','por','sem','mais','como','jogo','melhorar','the','and']);
function tokens(value){return [...new Set((normalize(value).match(/[a-z0-9]{3,}/g)||[]).filter(w=>!stop.has(w)))];}
function fields(value){return {project:clean(value.project,100,'Projeto'),title:clean(value.title,140,'Título'),problem:clean(value.problem,600,'Problema'),solution:clean(value.solution,1500,'Solução'),evidence:clean(value.evidence,900,'Evidência de teste'),source:clean(value.source,300,'Origem ou revisão')};}
function open(storage){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw Error('Armazenamento local indisponível.');
 function read(){
  const raw=storage.getItem(KEY);if(raw===null)return [];
  let data;try{data=JSON.parse(raw);}catch{throw Error('Memória inválida: não será sobrescrita.');}
  if(data?.version!==1||!Array.isArray(data.entries)||data.entries.length>MAX)throw Error('Formato de memória inválido.');
  const ids=new Set();
  return data.entries.map(row=>{
   if(!row||typeof row.id!=='string'||ids.has(row.id)||row.status!=='USER_ATTESTED'||typeof row.createdAt!=='string')throw Error('Registro inválido.');
   ids.add(row.id);return {...fields(row),id:row.id,status:row.status,createdAt:row.createdAt};
  });
 }
 function write(entries){storage.setItem(KEY,JSON.stringify({version:1,entries}));}
 function add(value){
  if(value?.approved!==true)throw Error('Confirme que você revisou a solução e a evidência.');
  const entry=fields(value),rows=read();
  if(rows.length>=MAX)throw Error('Limite de 100 registros: exporte e remova entradas antigas.');
  if(rows.some(r=>normalize(r.project)===normalize(entry.project)&&normalize(r.title)===normalize(entry.title)&&normalize(r.solution)===normalize(entry.solution)))throw Error('Solução já cadastrada.');
  const id=root.crypto?.randomUUID?.()||('mem-'+Date.now()+'-'+Math.random().toString(36).slice(2));
  const result={...entry,id,status:'USER_ATTESTED',createdAt:new Date().toISOString()};
  write([...rows,result]);return result;
 }
 function remove(id){const rows=read(),next=rows.filter(r=>r.id!==id);if(next.length===rows.length)return false;write(next);return true;}
 function search(query,limit=5){
  const q=tokens(query);if(!q.length)return [];
  const n=Number.isInteger(limit)?Math.max(0,Math.min(20,limit)):5;
  return read().map(r=>{const t=new Set(tokens(r.title+' '+r.problem)),s=new Set(tokens(r.solution+' '+r.project));
   return {...r,score:q.reduce((sum,w)=>sum+(t.has(w)?3:0)+(s.has(w)?1:0),0)};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,n);
 }
 return {list:read,add,remove,search,backup:()=>JSON.stringify({version:1,entries:read()},null,2)};
}
function mount(panel,getInput){
 if(!panel)return;const $=id=>panel.querySelector('#'+id);
 const status=msg=>{$('forge02-status').textContent=msg;};
 const db=()=>open(root.localStorage);
 function render(rows){
  const list=$('forge02-list');list.replaceChildren();
  for(const r of rows){
   const card=document.createElement('article');card.className='agent01-card';
   for(const [tag,txt] of [['strong',r.title],['p',r.project+' · '+r.source],['p','Problema: '+r.problem],['p','Solução: '+r.solution],['p','Evidência declarada pelo usuário: '+r.evidence]]){
    const el=document.createElement(tag);el.textContent=txt;card.append(el);
   }
   const button=document.createElement('button');button.type='button';button.className='outline small';button.textContent='Remover registro';
   button.addEventListener('click',()=>{if(root.confirm('Remover esta solução da memória local?'))run(()=>{db().remove(r.id);all();});});card.append(button);list.append(card);
  }
  if(!rows.length)list.textContent='Nenhuma solução encontrada.';
 }
 function run(fn){try{fn();}catch(e){status('Memória: '+e.message);}}
 function all(){const rows=db().list();render(rows);status(rows.length+' / '+MAX+' registros locais.');}
 $('forge02-save').addEventListener('click',()=>run(()=>{
  const value={};for(const field of ['project','title','problem','solution','evidence','source'])value[field]=$('forge02-'+field).value;
  value.approved=$('forge02-approved').checked;db().add(value);
  for(const field of ['title','problem','solution','evidence','source'])$('forge02-'+field).value='';
  $('forge02-approved').checked=false;all();status('Solução registrada por aprovação manual. Nenhum QA automático executado.');
 }));
 $('forge02-current').addEventListener('click',()=>run(()=>{const i=getInput();$('forge02-project').value=String(i.spec?.title||i.spec?.name||'').slice(0,100);$('forge02-problem').value=String(i.instruction||'').slice(0,600);status('Revise os campos e informe solução, origem e evidência.');}));
 $('forge02-search').addEventListener('click',()=>run(()=>{const rows=db().search($('forge02-query').value||getInput().instruction,10);render(rows);status(rows.length+' resultado(s) por correspondência lexical.');}));
 $('forge02-all').addEventListener('click',()=>run(all));
 $('forge02-backup').addEventListener('click',()=>run(()=>{const url=URL.createObjectURL(new Blob([db().backup()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='FORGEMIND_MEMORY.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Exportação solicitada.');}));
 run(all);
}
root.GameForgeForgeMemory={open,mount};
if(typeof module!=='undefined')module.exports=root.GameForgeForgeMemory;
})(typeof globalThis!=='undefined'?globalThis:this);
