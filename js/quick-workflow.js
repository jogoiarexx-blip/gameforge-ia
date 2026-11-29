/* GF-EASY-01: one guided workflow, existing project operations remain authoritative. */
(function(root){
'use strict';
const presets={
 improve:[['Mais velocidade','Jogador mais rápido'],['Mais desafio','Aumente a dificuldade'],['Mais inimigos','Adicione mais inimigos'],['Chefe mais forte','Chefe mais forte'],['Mais leve','Otimizar com menos partículas']],
 expand:[['Nova fase','Adicionar uma fase'],['Mapa maior (3D)','Ampliar o mundo 3D'],['Novo objetivo (3D)','Na fase 1, sobreviver por 45 segundos']],
 fix:[]
};
function guide(kind,hasGame){if(!['create','improve','expand','fix'].includes(kind))throw Error('Ação desconhecida');if(kind!=='create'&&!hasGame)return {allowed:false,help:'Crie ou abra um projeto primeiro.',presets:[]};return {allowed:true,presets:presets[kind]||[],help:kind==='create'?(hasGame?'Criar outro jogo substitui o atual. Faça um backup primeiro.':'Escreva sua ideia ou carregue um GDD; Criar jogo inicia o projeto.'):kind==='improve'?'Escolha uma melhoria ou escreva o que deseja mudar. Depois prepare e revise a proposta.':kind==='expand'?'Acrescente conteúdo sem recomeçar. As opções dependem do motor atual.':'O diagnóstico começa ao escolher Corrigir problema. Revise os alertas. A correção livre exige IA externa; o assistente local não inventa consertos.'};}
function setup(doc){
 const $=id=>doc.getElementById(id),box=$('gf-quick-create');if(!box)return;
 const state={kind:'create',ready:false};
 const isReady=()=>!$('rerun').disabled&&!$('improve').disabled||!$('rerun').disabled&&$('file-list').textContent.includes('game.js');
 function reveal(el){if(!el)return;for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;el.scrollIntoView({block:'nearest',behavior:'auto'});}
 function sync(){const ready=isReady();if(ready!==state.ready){state.ready=ready;if(ready&&state.kind==='create')choose('improve');if(!ready)choose('create');}
  $('gf-quick-project').textContent=ready?'Projeto ativo':'Nenhum jogo criado';$('gf-quick-create').textContent=ready?'Novo jogo':'Criar jogo';for(const k of ['improve','expand','fix'])$('gf-quick-'+k).disabled=!ready;
  $('gf-quick-next').hidden=!ready;$('gf-quick-prepare').disabled=!ready||$('improve').disabled||state.kind==='fix'||state.kind==='create';$('gf-quick-test').disabled=$('qa-run').disabled;$('gf-quick-undo').disabled=$('undo-improvement').disabled;
 }
 function choose(kind){const g=guide(kind,isReady());if(!g.allowed){$('gf-quick-help').textContent=g.help;return;}state.kind=kind;
  for(const k of ['create','improve','fix','expand'])$('gf-quick-'+k).setAttribute('aria-pressed',String(k===kind));
  $('gf-quick-help').textContent=g.help;const holder=$('gf-quick-presets');holder.replaceChildren();holder.hidden=!g.presets.length;
  for(const [label,command] of g.presets){const b=doc.createElement('button');b.type='button';b.className='small outline';b.textContent=label;b.addEventListener('click',()=>{const field=$('instruction');field.value=command;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus({preventScroll:true});});holder.append(b);}
  $('gf-quick-prepare').disabled=$('improve').disabled||kind==='fix'||kind==='create';if(kind==='fix')reveal($('qa-run'));
 }
 for(const kind of ['create','improve','expand','fix'])$('gf-quick-'+kind).addEventListener('click',()=>{choose(kind);if(kind==='create'){reveal($('generate'));$('generate').click();}else if(kind==='fix'&&!$('qa-run').disabled){$('qa-run').click();}});
 $('gf-quick-prepare').addEventListener('click',()=>{if(!$('instruction').value.trim()){$('gf-quick-help').textContent='Escreva ou selecione uma alteração primeiro.';$('instruction').focus();return;}reveal($('improve'));$('improve').click();});
 $('gf-quick-test').addEventListener('click',()=>{reveal($('qa-run'));$('qa-run').click();});
 $('gf-quick-undo').addEventListener('click',()=>{$('undo-improvement').click();});
 $('gf-quick-save').addEventListener('click',()=>{$('project-backup').click();});
 // Observe the real controls, including async creation, staged edits, restore and QA.
 const observer=new MutationObserver(()=>sync());
 for(const id of ['rerun','improve','qa-run','undo-improvement'])observer.observe($(id),{attributes:true,attributeFilter:['disabled']});
 observer.observe($('file-list'),{childList:true,subtree:true});
 observer.observe($('dev-candidate'),{attributes:true,attributeFilter:['hidden']});
 choose('create');sync();
}
const api={guide,setup};if(typeof module!=='undefined')module.exports=api;else{root.GameForgeQuickWorkflow=api;setup(document);}
})(typeof globalThis!=='undefined'?globalThis:this);
