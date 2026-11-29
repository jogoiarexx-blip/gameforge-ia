/* FORGE-AI-08 — typed, browser-only mechanics built from existing runtime contracts. */
(function(root){
'use strict';
const combat=['arena','fps','rpg'];
const templates=[
 {id:'survive',name:'Sobreviver por tempo',genres:combat,parameter:'Segundos',min:5,max:180,initial:45,checks:['Portal bloqueado antes do tempo','Contador avança durante jogo ativo','Saída habilitada ao cumprir objetivo']},
 {id:'collect',name:'Coletar cristais',genres:combat,checks:['Cristais são coletáveis','Portal depende da coleta','Completar fase após objetivo']},
 {id:'eliminate',name:'Eliminar inimigos',genres:combat,checks:['Portal bloqueado enquanto houver inimigos','Derrota contabilizada','Completar fase']},
 {id:'encounter',name:'Encontro com inimigos',genres:combat,parameter:'Quantidade base',min:1,max:24,initial:6,checks:['Quantidade base respeitada; efeitos de campanha podem adicionar inimigos','Colisões e combate funcionam']},
 {id:'boss',name:'Chefe no encontro',genres:combat,checks:['Último inimigo tem perfil de chefe','Dano, morte e progressão funcionam']},
 {id:'laps',name:'Corrida por voltas',genres:['racing'],parameter:'Voltas',min:1,max:8,initial:3,checks:['Portais precisam ser atravessados em ordem','Vitória apenas na volta final']},
 {id:'shop',name:'Loja de munição, cura e dano',genres:['fps'],parameter:'Créditos iniciais',min:0,max:9999,initial:90,global:true,checks:['Créditos ganhos em combate','Compra desconta créditos e altera estado','Recarregar e comprar melhorias de dano']}
];
const specRE=/\bconst GAME_SPEC = (\{[^\n]*\});/g;
function read(input={}){
 const source=input.files?.['game.js'];
 if(typeof source!=='string'||source.length>2500000)throw Error('Crie um jogo compatível primeiro.');
 const matches=[...source.matchAll(specRE)];if(matches.length!==1)throw Error('GAME_SPEC único e editável não encontrado.');
 let spec;try{spec=JSON.parse(matches[0][1]);}catch{throw Error('GAME_SPEC inválido.');}
 if(spec.dimension!=='3d'||!Array.isArray(spec.stages)||!spec.stages.length||spec.stages.length>30||!source.includes('function gameForgeThreeBoot(')||!source.includes('const stageRules=configAt(stage)'))throw Error('Esta biblioteca suporta o runtime GameForge 3D compatível.');
 if(spec.stageConfig!==undefined&&(!Array.isArray(spec.stageConfig)||spec.stageConfig.some(r=>!r||typeof r!=='object'||Array.isArray(r))))throw Error('Configuração de fases inválida.');
 return {source,spec,match:matches[0]};
}
function compatible(t,info){
 if(!t.genres.includes(info.spec.genre))return false;
 const s=info.source;
 if(['survive','collect','eliminate'].includes(t.id))return s.includes('R.missionReady(missionAt(stage),combatGoal())');
 if(t.id==='encounter')return s.includes('stageRules.enemies>0?R.clamp(stageRules.enemies,1,24)');
 if(t.id==='boss')return s.includes("stageRules.boss==='yes'");
 if(t.id==='laps')return s.includes('R.clamp(stageRules.laps,1,8)');
 if(t.id==='shop')return s.includes('function gameForgeCombatEconomyFactory(')&&s.includes('gameForgeCombatEconomyFactory().create(spec.combatEconomy)');
 return false;
}
function inspect(input){const info=read(input);return {source:info.source,genre:info.spec.genre,stages:info.spec.stages.slice(),templates:templates.filter(t=>compatible(t,info)).map(t=>({...t,genres:[...t.genres],checks:[...t.checks]}))};}
function prepare(input,selection,baseline){
 const info=read(input),{source,spec,match}=info;
 if(source!==baseline)throw Error('Código alterado desde a seleção. Atualize a lista.');
 const t=templates.find(t=>t.id===selection?.id);
 if(!t||!compatible(t,info))throw Error('Mecânica incompatível com este runtime.');
 const router=root.GameForgeStudioOrchestrator||(typeof require==='function'?require('./studio-orchestrator'):null);
 const stageSpec=root.GameForgeStageSpec||(typeof require==='function'?require('./stage-spec'):null);
 const instruction=String(input.instruction||'').trim();
 const route=router.plan({instruction,files:input.files,spec});
 if(route.protectedFiles.includes('game.js')||route.restrictions.length)throw Error('Há restrições na instrução principal; revise-as antes de preparar uma mecânica.');
 const phase=selection.phase,value=selection.value;
 if(!t.global&&(!Number.isInteger(phase)||phase<0||phase>=spec.stages.length))throw Error('Fase inválida.');
 if(t.parameter&&(!Number.isInteger(value)||value<t.min||value>t.max))throw Error('Valor fora do intervalo.');
 const next=JSON.parse(JSON.stringify(spec));
 if(t.global){
  if(spec.combatEconomy!==undefined&&(!spec.combatEconomy||typeof spec.combatEconomy!=='object'||Array.isArray(spec.combatEconomy)))throw Error('Economia existente inválida.');
  next.combatEconomy={...next.combatEconomy,enabled:true,startingCredits:value};
 }else{
  next.stageConfig=Array.from({length:next.stages.length},(_,i)=>({...next.stageConfig?.[i]}));
  const row=next.stageConfig[phase];
  if(['survive','collect','eliminate'].includes(t.id)){
   if(row.missionSteps?.length||row.npcQuest&&!row.npcQuest.sideQuest)throw Error('A fase possui missão encadeada ou NPC principal; preserve esse contrato.');
   row.mission=t.id;if(t.id==='survive')row.seconds=value;else delete row.seconds;
  }else if(t.id==='encounter')row.enemies=value;
  else if(t.id==='boss')row.boss='yes';
  else if(t.id==='laps')row.laps=value;
 }
 if(JSON.stringify(next)===JSON.stringify(spec))throw Error('A mecânica já está configurada.');
 // Rebuild derived phase metadata, not the GDD or executable runtime.
 const derived=stageSpec.compile(JSON.parse(JSON.stringify(next)),'','');
 if(!t.global){
  const old=Array.isArray(spec.stageSpecs)?spec.stageSpecs:[];
  next.stageSpecs=derived.stageSpecs.map((r,i)=>i!==phase&&old[i]?old[i]:{...r,source:old[i]?.source||[],forgeMind:{template:t.id,checkpoint:'FORGE-AI-08',status:'QA_PENDING'}});
 }else if(Array.isArray(spec.stageSpecs)){
  next.stageSpecs=spec.stageSpecs.map((r,i)=>({...r,checkpoint:derived.stageSpecs[i]?.checkpoint||r.checkpoint}));
 }else next.stageSpecs=derived.stageSpecs;
 const replacement='const GAME_SPEC = '+JSON.stringify(next).replace(/<\//g,'<\\/')+';';
 const patched=source.slice(0,match.index)+replacement+source.slice(match.index+match[0].length);
 const candidate=router.stage({currentFiles:input.files,proposedFiles:{...input.files,'game.js':patched},route});
 return {candidate,spec:next,title:t.name,phase:t.global?null:phase,checks:[...t.checks,'Verificar compatibilidade de saves e reinício da fase'],execution:'NOT_RUN',approvalRequired:true};
}
function mount(panel,getInput,onStage){
 if(!panel)return;
 const $=id=>panel.querySelector('#'+id),status=t=>{$('forge08-status').textContent=t;};
 let loaded=null;
 function configure(){
  const t=loaded?.templates.find(x=>x.id===$('forge08-template').value);
  $('forge08-phase').disabled=!t||!!t.global;
  $('forge08-value').disabled=!t?.parameter;
  $('forge08-value-label').textContent=t?.parameter||'Sem parâmetro';
  if(t?.parameter){$('forge08-value').min=t.min;$('forge08-value').max=t.max;$('forge08-value').value=t.initial;}
  $('forge08-checks').textContent=t?'Testes necessários: '+t.checks.join(' · '):'Nenhuma mecânica compatível.';
  $('forge08-stage').disabled=!t;
 }
 $('forge08-load').addEventListener('click',()=>{
  loaded=null;$('forge08-template').replaceChildren();$('forge08-phase').replaceChildren();
  try{
   loaded=inspect(getInput());
   for(const t of loaded.templates){const o=document.createElement('option');o.value=t.id;o.textContent=t.name;$('forge08-template').append(o);}
   loaded.stages.forEach((name,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=(i+1)+' — '+name;$('forge08-phase').append(o);});
   status(loaded.templates.length+' modelo(s) compatível(is) · '+loaded.genre+'.');
  }catch(e){status(e.message);}
  configure();
 });
 $('forge08-template').addEventListener('change',configure);
 $('forge08-stage').addEventListener('click',()=>{
  try{
   if(!loaded)throw Error('Carregue o jogo.');
   const input=getInput(),id=$('forge08-template').value,t=loaded.templates.find(x=>x.id===id);
   if(!t)throw Error('Selecione uma mecânica.');
   const result=prepare(input,{id,phase:Number($('forge08-phase').value),value:t.parameter?Number($('forge08-value').value):undefined},loaded.source);
   onStage(result,input,loaded.source);loaded=null;$('forge08-stage').disabled=true;status('Proposta pronta no painel de evolução. Revise e aprove para testar.');
  }catch(e){status(e.message);}
 });
}
const api={inspect,prepare,mount,count:templates.length};
root.GameForgeForgeMechanics=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
