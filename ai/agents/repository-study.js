/* GF-AI-09 — public repository sample, read-only; no execution. */
(function(root){
'use strict';
function repoName(input){
 const value=String(input).trim().replace(/^https:\/\/github\.com\//i,'').replace(/\/$/,'').replace(/\.git$/i,'');
 if(!/^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]{1,100}$/.test(value)||value.split('/').some(x=>x==='.'||x==='..'))throw Error('Informe owner/repo ou URL pública de um repositório GitHub.');
 return value;
}
function allowed(p){
 return typeof p==='string'&&p.length<=180&&/^[A-Za-z0-9_.\/-]+$/.test(p)&&p.split('/').every(x=>x&&!x.startsWith('.')&&!['constructor','prototype','__proto__','node_modules','vendor','dist','build','assets','secrets','credentials'].includes(x.toLowerCase()))&&!/(?:secret|credential|password|token|private.key|config.local)/i.test(p)&&/\.(?:js|mjs|cjs|ts|json|html|css|cpp|cc|cxx|c|h|hpp|py|s|asm)$/i.test(p)&&!/(?:\.min\.js|package-lock\.json)$/i.test(p);
}
function select(tree){
 const blobs=tree.filter(x=>x.type==='blob');
 const rank=x=>/^(?:package\.json|index\.html|game\.js|main\.js|src\/main\.[a-z]+|js\/main\.js)$/i.test(x.path)?0:/game|player|world|inventory|physics|render|enemy|mission|network|engine/i.test(x.path)?1:2;
 const eligible=blobs.filter(x=>allowed(x.path)&&Number.isSafeInteger(x.size)&&x.size>=0&&x.size<=100000).sort((a,b)=>rank(a)-rank(b)||a.path.localeCompare(b.path));
 let bytes=0;const picked=[];
 for(const x of eligible){if(picked.length>=30)break;if(bytes+x.size>200000)continue;picked.push(x);bytes+=x.size;}
 return {picked,omitted:blobs.length-picked.length,bytes};
}
async function read(fetcher,url,limit){
 const r=await fetcher(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error('GitHub HTTP '+r.status+' (repositório, limite de API ou conexão).');
 if(Number(r.headers?.get('content-length'))>limit)throw Error('Resposta acima do limite.');
 if(!r.body?.getReader){const s=await r.text();if(s.length>limit)throw Error('Resposta acima do limite.');return s;}
 const reader=r.body.getReader(),decoder=new TextDecoder();let size=0,out='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error('Resposta acima do limite.');}out+=decoder.decode(value,{stream:true});}return out+decoder.decode();}finally{reader.releaseLock();}
}
async function load(input,fetcher){
 const repository=repoName(input),base='https://api.github.com/repos/'+repository;
 const meta=JSON.parse(await read(fetcher,base,100000));
 if(meta.private!==false||typeof meta.default_branch!=='string')throw Error('Somente repositórios públicos.');
 const commit=JSON.parse(await read(fetcher,base+'/commits/'+encodeURIComponent(meta.default_branch),2000000));
 if(!/^[a-f0-9]{40}$/i.test(commit.sha)||! /^[a-f0-9]{40}$/i.test(commit.commit?.tree?.sha))throw Error('Commit ou árvore inválidos.');
 const tree=JSON.parse(await read(fetcher,base+'/git/trees/'+commit.commit.tree.sha+'?recursive=1',4000000));
 if(!Array.isArray(tree.tree))throw Error('Árvore inválida.');
 const chosen=select(tree.tree),files=Object.create(null),errors=[];
 for(const item of chosen.picked){
  try{const path=item.path.split('/').map(encodeURIComponent).join('/');
   const content=await read(fetcher,'https://raw.githubusercontent.com/'+repository+'/'+commit.sha+'/'+path,100000);
   if(content.includes('\0'))throw Error('Não é texto.');
   files[item.path]=content;
  }catch(e){errors.push({path:item.path,error:e.message});}
 }
 return {repository,commit:commit.sha,files,omitted:chosen.omitted+errors.length,truncated:!!tree.truncated,errors,treeEntries:tree.tree.length};
}
function inspect(snapshot){
 const evidence=[];
 const checks=[['Three.js / WebGL',/\bTHREE\.|from\s+['"]three['"]|WebGLRenderer/],['Canvas 2D',/getContext\s*\(\s*['"]2d['"]/],['Inventário / crafting',/\binventory\b|\bcrafting\b/i],['Física / colisões',/\bcollision\b|\brapier\b|\bphysics\b/i],['Multiplayer',/\bRTCPeerConnection\b|\bWebSocket\b|\bpeerjs\b/i],['Salvamento',/\blocalStorage\b|\bindexedDB\b|\bsaveGame\b/i],['Loop de jogo',/\brequestAnimationFrame\b/],['Pendências',/\bTODO\b|\bFIXME\b/]];
 for(const [path,code] of Object.entries(snapshot.files))for(const [system,re] of checks){const m=re.exec(code);if(m)evidence.push({system,path,line:code.slice(0,m.index).split('\n').length,match:m[0]});}
 return {repository:snapshot.repository,commit:snapshot.commit,files:Object.keys(snapshot.files),omitted:snapshot.omitted,truncated:snapshot.truncated,errors:snapshot.errors,evidence,limitations:'Amostra estática e sinais textuais, não prova implementação ou funcionamento. Arquivos omitidos não foram analisados.'};
}
function setup(doc,win){
 const $=id=>doc.getElementById('gf-study-'+id),run=$('run');if(!run)return;
 let report=null;
 run.addEventListener('click',async()=>{
  if(run.disabled)return;run.disabled=true;$('save').disabled=true;report=null;$('report').textContent='';
  try{const goal=$('goal').value.trim();if(!goal||goal.length>4000)throw Error('Descreva uma melhoria em até 4000 caracteres.');
   $('status').textContent='Lendo repositório público e selecionando arquivos…';
   const snapshot=await load($('url').value,win.fetch.bind(win));
   if(!Object.keys(snapshot.files).length)throw Error('Nenhum arquivo de texto disponível nos limites.');
   if(!await win.GameForgeStudioAI.load())throw Error('Módulos do bot indisponíveis.');
   let model=null;try{const r=await win.fetch('./ai/neural/model.json');if(r.ok)model=await r.json();}catch{}
   const agentReport=win.GameForgeGameWorkflow.prepare({kind:'improve',instruction:goal,context:{active:true,files:snapshot.files,omitted:snapshot.omitted}},{cycle:win.GameForgeAgentCycle.cycle,run:win.GameForgeAgents.run,agentAdapters:{network:win.GameForgeNeural,model,graph:win.GameForgeStudioIntelligence.dependencyGraph,knowledge:win.GameForgeRepoKnowledge,codeLab:win.GameForgeCodeLab,emulation:win.GameForgeEmulationLab}});
   report={...inspect(snapshot),goal,lessons:win.GameForgeEngineeringMemory.safeSearch(win.localStorage,goal,snapshot.repository),agents:agentReport.report,neuralAvailable:!!model,projectMutated:false,gameplayVerified:false};
   $('report').textContent=JSON.stringify(report,null,2);$('save').disabled=false;
   $('status').textContent=report.files.length+' arquivos lidos; '+report.omitted+' omitidos; '+report.evidence.length+' sinais de sistemas. '+(report.truncated?'Árvore incompleta. ':'')+'Análise '+(report.agents.status==='partial'?'parcial':'concluída')+'. Nenhuma edição aplicada.';
  }catch(e){$('status').textContent=e.message;}finally{run.disabled=false;}
 });
 $('save').addEventListener('click',()=>{if(!report)return;const url=win.URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=doc.createElement('a');a.href=url;a.download='gameforge-repository-study.json';a.click();setTimeout(()=>win.URL.revokeObjectURL(url),1000);});
}
const api={repoName,allowed,select,load,inspect,setup};if(typeof module!=='undefined')module.exports=api;else{root.GameForgeRepositoryStudy=api;setup(document,root);}
})(typeof globalThis!=='undefined'?globalThis:this);
