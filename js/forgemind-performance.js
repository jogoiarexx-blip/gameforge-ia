/* FORGE-AI-09 — read-only preview telemetry and explicitly reviewed quality profiles. */
(function(root){
'use strict';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const median=values=>{const x=values.slice().sort((a,b)=>a-b);return x.length?(x[Math.floor((x.length-1)/2)]+x[Math.ceil((x.length-1)/2)])/2:null;};
const finite=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const round=v=>v===null?null:Math.round(v*100)/100;
function summarize(samples){
 if(!Array.isArray(samples)||samples.length<6)throw Error('Amostras insuficientes.');
 const first=samples[0],fps=[],draw=[],tri=[],ratios=[],geo=[];
 for(let i=0;i<samples.length;i++){
  const s=samples[i],t=s.telemetry,r=t?.render;
  if(!t||t.dimension!=='3d'||t.state!=='play'||t.paused||!finite(t.frames)||!finite(s.at)||!s.visible||t.stage!==first.telemetry?.stage||t.genre!==first.telemetry?.genre||r?.mode!==first.telemetry?.render?.mode||s.errors?.length)throw Error('Cena, estado ou telemetria mudou; medição descartada. Mantenha a partida ativa.');
  if(!r||!r.mode||!finite(r.drawCalls)||!finite(r.triangles)||!finite(r.pixelRatio))throw Error('Contadores de renderização indisponíveis.');
  draw.push(r.drawCalls);tri.push(r.triangles);ratios.push(r.pixelRatio);if(finite(r.geometries))geo.push(r.geometries);
  if(i){const p=samples[i-1],dt=s.at-p.at,df=t.frames-p.telemetry.frames;if(dt<100||dt>2500||df<0)throw Error('Janela de medição inválida.');fps.push(df*1000/dt);}
 }
 return {stage:first.telemetry.stage,genre:first.telemetry.genre,mode:first.telemetry.render.mode,windows:fps.length,durationMs:Math.round(samples.at(-1).at-first.at),fpsMedian:round(median(fps)),fpsMin:round(Math.min(...fps)),drawCalls:round(median(draw)),triangles:round(median(tri)),pixelRatio:round(median(ratios)),geometries:round(median(geo)),method:'Contador de quadros por tempo real; mediana de janelas, não tempo de GPU ou percentil por frame.'};
}
async function measure(frame,{transport,valid=()=>true,onUpdate=()=>{},visible=()=>!document.hidden,now=()=>performance.now(),delay=sleep}={}){
 const t=transport(frame),samples=[];
 try{
  onUpdate('Mantenha o jogo em execução. Medição inicia em 3 segundos.');
  await delay(3000);
  for(let i=0;i<9;i++){
   if(!valid()||!visible())throw Error('Projeto ou visibilidade mudou durante a medição.');
   const data=await t.send('inspect');samples.push({at:now(),visible:visible(),telemetry:data.telemetry,errors:data.errors});
   if(!valid())throw Error('Prévia alterada.');
   if(i<8)await delay(400);
  }
  return summarize(samples);
 }finally{t.close();}
}
function compare(a,b){
 if(!a||!b||a.projectId!==b.projectId||a.generation!==b.generation||a.viewport!==b.viewport||a.metrics.stage!==b.metrics.stage||a.metrics.genre!==b.metrics.genre||a.metrics.mode!==b.metrics.mode)throw Error('Referência incompatível: use o mesmo projeto, fase, modo e tamanho de prévia.');
 const x=a.metrics,y=b.metrics;
 return {fpsDelta:round(y.fpsMedian-x.fpsMedian),fpsPercent:x.fpsMedian>0?round((y.fpsMedian/x.fpsMedian-1)*100):null,drawDelta:round(y.drawCalls-x.drawCalls),trianglesDelta:round(y.triangles-x.triangles),note:'Comparação observacional, não benchmark controlado: posição, carga de cena e hardware podem variar.'};
}
function advise(m,target=30){
 if(!m||!finite(m.fpsMedian))return [];
 const rows=[];
 if(m.fpsMedian<target)rows.push('FPS abaixo da meta: compare perfil leve e perfil atual na mesma cena. Não reduza entidades ou física sem testes.');
 if(m.drawCalls>200)rows.push('Mais de 200 draw calls (limiar heurístico): investigue agrupamento de materiais, instancing e visibilidade.');
 if(m.triangles>200000)rows.push('Mais de 200 mil triângulos (limiar heurístico): avalie LOD e geometria repetida.');
 if(m.pixelRatio>1.2)rows.push('Resolução acima de 1,2×: teste perfil leve, verificando nitidez e HUD.');
 if(!rows.length)rows.push('Nenhum limiar heurístico atingido; não altere qualidade sem necessidade.');
 rows.push('Não há medição de tempo GPU, RAM ou VRAM; não atribua gargalo somente pelos contadores.');
 return rows;
}
const profiles={light:{quality:'low',shadows:false},balanced:{quality:'medium',shadows:true}};
function prepare(input={},profile,baseline){
 const source=input.files?.['game.js'],p=profiles[profile];
 if(!Object.hasOwn(profiles,profile)||!p||typeof source!=='string'||source!==baseline||source.length>2500000)throw Error('Perfil inválido ou código mudou.');
 const matches=[...source.matchAll(/\bconst GAME_SPEC = (\{[^\n]*\});/g)];
 if(matches.length!==1||!source.includes('function gameForgeThreeBoot(')||!source.includes('spec.renderProfile'))throw Error('Runtime 3D compatível não localizado.');
 let spec;try{spec=JSON.parse(matches[0][1]);}catch{throw Error('GAME_SPEC inválido.');}
 if(spec.dimension!=='3d'||!['arena','fps','rpg','racing','platform'].includes(spec.genre)||!spec.renderProfile||typeof spec.renderProfile!=='object'||Array.isArray(spec.renderProfile))throw Error('Perfil gráfico não compatível.');
 const router=root.GameForgeStudioOrchestrator||(typeof require==='function'?require('./studio-orchestrator'):null);
 const route=router.plan({instruction:String(input.instruction||'').trim(),files:input.files,spec});
 if(route.restrictions.length||route.protectedFiles.includes('game.js'))throw Error('Restrições na instrução: revise antes de otimizar.');
 const next={...spec,renderProfile:{...spec.renderProfile,...p},graphicsQuality:p.quality,worldOptions:{...spec.worldOptions,quality:p.quality}};
 if(JSON.stringify(next)===JSON.stringify(spec))throw Error('O perfil já está configurado.');
 const match=matches[0],replacement='const GAME_SPEC = '+JSON.stringify(next).replace(/<\//g,'<\\/')+';';
 const patched=source.slice(0,match.index)+replacement+source.slice(match.index+match[0].length);
 return {candidate:router.stage({currentFiles:input.files,proposedFiles:{...input.files,'game.js':patched},route}),spec:next,title:'Perfil gráfico '+(profile==='light'?'leve':'equilibrado'),phase:null,checks:['Comparar FPS na mesma fase e condições','Conferir sombras, nitidez, HUD e jogabilidade','Desfazer se não compensar'],execution:'NOT_RUN'};
}
function mount(panel,context,run,onStage,onRecord){
 if(!panel)return;const $=id=>panel.querySelector('#'+id),status=t=>{$('forge09-status').textContent=t;};
 let latest=null,baseline=null,busy=false;
 function render(){
  $('forge09-baseline').disabled=busy||!latest;$('forge09-compare').disabled=busy||!latest||!baseline;$('forge09-stage').disabled=busy||!latest;$('forge09-measure').disabled=busy;
  $('forge09-report').textContent=latest?JSON.stringify(latest.metrics,null,2)+'\n\n'+advise(latest.metrics,Number($('forge09-target').value)).join('\n'):'Nenhuma medição.';
 }
 $('forge09-measure').addEventListener('click',async()=>{
  if(busy)return;busy=true;latest=null;render();
  try{latest=await run(status);status(latest?'Medição observada. Guarde referência antes de alterar qualidade.':'Operação indisponível.');}catch(e){status(e.message);}
  finally{busy=false;render();}
 });
 $('forge09-target').addEventListener('change',render);
 $('forge09-baseline').addEventListener('click',()=>{if(latest&&!busy){baseline=latest;status('Referência guardada nesta sessão.');render();}});
 $('forge09-compare').addEventListener('click',()=>{try{$('forge09-report').textContent=JSON.stringify(compare(baseline,latest),null,2)+'\n\nMedição atual:\n'+JSON.stringify(latest.metrics,null,2);}catch(e){status(e.message);}});
 $('forge09-record')?.addEventListener('click',()=>{try{if(busy||!baseline||!latest)throw Error('Guarde referência e faça nova medição.');compare(baseline,latest);if(!onRecord)throw Error('Registro indisponível.');onRecord(baseline,latest);status('Comparação observacional vinculada ao histórico de QA.');}catch(e){status(e.message);}});
 $('forge09-stage').addEventListener('click',()=>{
  try{if(!latest)throw Error('Meça primeiro.');const i=context();
   if(latest.projectId!==i.projectId||latest.generation!==i.generation||latest.source!==i.files['game.js'])throw Error('Projeto mudou: meça novamente.');
   const result=prepare(i,$('forge09-profile').value,latest.source);onStage(result,i,latest.source);status('Proposta pronta; revise no painel de evolução.');}
  catch(e){status(e.message);}
 });
 render();
}
const api={summarize,measure,compare,advise,prepare,mount};
root.GameForgeForgePerformance=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
