/* Native Studio integration: lazy local modules, no iframe or external API. */
(function(){
'use strict';
const panel=document.getElementById('ai-workspace'),status=document.getElementById('gf-ai-load-status');
if(!panel||!status)return;
const scripts=['ai/neural/network.js','ai/neural/router.js','ai/neural/feedback-core.js','ai/emulation/lab.js','ai/emulation/code-lab.js','ai/emulation/memory.js','ai/emulation/neural.js','ai/emulation/neural-weights.js','ai/emulation/neural-corpus.js','ai/emulation/neural-candidate.js','ai/emulation/corpus-evaluation.js','ai/emulation/agents.js','ai/agents/core.js','ai/agents/cycle.js','ai/neural/ui.js','ai/neural/feedback-ui.js','ai/agents/ui.js','ai/emulation/ui.js'];
let ready=null;
function load(){if(ready)return ready;status.textContent='Carregando IA local…';ready=(async()=>{for(const path of scripts)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='./'+path;s.onload=resolve;s.onerror=()=>reject(Error('Falha ao carregar '+path));document.head.append(s);});status.textContent='Módulos locais carregados. Cada área informa a disponibilidade dos pesos.';return true;})().catch(e=>{status.textContent=e.message+' — recarregue o Studio para tentar novamente.';return false;});return ready;}
window.GameForgeStudioAI={load};
panel.addEventListener('toggle',()=>{if(panel.open)load();});
function reveal(){if(location.hash==='#ai-workspace'||location.hash.startsWith('#gf-ai-')){panel.open=true;const el=document.getElementById(location.hash.slice(1));if(el?.tagName==='DETAILS')el.open=true;load();requestAnimationFrame(()=>el?.scrollIntoView({block:'start'}));}}
window.addEventListener('hashchange',reveal);reveal();
document.querySelectorAll('a[href="#ai-workspace"]').forEach(a=>a.addEventListener('click',()=>{panel.open=true;load();}));
const context=document.getElementById('gf-ai-use-project');context.addEventListener('click',async()=>{context.disabled=true;try{if(await load())document.dispatchEvent(new CustomEvent('gameforge:ai-request-project'));}finally{context.disabled=false;}});
document.addEventListener('gameforge:ai-project-context',e=>{const {name,instruction,files,omitted}=e.detail;document.getElementById('gf-emu-agent-project').value=name;document.getElementById('gf-emu-case-project').value=name;if(instruction){for(const id of ['gf-nn-q','gf-agents-cmd','gf-emu-agent-goal','gf-emu-neural-input']){const el=document.getElementById(id);el.value=instruction;el.dispatchEvent(new Event('input'));}}document.getElementById('gf-ai-context-status').textContent='Projeto '+name+' · '+Object.keys(files).length+' arquivos de texto disponíveis aos agentes; '+omitted+' ignorados pelo limite/formato. Nenhuma alteração aplicada.';});
})();
