(function(root){'use strict';
// CP81: portable review-only contract shared by Jarvis and GameForge.
const enc=new TextEncoder(),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function field(x,n,label,empty=false){if(typeof x!=='string'||x.includes('\0')||enc.encode(x).length>n||(!empty&&!x.trim()))throw Error(label+' inválido');return x;}
async function digest(value,cryptoApi=globalThis.crypto){if(!cryptoApi?.subtle)throw Error('SHA-256 indisponível; use navegador em contexto seguro');const b=await cryptoApi.subtle.digest('SHA-256',enc.encode(JSON.stringify(value)));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');}
function identity(p){
 if(!obj(p)||!obj(p.files))throw Error('Projeto inválido');
 const id=field(p.assetProjectId,100,'ID');if(!/^[a-z0-9][a-z0-9_-]{7,99}$/i.test(id))throw Error('ID de projeto inválido');
 const name=field(p.name??'',360,'Nome',true),gdd=field(p.gdd??'',1000000,'GDD',true),instruction=field(p.instruction??'',40000,'Instrução',true);
 const keys=Object.keys(p.files).sort();if(keys.length>100||!p.files['game.js']||!p.files['style.css'])throw Error('Projeto sem runtime ou acima do limite');
 let bytes=0;const files=keys.map(k=>{if(!/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,100}$/.test(k)||['__proto__','constructor','prototype'].includes(k))throw Error('Nome de arquivo inválido');const s=field(p.files[k],2000000,'Arquivo '+k,true);bytes+=enc.encode(s).length;if(bytes>18000000)throw Error('Projeto acima do limite');return [k,s];});
 return {id,name,gdd,instruction,files};
}
async function projectBinding(p,cryptoApi){const s=identity(p);return {id:s.id,name:s.name,sha256:await digest(s,cryptoApi),files:s.files.length};}
function normalizeReview(r){
 if(!obj(r)||r.format!=='jarvis-gameforge-exchange'||r.version!==1||r.policy!=='REVIEW_ONLY'||!obj(r.project)||!Array.isArray(r.tasks)||r.tasks.length>32)throw Error('Formato de revisão CP81 inválido');
 const p=r.project,project={id:field(p.id,100,'ID'),name:field(p.name,360,'Nome',true),sha256:field(p.sha256,64,'SHA-256'),files:p.files};
 if(!/^[a-z0-9][a-z0-9_-]{7,99}$/i.test(project.id)||!/^([a-f0-9]{64})$/.test(project.sha256)||!Number.isInteger(project.files)||project.files<2||project.files>100)throw Error('Vínculo inválido');
 const ids=new Set();const tasks=r.tasks.map(t=>{if(!obj(t)||!['P0','P1','P2'].includes(t.priority))throw Error('Tarefa inválida');const id=field(t.id,80,'ID de tarefa');if(!/^[A-Za-z0-9_-]+$/.test(id)||ids.has(id))throw Error('Tarefa duplicada ou inválida');ids.add(id);return {id,priority:t.priority,task:field(t.task,1600,'Tarefa'),source:field(t.source,600,'Fonte'),acceptance:field(t.acceptance,1600,'Aceite'),status:'planejado'};});
 return {format:'jarvis-gameforge-exchange',version:1,policy:'REVIEW_ONLY',project,tasks,warning:'Recomendações para revisão humana. Não executar, aplicar código, importar permissões ou declarar testes aprovados.'};
}
async function createReview(p,tasks,cryptoApi){return normalizeReview({format:'jarvis-gameforge-exchange',version:1,policy:'REVIEW_ONLY',project:await projectBinding(p,cryptoApi),tasks});}
async function checkReview(raw,p,cryptoApi){field(raw,250000,'Revisão');let parsed;try{parsed=JSON.parse(raw);}catch{throw Error('JSON inválido');}const r=normalizeReview(parsed),actual=await projectBinding(p,cryptoApi);if(r.project.id!==actual.id||r.project.sha256!==actual.sha256||r.project.name!==actual.name||r.project.files!==actual.files)throw Error('Revisão obsoleta ou de outro projeto');return r;}

const api={projectBinding,createReview,checkReview};if(typeof module!=='undefined')module.exports=api;else root.GameForgeJarvisReview=api;
})(typeof globalThis!=='undefined'?globalThis:this);
