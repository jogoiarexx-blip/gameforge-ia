/* GF-AI-11 — explicit local engineering knowledge, not weight training. */
(function(root){
'use strict';
const KEY='gf-engineering-memory-v1',MAX=200;
const areas=['gameplay','graphics','performance','network','save','code','emulation'];
const outcomes=['hypothesis','success','failure'];
const stop=new Set(['para','com','uma','que','dos','das','como','mais','nos','por','sem','jogo','game','melhorar','the','and','for','from','with']);
function words(s){return new Set((String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!stop.has(w)));}
function field(x,k,max,required=true){const v=x[k];if(typeof v!=='string'||v.length>max||v.includes('\0')||(required&&!v.trim()))throw Error('Campo inválido: '+k);return v.trim();}
function record(x){
 if(!x||typeof x!=='object'||!areas.includes(x.area)||!outcomes.includes(x.outcome))throw Error('Área ou resultado inválido.');
 const id=field(x,'id',80),project=field(x,'project',90),problem=field(x,'problem',1000),solution=field(x,'solution',2000),evidence=field(x,'evidence',1000,false),date=field(x,'date',40);
 if(!/^[a-z0-9-]+$/i.test(id)||!Number.isFinite(Date.parse(date)))throw Error('ID ou data inválido.');
 if(x.outcome!=='hypothesis'&&!evidence)throw Error('Resultados relatados exigem evidência; caso contrário registre hipótese.');
 return {id,project,area:x.area,problem,solution,outcome:x.outcome,evidence,date,verification:x.outcome==='hypothesis'?'UNTESTED':'USER_REPORTED'};
}
function parse(raw){
 if(typeof raw!=='string'||raw.length>1500000)throw Error('Backup acima do limite.');
 const x=JSON.parse(raw);
 if(x?.version!==1||!Array.isArray(x.records)||x.records.length>MAX)throw Error('Backup inválido.');
 const records=x.records.map(record);
 if(new Set(records.map(r=>r.id)).size!==records.length)throw Error('IDs duplicados.');
 return records;
}
function load(storage){const raw=storage.getItem(KEY);return raw===null?[]:parse(raw);}
function save(storage,records){const raw=JSON.stringify({version:1,records});const checked=parse(raw);storage.setItem(KEY,raw);return checked;}
function add(storage,x){const list=load(storage),r=record(x);if(list.some(y=>y.id===r.id))throw Error('ID já registrado.');if(list.some(y=>y.project.toLowerCase()===r.project.toLowerCase()&&y.problem===r.problem&&y.solution===r.solution&&y.outcome===r.outcome&&y.evidence===r.evidence))throw Error('Experiência duplicada.');return save(storage,[...list,r]);}
function merge(storage,raw){const list=load(storage),map=new Map(list.map(x=>[x.id,x]));for(const x of parse(raw)){if(map.has(x.id)&&JSON.stringify(map.get(x.id))!==JSON.stringify(x))throw Error('Conflito de ID: '+x.id);map.set(x.id,x);}return save(storage,[...map.values()]);}
function remove(storage,id){return save(storage,load(storage).filter(x=>x.id!==id));}
function search(records,query,project='',limit=5){
 const q=words(query),p=String(project).toLowerCase().trim();
 const rank=records.map(record).map(r=>{const a=words(r.problem+' '+r.area),b=words(r.solution),overlap=[...q].filter(x=>a.has(x)||b.has(x));const score=overlap.reduce((n,x)=>n+(a.has(x)?3:1),0);return {record:r,score:score?score+(p&&r.project.toLowerCase()===p?2:0):0,matched:overlap};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.record.id.localeCompare(b.record.id));
 const n=Math.max(1,Math.min(10,Number.isInteger(limit)?limit:5));
 const group=outcome=>rank.filter(x=>x.record.outcome===outcome).slice(0,n);
 return {solutions:group('success'),avoidRepeating:group('failure'),hypotheses:group('hypothesis'),method:'lexical retrieval, user-reported evidence, not independent verification'};
}
function safeSearch(storage,query,project){try{return search(load(storage),query,project);}catch(e){return {solutions:[],avoidRepeating:[],hypotheses:[],error:String(e.message||e)};}}
function setup(doc,win){
 const $=id=>doc.getElementById('gf-mem-'+id);if(!$('add'))return;
 const status=s=>$('status').textContent=s;
 const storage=win.localStorage;
 function render(){
  try{const list=load(storage),holder=$('list');holder.replaceChildren();
   for(const r of list.slice().reverse()){const row=doc.createElement('div'),label=doc.createElement('span'),button=doc.createElement('button');label.textContent=r.project+' · '+r.area+' · '+r.outcome+' · '+r.problem;button.type='button';button.textContent='Excluir';button.addEventListener('click',()=>{if(win.confirm('Excluir esta experiência local?'))try{remove(storage,r.id);render();status('Experiência excluída.');}catch(e){status(e.message);}});row.append(label,button);holder.append(row);}status(list.length+'/'+MAX+' experiências locais.');
  }catch(e){status(e.message);}
 }
 $('add').addEventListener('click',()=>{try{add(storage,{id:win.crypto.randomUUID(),date:new Date().toISOString(),...Object.fromEntries(['project','area','problem','solution','outcome','evidence'].map(k=>[k,$(k).value]))});render();status('Experiência registrada; disponível para consultas do bot.');}catch(e){status(e.message);}});
 $('search').addEventListener('click',()=>{try{$('report').textContent=JSON.stringify(search(load(storage),$('query').value,$('project').value),null,2);}catch(e){status(e.message);}});
 $('export').addEventListener('click',()=>{try{const url=win.URL.createObjectURL(new Blob([JSON.stringify({version:1,records:load(storage)},null,2)],{type:'application/json'}));const a=doc.createElement('a');a.href=url;a.download='gameforge-engineering-memory.json';a.click();setTimeout(()=>win.URL.revokeObjectURL(url),1000);}catch(e){status(e.message);}});
 $('import').addEventListener('change',async()=>{try{const f=$('import').files?.[0];if(!f)return;if(f.size>1500000)throw Error('Backup acima do limite.');merge(storage,await f.text());render();status('Backup mesclado.');}catch(e){status(e.message);}finally{$('import').value='';}});
 render();
}
const api={KEY,record,parse,load,save,add,merge,remove,search,safeSearch,setup};if(typeof module!=='undefined')module.exports=api;else{root.GameForgeEngineeringMemory=api;try{setup(document,root);}catch(e){const el=document.getElementById('gf-mem-status');if(el)el.textContent='Memória indisponível: '+e.message;}}
})(typeof globalThis!=='undefined'?globalThis:this);
