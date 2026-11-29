'use strict';
const $=id=>document.getElementById(id),L=globalThis.GameForgeEmulationLab,K=globalThis.GameForgeRepoKnowledge;
function run(id,target,fn){$(id).addEventListener('click',()=>{try{const result=fn();$(target).textContent=typeof result==='string'?result:JSON.stringify(result,null,2);}catch(e){$(target).textContent='Erro: '+e.message;}});}
run('diagnose','log-result',()=>{const p=L.plan($('log').value);return (p.findings.length?p.findings.map(f=>f.title+' ('+f.count+') — '+f.status+'\n'+f.matches.map(m=>'L'+m.line+': '+m.text).join('\n')).join('\n\n'):'Nenhum sinal reconhecido. Isso não descarta falhas.')+'\n\nPLANO\n'+p.steps.map((s,i)=>(i+1)+'. '+s).join('\n')+'\n\n'+p.cppTemplate;});
run('compare','memory-result',()=>{const v=$('address').value.trim();if(!/^(?:0x[0-9a-f]+|\d+)$/i.test(v))throw Error('Endereço inválido');return L.compare($('mem-a').value,$('mem-b').value,Number(v));});
run('simulate','asm-result',()=>L.simulate($('arch').value,$('asm').value));
$('arch').addEventListener('change',()=>{$('asm').value=$('arch').value==='arm32'?'mov r0, #5\nadd r1, r0, r0':'addiu $1, $0, 5\naddu $2, $1, $1';});
run('search','knowledge-result',()=>{const q=$('query').value.trim();if(!q)return 'Digite uma pergunta.';const p=K.learningPlan('emulação '+q,6);p.references=p.references.filter(r=>r.id.startsWith('emu-'));return p.references.length?K.learningReport(p):'Nenhuma referência de emulação encontrada.';});
for(const [name,cpu,scope,source,url] of L.consoles){const p=document.createElement('p');p.textContent=name+' · '+cpu+' — '+scope+' — ';if(url){const a=document.createElement('a');a.href=url;a.textContent=source;a.target='_blank';a.rel='noopener noreferrer';p.append(a);}else p.append(document.createTextNode(source));$('consoles').append(p);}
