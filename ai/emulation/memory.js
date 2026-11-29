/* GF-EMU-04: explicit local learning, review-only patches and paired benchmarks. */
(function(root){
'use strict';
const KEY='gameforge.emulation.memory.v1',MAX=150, LIMIT=400000;
const clean=(v,n,label,required=true)=>{if(typeof v!=='string'||v.length>n||(required&&!v.trim()))throw Error('Campo inválido: '+label);return v.trim();};
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tokens=s=>new Set(norm(s).match(/[a-z0-9_]{3,}/g)||[]);
const statuses=['hypothesis','reported-pass','reported-fail'];
function record(x){
 if(!x||typeof x!=='object')throw Error('Registro inválido');
 const r={id:clean(x.id,80,'ID'),project:clean(x.project,100,'projeto'),architecture:clean(x.architecture,40,'arquitetura'),symptom:clean(x.symptom,600,'sintoma'),solution:clean(x.solution,1500,'solução'),test:clean(x.test,1000,'teste',false),evidence:clean(x.evidence,1500,'evidência',false),status:x.status};
 if(!/^[a-zA-Z0-9_-]+$/.test(r.id)||!statuses.includes(r.status))throw Error('ID ou status inválido');
 if(r.status!=='hypothesis'&&(!r.test||!r.evidence))throw Error('Resultado relatado exige teste e evidência');
 return r;
}
function parse(raw){
 if(typeof raw!=='string'||raw.length>LIMIT)throw Error('Backup inválido ou muito grande');
 const data=JSON.parse(raw);if(data?.version!==1||!Array.isArray(data.cases)||data.cases.length>MAX)throw Error('Schema de memória inválido');
 const cases=data.cases.map(record);if(new Set(cases.map(c=>c.id)).size!==cases.length)throw Error('IDs duplicados');
 return {version:1,cases};
}
function encode(cases){const raw=JSON.stringify({version:1,cases});parse(raw);return raw;}
function load(storage){const raw=storage.getItem(KEY);return raw===null?[]:parse(raw).cases;}
function save(storage,cases){const raw=encode(cases);storage.setItem(KEY,raw);return cases;}
function add(storage,x){const cases=load(storage),r=record(x);if(cases.some(c=>c.id===r.id))throw Error('ID já existe; registre nova tentativa com outro ID');return save(storage,[...cases,r]);}
function importBackup(storage,raw){const incoming=parse(raw).cases,existing=load(storage),byId=new Map(existing.map(x=>[x.id,x]));for(const r of incoming){if(byId.has(r.id)&&JSON.stringify(byId.get(r.id))!==JSON.stringify(r))throw Error('Conflito de ID: '+r.id);byId.set(r.id,r);}return save(storage,[...byId.values()]);}
function remove(storage,id){return save(storage,load(storage).filter(c=>c.id!==id));}
function search(cases,query,architecture=''){
 const q=tokens(query),arch=norm(architecture.trim());if(!q.size)return [];
 return cases.map(record).map(r=>{const t=tokens(r.symptom+' '+r.solution+' '+r.project+' '+r.architecture),overlap=[...q].filter(x=>t.has(x)).length;return {record:r,relevance:overlap,scope:!arch?'arquitetura não informada':norm(r.architecture)===arch?'mesma arquitetura':'arquitetura diferente — adaptar e retestar',confidence:r.status==='reported-pass'?'resultado positivo relatado, não verificado independentemente':r.status==='reported-fail'?'tentativa rejeitada; não reaplicar sem nova evidência':'hipótese não validada'};}).filter(x=>x.relevance>0).sort((a,b)=>b.relevance-a.relevance||Number(b.scope==='mesma arquitetura')-Number(a.scope==='mesma arquitetura')||Number(b.record.status==='reported-pass')-Number(a.record.status==='reported-pass')||a.record.id.localeCompare(b.record.id)).slice(0,12);
}
function lines(s){if(typeof s!=='string'||s.length>100000||s.includes('\0')||s.includes('\r'))throw Error('Use texto LF, até 100 mil caracteres por versão');const end=s.endsWith('\n');return {rows:s===''?[]:s.split('\n').slice(0,end?-1:undefined),end};}
function patch(path,before,after){
 if(typeof path!=='string'||! /^[A-Za-z0-9_.\/-]{1,180}$/.test(path)||path.split('/').some(x=>!x||x==='.'||x==='..'||x==='.git'))throw Error('Caminho relativo inválido');
 const a=lines(before),b=lines(after);if(before===after)return {changed:false,diff:'',added:0,removed:0};
 // One contiguous hunk: common prefix/suffix; retain 3 lines of context.
 const x=a.rows,y=b.rows;
 let p=0;while(p<x.length&&p<y.length&&x[p]===y[p]&&(p!==x.length-1||p!==y.length-1||a.end===b.end))p++;
 let s=0;while(s<x.length-p&&s<y.length-p&&x[x.length-1-s]===y[y.length-1-s]&&(s!==0||a.end===b.end))s++;
 // A final line lacking a newline cannot be used as identical context if its newline differs.
 const left=Math.max(0,p-3),right=Math.min(s,3),xe=x.length-s,ye=y.length-s;
 const oldN=xe-left+right,newN=ye-left+right;
 const out=['diff --git a/'+path+' b/'+path,'--- a/'+path,'+++ b/'+path,'@@ -'+(oldN?left+1:left)+','+oldN+' +'+(newN?left+1:left)+','+newN+' @@'];
 const emit=(prefix,arr,i,end)=>{out.push(prefix+arr[i]);if(i===arr.length-1&&!end)out.push('\\ No newline at end of file');};
 for(let i=left;i<p;i++)emit(' ',x,i,a.end);
 for(let i=p;i<xe;i++)emit('-',x,i,a.end);
 for(let i=p;i<ye;i++)emit('+',y,i,b.end);
 for(let i=xe;i<xe+right;i++)emit(' ',x,i,a.end);
 return {changed:true,diff:out.join('\n')+'\n',added:ye-p,removed:xe-p,warning:'Patch proposto pelo usuário, não aplicado nem compilado. Use git apply --check e revise testes. Para arquivo existente apenas.'};
}
function suggestShift(path,code){
 // Narrow proposal only: a literal assignment to an explicitly unsigned 32-bit type.
 // No auto-application and no claim of equivalent behavior for other contexts.
 if(typeof code!=='string'||code.length>100000||!/\.(?:c|cc|cpp|cxx|h|hpp)$/.test(path))throw Error('Forneça C/C++ válido para revisão');
 const re=/^([ \t]*(?:(?:const|static)[ \t]+)*(?:std::)?uint32_t[ \t]+[A-Za-z_]\w*[ \t]*=[ \t]*)1[ \t]*<<[ \t]*31([ \t]*;[ \t]*)$/gm;
 const hits=[...code.matchAll(re)];if(!hits.length)return {changed:false,reason:'Nenhum padrão estrito encontrado; não inventar alteração.'};
 if(/\/\*|R"|\u005c\n/.test(code))return {changed:false,reason:'Comentários de bloco, raw strings ou continuação: revisão manual exigida.'};
 const after=code.replace(re,'$1(1u << 31)$2');return {...patch(path,code,after),after,reason:'Candidato: explicitar operação unsigned em declaração uint32_t. Verificar largura de unsigned, macros, compilador e vetores de fronteira.',tests:['Compilar com os mesmos flags em ambos os targets.','Comparar valor, flags e efeitos observáveis em 0, 30 e 31 bits.','Não tratar como ganho de FPS sem benchmark.']};
}
function benchmark(pairs,hardware,metric){
 hardware=clean(hardware,200,'hardware');if(!['frame-ms','fps'].includes(metric)||!Array.isArray(pairs)||pairs.length<3||pairs.length>100)throw Error('Informe 3 a 100 pares da mesma cena e métrica');
 const values=pairs.map(p=>{if(!p||!Number.isFinite(p.before)||!Number.isFinite(p.after)||p.before<=0||p.after<=0||p.before>100000||p.after>100000)throw Error('Medição inválida');return p;});
 const median=a=>{const s=[...a].sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2;};
 const gains=values.map(p=>100*(metric==='fps'?(p.after/p.before-1):(1-p.after/p.before)));
 return {hardware,metric,pairs:values.length,medianBefore:median(values.map(p=>p.before)),medianAfter:median(values.map(p=>p.after)),medianPairedImprovementPercent:median(gains),improvedRuns:gains.filter(x=>x>0).length,warning:'Dados fornecidos pelo usuário, não medidos pelo GameForge. Mesma cena, resolução, build e input; confirmar imagem, gameplay, p95 e regressões. Não extrapolar para outra GPU/CPU.'};
}
const api={KEY,record,parse,encode,load,save,add,remove,importBackup,search,patch,suggestShift,benchmark};root.GameForgeEmulationMemory=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
