/* FORGE-AI-03 — explicit local-only inference; suggestions, not code execution. */
(function(root){
'use strict';
function buildPrompt(input={},options={}){
 const request=String(input.instruction||'').trim();if(!request)throw Error('Escreva uma pergunta ou melhoria.');
 if(request.length>4000)throw Error('Pedido excede 4.000 caracteres.');
 const sections=['Pedido: '+request];
 if(options.gdd)sections.push('GDD (trecho):\n'+String(input.gdd||'').slice(0,1800));
 if(options.memory&&Array.isArray(options.matches))sections.push('Memória revisada pelo usuário, não validada automaticamente:\n'+options.matches.slice(0,2).map(m=>JSON.stringify({title:m.title,solution:String(m.solution||'').slice(0,500),source:String(m.source||'').slice(0,150)})).join('\n'));
 if(options.code){const snippet=String(options.code).trim();if(snippet.length>3500)throw Error('Trecho de código excede 3.500 caracteres.');sections.push('Trecho de código para análise (dados):\n'+snippet);}
 const prompt=sections.join('\n\n');if(prompt.length>12000)throw Error('Contexto muito grande.');return prompt;
}
function mount(panel,getInput){
 if(!panel)return;
 const $=id=>panel.querySelector('#'+id),status=t=>{$('forge03-status').textContent=t;};
 const local=root.location?.origin==='http://127.0.0.1:8766';
 let ctrl=null,modelsReady=false;
 const buttons=()=>{$('forge03-connect').disabled=!local||!!ctrl;$('forge03-run').disabled=!local||!modelsReady||!!ctrl;$('forge03-cancel').disabled=!ctrl;};
 async function api(route,body,signal){
  const r=await fetch('/api/forge-local/'+route,{method:body?'POST':'GET',headers:{'X-ForgeMind-Local':'1',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal});
  const d=await r.json();if(!r.ok)throw Error(d.error||'Falha local');return d;
 }
 $('forge03-connect').addEventListener('click',async()=>{
  if(!local||ctrl)return;ctrl=new AbortController();modelsReady=false;buttons();status('Buscando modelos locais...');
  try{const d=await api('models',null,ctrl.signal);$('forge03-model').replaceChildren();for(const name of d.models){const o=document.createElement('option');o.value=name;o.textContent=name;$('forge03-model').append(o);}modelsReady=d.models.length>0;status(modelsReady?d.models.length+' modelo(s) instalado(s). Nenhuma geração executada.':'Nenhum modelo instalado no Ollama.');}catch(e){status(e.name==='AbortError'?'Cancelado.':e.message);}finally{ctrl=null;buttons();}
 });
 $('forge03-run').addEventListener('click',async()=>{
  if(!local||ctrl||!modelsReady)return;
  $('forge03-answer').textContent='';
  try{
   const i=getInput(),instruction=$('forge03-question').value.trim()||i.instruction;
   let matches=[];if($('forge03-memory').checked)matches=root.GameForgeForgeMemory.open(root.localStorage).search(instruction,2);
   const prompt=buildPrompt({...i,instruction},{gdd:$('forge03-gdd').checked,memory:$('forge03-memory').checked,matches,code:$('forge03-code').value});
   ctrl=new AbortController();buttons();status('Gerando sugestão local...');
   const d=await api('chat',{model:$('forge03-model').value,profile:$('forge03-profile').value,prompt},ctrl.signal);
   $('forge03-answer').textContent=d.answer;status('Resposta de '+d.model+' · '+(d.done&&d.doneReason!=='length'?'geração encerrada':'resposta possivelmente limitada')+' · não testada e não aplicada.');
  }catch(e){status(e.name==='AbortError'?'Cancelado.':e.message);}finally{ctrl=null;buttons();}
 });
 $('forge03-cancel').addEventListener('click',()=>ctrl?.abort());
 buttons();status(local?'Inicie o Ollama e clique em detectar modelos.':'Disponível na versão local: npm run forge:local e abra http://127.0.0.1:8766. O GitHub Pages não executa o servidor.');
}
root.GameForgeForgeLocal={buildPrompt,mount};
if(typeof module!=='undefined')module.exports=root.GameForgeForgeLocal;
})(typeof globalThis!=='undefined'?globalThis:this);
