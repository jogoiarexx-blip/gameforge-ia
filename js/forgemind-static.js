/* FORGE-AI-04 — browser-only diagnostic knowledge and lexical repair suggestions. */
(function(root){
'use strict';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const words=s=>norm(s).replace(/([a-z])([0-9])/g,'$1 $2').match(/[a-z0-9_$]{3,}/g)||[];
const stop=new Set(['que','com','para','uma','dos','das','sem','jogo','erro','melhorar','corrigir','problema']);
const recipes=[
 ['reference','Variável ou função não definida',/referenceerror|is not defined|nao definid|undefined variable/,'Conferir declaração, importação, ordem dos scripts e escopo. Não inventar uma função vazia para ocultar o erro.','Reproduzir a chamada e verificar se o ReferenceError desaparece sem regressão.'],
 ['null','Objeto ausente ou inicialização incompleta',/typeerror.*(?:null|undefined)|cannot read properties|cannot set properties|objeto nulo/,'Rastrear a origem do objeto, ID do DOM e momento da inicialização. Validar a referência antes do uso quando a ausência for esperada.','Testar inicialização, reinício, troca de fases e objeto ausente.'],
 ['syntax','Sintaxe JavaScript',/syntaxerror|unexpected token|unexpected end|missing initializer|sintaxe/,'Inspecionar a linha indicada e o trecho anterior; conferir chaves, aspas, parênteses e tipo de script. Não remover blocos para mascarar o erro.','Executar verificação de sintaxe e iniciar a prévia.'],
 ['asset','Carregamento de recursos',/404|failed to fetch|failed to load|dynamic import|mime type|textura.*(?:falh|carreg)|asset.*(?:falh|carreg)/,'Conferir nomes e maiúsculas, caminhos relativos ao GitHub Pages, resposta HTTP e tipo MIME. Conferir o arquivo e sua versão antes de trocar a URL.','Testar recarga limpa, acesso via subdiretório e rede lenta.'],
 ['fps','Desempenho e memória',/\bfps\b|desempenho|travamento|lag|otimiz|memoria|draw call/,'Medir tempo por quadro e gargalo CPU/GPU. Reduzir alocações no loop, limitar partículas e objetos distantes, usar instancing/LOD quando compatível. Não reduzir detalhes sem comparação.','Comparar FPS, frame time, draw calls e memória na mesma cena e hardware.'],
 ['collision','Colisões e física',/colis|atravess|fisica|hitbox|tunneling/,'Separar posição visual e collider, conferir escala e atualização por passo; para objetos rápidos avaliar substeps ou CCD.','Testar parede, quinas, velocidade alta, contato com chão e FPS baixo.'],
 ['save','Save e restauração',/salvament|\bsave\b|checkpoint|restore|localstorage|perde.*progresso/,'Versionar estado, restaurar entidades/vida/inventário antes de retomar; tratar dados inválidos sem sobrescrever o backup.','Salvar, recarregar e comparar estado; testar save antigo e corrompido.'],
 ['mobile','Controles mobile',/mobile|celular|touch|pointercancel|joystick|controle.*(?:toque|virtual)/,'Unificar pointer events, separar toque de câmera e movimento, limpar estados em pointercancel/blur e preservar teclado.','Testar multitoque, orientação, perder foco e soltar botão.'],
 ['animation','Animações e modelos',/animac|t.pose|mixamo|\bglb\b|\bgltf\b|esqueleto/,'Conferir nomes de clipes, mixer.update(delta), escala, e transições por estado; preservar hierarquia do rig.','Testar idle, andar, correr, ataque, dano e morte com o mesmo delta.'],
 ['lighting','Iluminação e sombras',/sombra|shadow|ilumin|shader|luz|pcfsoftshadowmap/,'Conferir versão do renderer, materiais, luzes, shadow camera e color space. Verificar aviso específico antes de substituir constantes.','Comparar imagem e desempenho antes/depois, inclusive no perfil baixo.'],
 ['network','Multiplayer e sincronização',/\bp2p\b|multiplayer|sincroniz|webrtc|desync|reconect/,'Definir autoridade, estado inicial, sequência de mensagens, reconexão e validação de dados recebidos.','Testar dois clientes, atraso, perda de conexão e entrada tardia.'],
 ['npc','NPCs e inimigos',/\bnpc\b|inimig|boss|patrulh|pathfinding|pedestr/,'Separar estados de IA, limitar atualizações por distância, conferir navegação e transições de combate.','Testar patrulha, perseguição, obstáculos, morte e reset.'],
 ['camera','Câmera e movimento',/camera|moviment|wasd|personagem.*(?:gira|anda|vira)/,'Separar direção da câmera e do personagem, normalizar movimento diagonal e usar delta limitado.','Testar câmera girada, diagonais, mudança de FPS e colisões.']
].map(([id,title,pattern,solution,verify])=>({id,title,pattern,solution,verify}));
const fixes={"Math.Pi":"PI","Math.pi":"PI","Number.isNan":"isNaN","Array.isarray":"isArray","JSON.Stringify":"stringify","JSON.Parse":"parse","Math.SQRT":"sqrt","Math.Pow":"pow","Math.Abs":"abs","Math.Floor":"floor","Math.Ceil":"ceil","Math.Round":"round","Math.Random":"random","Object.Keys":"keys","Object.Values":"values","Object.Entries":"entries","Number.isFiniteNumber":"isFinite","Array.From":"from"};
function bounded(files){
 const out=Object.create(null);let size=0,count=0,skipped=0;
 for(const [p,s] of Object.entries(files||{})){
  if(typeof s!=='string'||!/\.(?:js|mjs|cjs|ts|html|css|json)$/i.test(p))continue;
  if(count>=40||s.length>1200000||size+s.length>1800000){skipped++;continue;}
  out[p]=s;count++;size+=s.length;
 }
 return {files:out,skipped};
}
function diagnose(input={},deps={}){
 const code=deps.code||root.GameForgeCodeProvenance||(typeof require==='function'?require('./code-provenance'):null);
 const studio=deps.studio||root.GameForgeStudioIntelligence||(typeof require==='function'?require('./studio-intelligence'):null);
 const router=deps.router||root.GameForgeStudioOrchestrator||(typeof require==='function'?require('./studio-orchestrator'):null);
 const query=String(input.query||'').slice(0,4000),log=String(input.log||'').slice(0,12000);
 const {files,skipped}=bounded(input.files);
 if(!Object.keys(files).length)throw Error('Crie um jogo ou forneça um trecho de código.');
 const map=code.index(files),graph=studio.dependencyGraph(files);
 const blocked=new Set(router.protectedFiles(query,files));
 const text=norm(query+'\n'+log),terms=new Set(words(text).filter(x=>!stop.has(x)));
 const locations=[];
 // Stack trace references are reported only if the file and line match supplied sources.
 for(const match of log.matchAll(/(?:^|[\s(])(?:https?:\/\/[^\s()]+\/)?([A-Za-z0-9_./-]+\.(?:js|mjs|cjs|ts)):(\d+)(?::(\d+))?/gm)){
  const suffix=match[1].replace(/^\.\//,'');const matches=Object.keys(files).filter(p=>p===suffix||p.endsWith('/'+suffix)||suffix.endsWith('/'+p));
  if(matches.length!==1)continue;
  const file=matches[0],line=Number(match[2]);if(line<1||line>files[file].split('\n').length)continue;
  if(!locations.some(x=>x.file===file&&x.line===line))locations.push({file,line,evidence:'LOG_FORNECIDO'});
  if(locations.length>=15)break;
 }
 const symbols=map.definitions.map(d=>{const n=norm(d.name),parts=words(d.name.replace(/([a-z])([A-Z])/g,'$1 $2'));let score=0;
  for(const t of terms)score+=n===t?8:parts.includes(t)?3:0;
  if(locations.some(l=>l.file===d.file&&d.line<=l.line&&l.line-d.line<=30))score+=4;
  return {...d,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.file.localeCompare(b.file)||a.line-b.line).slice(0,20);
 const library=root.GameForgeForgeKnowledge||(typeof require==='function'?require('./forgemind-knowledge'):null);
 const techniques=library?library.search(query+' '+log,{limit:5}):[];
 const suggestions=[];
 for(const [file,src] of Object.entries(files)){
  if(blocked.has(file)||!/\.(?:js|mjs|cjs|ts)$/i.test(file))continue;
  const scan=code.tokenize(src),t=scan.tokens;
  for(let i=0;i<t.length-2&&suggestions.length<30;i++){
   const key=t[i].value+'.'+t[i+2].value,fix=fixes[key];
   if(!Object.hasOwn(fixes,key)||t[i+1].value!=='.'||t[i-1]?.value==='.'||t[i-1]?.value==='?')continue;
   const at=t[i+2].offset,before=t[i+2].value;
   if(src.slice(at,at+before.length)!==before)continue;
   suggestions.push({file,line:t[i+2].line,offset:at,before,after:fix,expression:key,proposedExpression:t[i].value+'.'+fix,evidence:'LEXICAL_CANDIDATE',note:'Confirme que o objeto global não foi redefinido. Revisar e testar; não aplicado.'});
  }
 }
 return {version:1,checkpoint:'FORGE-AI-04',mode:'STATIC_ADVISORY',filesScanned:Object.keys(files).length,skipped,locations,symbols,dependencies:graph.edges.slice(0,30),unresolved:graph.unresolved.slice(0,20),protectedFiles:[...blocked],recipes:recipes.filter(r=>r.pattern.test(text)).map(({pattern,...r})=>r),suggestions,techniques,warnings:map.warnings,execution:'NOT_RUN',approvalRequired:true};
}
function mount(panel,getInput){
 if(!panel)return;const $=id=>panel.querySelector('#'+id);
 let report=null;
 const add=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;$('forge04-result').append(e);};
 $('forge04-run').addEventListener('click',()=>{
  report=null;$('forge04-export').disabled=true;$('forge04-result').replaceChildren();
  try{
   const i=getInput(),snippet=$('forge04-code').value;
   const files=snippet.trim()?{'trecho.js':snippet}:i.files;
   report=diagnose({query:$('forge04-query').value||i.instruction,log:$('forge04-log').value,files});
   $('forge04-status').textContent=report.filesScanned+' arquivo(s) analisado(s); '+report.skipped+' fora do orçamento. Nenhuma execução ou alteração.';
   add('strong','Localizações no log e símbolos relacionados');
   for(const l of report.locations)add('p',l.file+':'+l.line+' · log informado');
   for(const s of report.symbols)add('p',s.file+':'+s.line+' · '+s.name+' ['+s.evidence+']');
   add('strong','Procedimentos de diagnóstico');
   if(!report.recipes.length)add('p','Nenhum procedimento específico encontrado. Informe o erro ou comportamento observado.');
   for(const r of report.recipes){add('p',r.title+' — '+r.solution);add('p','Teste: '+r.verify);}
   add('strong','Técnicas relacionadas da biblioteca');
   for(const t of report.techniques){add('p',t.title+' — '+t.solution);add('p','Exemplo: '+t.example);add('p','Teste: '+t.verify+' | Limite: '+t.limits);}
   if(!report.techniques.length)add('p','Nenhuma técnica correspondente.');
   add('strong','Possíveis correções textuais (não aplicadas)');
   if(!report.suggestions.length)add('p','Nenhum erro de escrita conhecido encontrado; isso não garante que o código esteja correto.');
   for(const s of report.suggestions)add('p',s.file+':'+s.line+' · '+s.expression+' → '+s.proposedExpression+' · '+s.note);
   add('strong','Dependências e limitações');
   for(const e of report.dependencies.slice(0,12))add('p',JSON.stringify(e));
   for(const w of report.unresolved.slice(0,8))add('p','Referência não resolvida: '+JSON.stringify(w));
   for(const w of report.warnings)add('p',w);
   if(report.protectedFiles.length)add('p','Protegidos: '+report.protectedFiles.join(', '));
   $('forge04-export').disabled=false;
  }catch(e){$('forge04-status').textContent=e.message;}
 });
 $('forge04-export').addEventListener('click',()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='FORGEMIND_DIAGNOSTICO.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
root.GameForgeForgeStatic={diagnose,mount,recipeCount:recipes.length};
if(typeof module!=='undefined')module.exports=root.GameForgeForgeStatic;
})(typeof globalThis!=='undefined'?globalThis:this);
