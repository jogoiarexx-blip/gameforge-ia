'use strict';
const $=id=>document.getElementById(id),L=globalThis.GameForgeEmulationLab,K=globalThis.GameForgeRepoKnowledge;
function run(id,target,fn){$(id).addEventListener('click',()=>{try{const result=fn();$(target).textContent=typeof result==='string'?result:JSON.stringify(result,null,2);}catch(e){$(target).textContent='Erro: '+e.message;}});}
run('diagnose','log-result',()=>{const p=L.plan($('log').value);return (p.findings.length?p.findings.map(f=>f.title+' ('+f.count+') — '+f.status+'\n'+f.matches.map(m=>'L'+m.line+': '+m.text).join('\n')).join('\n\n'):'Nenhum sinal reconhecido. Isso não descarta falhas.')+'\n\nPLANO\n'+p.steps.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\n'+p.cppTemplate;});
run('compare','memory-result',()=>{const v=$('address').value.trim();if(!/^(?:0x[0-9a-f]+|\d+)$/i.test(v))throw Error('Endereço inválido');return L.compare($('mem-a').value,$('mem-b').value,Number(v));});
run('simulate','asm-result',()=>L.simulate($('arch').value,$('asm').value));
$('arch').addEventListener('change',()=>{$('asm').value=$('arch').value==='arm32'?'mov r0, #5\nadd r1, r0, r0':'addiu $1, $0, 5\naddu $2, $1, $1';});
run('search','knowledge-result',()=>{const q=$('query').value.trim();if(!q)return 'Digite uma pergunta.';const p=K.learningPlan('emulação '+q,6);p.references=p.references.filter(r=>r.id.startsWith('emu-'));return p.references.length?K.learningReport(p):'Nenhuma referência de emulação encontrada.';});
for(const [name,cpu,scope,source,url] of L.consoles){const p=document.createElement('p');p.textContent=name+' · '+cpu+' — '+scope+' — ';if(url){const a=document.createElement('a');a.href=url;a.textContent=source;a.target='_blank';a.rel='noopener noreferrer';p.append(a);}else p.append(document.createTextNode(source));$('consoles').append(p);}

const C=globalThis.GameForgeCodeLab;
$('code-analyze').addEventListener('click',async()=>{const b=$('code-analyze');b.disabled=true;try{const selected=[...$('code-files').files];if(selected.length>30||selected.reduce((n,f)=>n+f.size,0)>200000)throw Error('Limite de 30 arquivos e 200 KB');const files=await Promise.all(selected.map(async f=>({path:f.name,code:await f.text()})));if($('code-input').value.trim())files.push({path:$('code-path').value,code:$('code-input').value});const report=C.inspect(files);$('code-result').textContent=JSON.stringify({...report,proposals:C.proposals(report)},null,2);}catch(e){$('code-result').textContent='Erro: '+e.message;}finally{b.disabled=false;}});
run('gap-run','gap-result',()=>{const p=JSON.parse($('gap-input').value);return C.gaps(p.lo,p.hi,p.intervals,p.targets,p.alignment);});
run('trace-run','trace-result',()=>{if(!$('trace-end').value.trim())throw Error('Informe checkpoint final');return C.checkpoints(JSON.parse($('trace-a').value),JSON.parse($('trace-b').value),Number($('trace-end').value));});
for(const s of C.sources){const p=document.createElement('p'),a=document.createElement('a');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=s.repository+' / '+s.path;p.append(a,document.createTextNode(' — '+s.lesson+' · SHA '+s.blob.slice(0,8)));$('code-sources').append(p);}

const M=globalThis.GameForgeEmulationMemory;
function downloadLocal(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function store(){return window.localStorage;}
run('case-save','case-result',()=>{const id=globalThis.crypto?.randomUUID?.()||'case-'+Date.now()+'-'+Math.random().toString(36).slice(2);const r={id,project:$('case-project').value,architecture:$('case-arch').value,symptom:$('case-symptom').value,solution:$('case-solution').value,test:$('case-test').value,evidence:$('case-evidence').value,status:$('case-status').value};const list=M.add(store(),r);return {message:'Tentativa registrada localmente',id,total:list.length};});
run('case-search','case-result',()=>M.search(M.load(store()),$('case-query').value,$('case-arch').value));
run('case-list','case-result',()=>M.load(store()));
run('case-export','case-result',()=>{downloadLocal('gameforge-emulation-memory.json',M.encode(M.load(store())),'application/json');return 'Backup solicitado.';});
$('case-import').addEventListener('change',async()=>{try{const f=$('case-import').files[0];if(!f)return;if(f.size>400000)throw Error('Backup muito grande');const cases=M.importBackup(store(),await f.text());$('case-result').textContent='Backup mesclado: '+cases.length+' registros.';}catch(e){$('case-result').textContent='Erro: '+e.message;}finally{$('case-import').value='';}});
run('case-delete','case-result',()=>{const id=$('case-delete-id').value.trim();if(!id||!M.load(store()).some(c=>c.id===id))throw Error('ID não encontrado');if(!confirm('Remover somente o registro '+id+'?'))return 'Cancelado.';return {total:M.remove(store(),id).length};});
let latestPatch='';
run('patch-run','patch-result',()=>{latestPatch='';const p=M.patch($('patch-path').value,$('patch-before').value,$('patch-after').value);latestPatch=p.diff;return p.changed?p.diff+'\n'+p.warning:'Nenhuma alteração.';});
run('patch-suggest','patch-result',()=>{latestPatch='';const p=M.suggestShift($('patch-path').value,$('patch-before').value);if(!p.changed)return p.reason;$('patch-after').value=p.after;latestPatch=p.diff;return p.diff+'\n'+p.reason+'\n'+p.tests.join('\n');});
for(const id of ['patch-path','patch-before','patch-after'])$(id).addEventListener('input',()=>{latestPatch='';});
run('patch-export','patch-result',()=>{if(!latestPatch)throw Error('Gere um patch primeiro');downloadLocal('gameforge-review.patch',latestPatch,'text/plain');return 'Download solicitado. Revise com git apply --check; não aplicado.';});
run('bench-run','bench-result',()=>M.benchmark(JSON.parse($('bench-pairs').value),$('bench-hardware').value,$('bench-metric').value));
