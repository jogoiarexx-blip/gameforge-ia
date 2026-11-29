/* FM2-06 — constrained campaign continuation and procedural visual detail. */
(function(root){
'use strict';
const dep=(name,path)=>root[name]||(typeof require==='function'?require(path):null);
const known=[
 ['new T.IcosahedronGeometry(.29,1)','new T.IcosahedronGeometry(.29,(!software&&opts.quality===\'high\'?2:1))'],
 ['new T.CylinderGeometry(.3,.3,.21,8)','new T.CylinderGeometry(.3,.3,.21,(!software&&opts.quality===\'high\'?20:8))'],
 ['new T.CylinderGeometry(.16,.24,2.3,5)','new T.CylinderGeometry(.16,.24,2.3,(!software&&opts.quality===\'high\'?12:5))'],
 ['new T.ConeGeometry(1.25,2.6,6)','new T.ConeGeometry(1.25,2.6,(!software&&opts.quality===\'high\'?16:6))'],
 ['new T.ConeGeometry(.9,2.1,6)','new T.ConeGeometry(.9,2.1,(!software&&opts.quality===\'high\'?16:6))']
];
const keys=new Set(['theme','layout','enemies','enemyArchetype','boss','mission','seconds','laps','objective','waves','sceneObjects']);
function read(input){
 const source=input.files?.['game.js'];
 if(typeof source!=='string'||source.length>2500000)throw Error('Gere um jogo 3D compatível.');
 const matches=[...source.matchAll(/\bconst GAME_SPEC = (\{[^\n]*\});/g)];
 if(matches.length!==1||!source.includes('function gameForgeThreeBoot(')||!source.includes("slice(0,30)")||!source.includes('stage+1>=stages.length'))throw Error('Runtime 3D compatível não localizado.');
 let spec;try{spec=JSON.parse(matches[0][1]);}catch{throw Error('GAME_SPEC inválido.');}
 if(spec.dimension!=='3d'||!['arena','fps','rpg','racing','platform'].includes(spec.genre)||!Array.isArray(spec.stages)||!spec.stages.length||spec.stages.length>30)throw Error('Campanha 3D não suportada.');
 return {source,spec,match:matches[0]};
}
function inspect(input){const {source,spec}=read(input);return {source,stages:spec.stages.slice(),remaining:30-spec.stages.length,genre:spec.genre,detailAvailable:known.some(([from])=>source.split(from).length===2)};}
function prepare(input,selection,baseline){
 const {source,spec,match}=read(input);
 if(source!==baseline)throw Error('Projeto mudou. Atualize a seleção.');
 const router=dep('GameForgeStudioOrchestrator','../../js/studio-orchestrator'),stageSpec=dep('GameForgeStageSpec','../../js/stage-spec');
 const instruction=String(input.instruction||'').trim(),route=router.plan({instruction,files:input.files,spec});
 if(route.restrictions.length||route.protectedFiles.includes('game.js')||/\b(?:apenas|somente|s[oó])\s+(?:analis\w*|diagnostic\w*|investig\w*)\b/i.test(instruction))throw Error('Pedido possui restrições ou exige somente análise.');
 const next=JSON.parse(JSON.stringify(spec)),checks=[],details=[];
 let patched=source;
 if(selection.extend===true){
  const {phase,count}=selection;
  if(!Number.isInteger(phase)||phase<0||phase>=spec.stages.length||!Number.isInteger(count)||count<1||count>5||spec.stages.length+count>30)throw Error('Selecione fase válida e 1–5 novas fases, até 30 no total.');
  if(spec.stageConfig!==undefined&&(!Array.isArray(spec.stageConfig)||spec.stageConfig.some(x=>x!=null&&(typeof x!=='object'||Array.isArray(x)))))throw Error('Configuração inválida.');
  const row=spec.stageConfig?.[phase]||{};
  if(Object.keys(row).some(k=>!keys.has(k)))throw Error('Fase contém contratos avançados (NPC, eventos, missões encadeadas ou outros). Escolha fase simples; não serão descartados silenciosamente.');
  next.stageConfig=Array.from({length:spec.stages.length},(_,i)=>JSON.parse(JSON.stringify(spec.stageConfig?.[i]||{})));
  for(let i=0;i<count;i++){
   next.stages.push(String(spec.stages[phase]).slice(0,75)+' — Continuação '+(next.stages.length+1));
   next.stageConfig.push(JSON.parse(JSON.stringify(row)));
  }
  if(next.campaign&&typeof next.campaign==='object'&&!Array.isArray(next.campaign))next.campaign.maxStages=Math.max(next.stages.length,Math.min(30,Number(next.campaign.maxStages)||0));
  const derived=stageSpec.compile(JSON.parse(JSON.stringify(next)),'','');
  next.stageSpecs=derived.stageSpecs.map((v,i)=>i<spec.stages.length&&spec.stageSpecs?.[i]?spec.stageSpecs[i]:v);
  details.push(count+' fase(s) adicionada(s) a partir de '+spec.stages[phase]);
  checks.push('Completar fase anterior e confirmar acesso às novas fases','Verificar objetivos, inimigos, cenário e checkpoint de cada nova fase');
 }
 if(selection.detail===true){
  if(!source.includes('const opts=')||!source.includes('software')||!source.includes('spec.renderProfile'))throw Error('Contratos gráficos não localizados.');
  let changes=0;
  for(const [from,to] of known)if(patched.split(from).length===2){patched=patched.replace(from,to);changes++;}
  next.renderProfile={...next.renderProfile,quality:'high',shadows:true};
  next.worldOptions={...next.worldOptions,quality:'high'};
  if(!changes&&JSON.stringify(next)===JSON.stringify(spec))throw Error('Nenhum novo detalhe compatível identificado.');
  details.push('Perfil alto e '+changes+' construtor(es) de geometria aprimorado(s)');
  checks.push('Comparar aparência, triângulos e FPS na mesma cena','Confirmar colisões, controles e perfil de hardware fraco');
 }
 if(!selection.extend&&!selection.detail)throw Error('Selecione uma melhoria.');
 // Locate spec again after geometry substitutions; never replace arbitrary source.
 const before=match[0],after='const GAME_SPEC = '+JSON.stringify(next).replace(/<\//g,'<\\/')+';';
 patched=patched.replace(before,()=>after);
 const candidate=router.stage({currentFiles:input.files,proposedFiles:{...input.files,'game.js':patched},route});
 return {candidate,spec:next,title:details.join(' · '),phase:null,checks:[...checks,'Faça backup do save; confira documentos de projeto e reinicie a campanha para testar'],execution:'NOT_RUN',approvalRequired:true};
}
function mount(panel,getInput,onStage){
 if(!panel)return;const $=id=>panel.querySelector('#'+id),status=t=>{$('fm206-status').textContent=t;};let loaded=null;
 $('fm206-load').addEventListener('click',()=>{loaded=null;$('fm206-phase').replaceChildren();$('fm206-stage').disabled=true;try{loaded=inspect(getInput());loaded.stages.forEach((name,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=(i+1)+' — '+name;$('fm206-phase').append(o);});$('fm206-count').max=Math.min(5,loaded.remaining);$('fm206-extend').disabled=loaded.remaining===0;if(!loaded.remaining)$('fm206-extend').checked=false;$('fm206-stage').disabled=false;status(loaded.stages.length+' fase(s) atuais · '+loaded.remaining+' disponíveis · '+loaded.genre+'.');}catch(e){status(e.message);}});
 $('fm206-stage').addEventListener('click',()=>{try{if(!loaded)throw Error('Selecione o jogo atual.');const input=getInput(),result=prepare(input,{extend:$('fm206-extend').checked,detail:$('fm206-detail').checked,phase:Number($('fm206-phase').value),count:Number($('fm206-count').value)},loaded.source);onStage(result,input,loaded.source);loaded=null;$('fm206-stage').disabled=true;status('Proposta preparada. Revise e aprove para testar; nada aplicado.');}catch(e){status(e.message);}});
}
const api={inspect,prepare,mount,geometryRules:known.length};root.GameForgeForgeExpansion=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
