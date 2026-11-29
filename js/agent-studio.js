/* GF-AGENT-01: central de planejamento local. Nenhuma execução ou credencial. */
(function(root){
'use strict';
const models=['A definir','Codex','Claude','Gemini','DeepSeek','Qwen','OpenCode','Ollama'];
const roles={architecture:'Codex',gameplay:'Claude',graphics:'Gemini',quality:'OpenCode'};
function build(input={},choices={}){
 const handoff=root.GameForgeAgentHandoff||(typeof require==='function'?require('./agent-handoff'):null);
 if(!String(input.instruction||'').trim())throw Error('Descreva a melhoria antes de planejar.');
 if(!input.files||typeof input.files['game.js']!=='string')throw Error('Crie ou restaure um jogo antes de planejar.');
 const manifest=handoff.create(input);
 return {version:1,checkpoint:'GF-AGENT-01',mode:'PLAN_ONLY',project:String(input.spec?.title||input.spec?.name||'Jogo atual'),instruction:String(input.instruction).slice(0,12000),restrictions:manifest.restrictions,protectedFiles:manifest.protectedFiles,agents:manifest.tasks.map(task=>({...task,model:models.includes(choices[task.agentId])?choices[task.agentId]:(roles[task.agentId]||models[0]),status:'PLANNED',execution:'NOT_RUN'})),gate:manifest.gate};
}
function mount(panel,getInput){
 if(!panel)return;
 const $=id=>panel.querySelector('#'+id);
 const choices=Object.create(null);
 const node=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 let plan=null;
 function clear(){plan=null;$('agent01-list').replaceChildren();$('agent01-export').disabled=true;}
 function render(){
  clear();
  try{
   plan=build(getInput(),choices);
   $('agent01-status').textContent=plan.agents.length+' responsabilidades planejadas · nenhum agente executado.';
   for(const task of plan.agents){
    const card=node('article','');card.className='agent01-card';
    card.append(node('strong',task.title),node('p','PLANEJADO · NÃO EXECUTADO'));
    const label=node('label','Modelo preferido (não conectado)');const select=document.createElement('select');
    for(const model of models){const op=node('option',model);op.value=model;select.append(op);}
    select.value=task.model;select.addEventListener('change',()=>{choices[task.agentId]=select.value;task.model=select.value;});
    label.append(select);card.append(label);
    card.append(node('p','Arquivos previstos: '+(task.files.map(f=>f.path).join(', ')||'Somente planejamento/revisão')));
    const list=document.createElement('ul');for(const test of task.acceptance)list.append(node('li',test));card.append(list);
    $('agent01-list').append(card);
   }
   $('agent01-export').disabled=false;
  }catch(err){$('agent01-status').textContent=err.message;}
 }
 $('agent01-plan').addEventListener('click',render);
 $('agent01-export').addEventListener('click',()=>{
  // Recalculate against current state instead of exporting stale file revisions.
  render();if(!plan)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(plan,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='GAMEFORGE_AGENT_PLAN.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
}
const api={build,mount,models:Object.freeze(models.slice())};
root.GameForgeAgentStudio=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
