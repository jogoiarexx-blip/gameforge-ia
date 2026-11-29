/* FM2-05 — bounded structural lexical inspection; no execution, no AST claims. */
(function(root){
'use strict';
const dep=(name,path)=>root[name]||(typeof require==='function'?require(path):null);
const identifier=s=>/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(s||'');
function inspect(input={},deps={}){
 const tokenizer=deps.tokenizer||dep('GameForgeCodeProvenance','../../js/code-provenance');
 const studio=deps.studio||dep('GameForgeStudioIntelligence','../../js/studio-intelligence');
 const files=Object.create(null),skipped=[],functions=[],variables=[],findings=[],warnings=[];
 let chars=0,totalTokens=0,omitted=0;
 const maxFindings=160,maxFunctions=400,maxVariables=600;
 const add=(kind,file,line,message,evidence='HEURISTIC')=>{
  if(findings.length>=maxFindings){omitted++;return;}
  findings.push({kind,file,line,message,evidence,action:'REVIEW_AND_TEST'});
 };
 for(const [p,s] of Object.entries(input.files||{})){
  if(!/\.(?:js|mjs|cjs|html|css)$/i.test(p)||typeof s!=='string')continue;
  if(Object.keys(files).length>=40||s.length>1200000||chars+s.length>1800000){skipped.push(p);continue;}
  files[p]=s;chars+=s.length;
 }
 const graph=studio.dependencyGraph(files);
 for(const e of graph.unresolved)add('unresolved-path',e.from,null,'Referência textual sem alvo no conjunto fornecido: '+e.to,'TEXTUAL_REFERENCE');
 // Cycles are possible relationships, not necessarily errors (ESM allows some cycles).
 const adj=new Map(graph.nodes.map(n=>[n,[]]));
 for(const e of graph.edges)adj.get(e.from)?.push(e.to);
 const visited=new Set(),active=new Set(),stack=[],cycles=new Set();
 function visit(n){visited.add(n);active.add(n);stack.push(n);for(const next of adj.get(n)||[]){if(active.has(next)){const c=stack.slice(stack.indexOf(next)).concat(next),key=[...new Set(c)].sort().join('|');if(!cycles.has(key)){cycles.add(key);add('dependency-cycle',n,null,'Ciclo textual: '+c.join(' → '),'TEXTUAL_REFERENCE');}}else if(!visited.has(next))visit(next);}stack.pop();active.delete(n);}
 for(const n of graph.nodes)if(!visited.has(n))visit(n);
 const bodies=new Map(),exports=new Set(),globalUses=[];
 for(const [file,src] of Object.entries(files)){
  if(!/\.(?:js|mjs|cjs)$/i.test(file))continue;
  const budget=Math.min(45000,120000-totalTokens);
  if(budget<100){skipped.push(file+' (tokens)');continue;}
  const scan=tokenizer.tokenize(src,budget),t=scan.tokens;totalTokens+=t.length;
  if(scan.truncated){warnings.push(file+': tokenização truncada; ausência de símbolo não é conclusiva.');}
  const pairs=new Map(),open=[],close={')':'(',']':'[','}':'{'};
  let structural=true;
  for(let i=0;i<t.length;i++){
   const v=t[i].value;
   if(['(','[','{'].includes(v))open.push(i);
   else if(Object.hasOwn(close,v)){const j=open.pop();if(j===undefined||t[j].value!==close[v]){structural=false;break;}pairs.set(j,i);}
  }
  if(open.length||scan.truncated)structural=false;
  if(!structural)warnings.push(file+': estrutura lexical incompleta ou ambígua; análise de corpos omitida (não é erro sintático confirmado).');
  const value=i=>t[i]?.value,resources=new Map(),calls=new Map(),names=new Set();
  const track=(m,k,i)=>{if(!m.has(k))m.set(k,[]);const x=m.get(k);if(x.length<30)x.push(t[i].line);};
  for(let i=0;i<t.length;i++){
   const v=value(i);
   if(['const','let','var'].includes(v)&&identifier(value(i+1))&&['=',';',','].includes(value(i+2))){
    names.add(value(i+1));if(variables.length<maxVariables)variables.push({file,line:t[i+1].line,name:value(i+1),kind:v,evidence:'LEXICAL_BINDING'});
   }
   if(['root','globalThis','window'].includes(v)&&value(i+1)==='.'&&/^GameForge\w+$/.test(value(i+2)||'')&&value(i+3)==='=')exports.add(value(i+2));
   if(/^GameForge\w+$/.test(v)&&value(i+1)==='.'&&identifier(value(i+2))&&value(i+3)==='('&&value(i-1)!=='.')globalUses.push({file,line:t[i].line,name:v});
   if(value(i+1)==='('&&['addEventListener','removeEventListener','setInterval','clearInterval','requestAnimationFrame','cancelAnimationFrame','dispose','AbortController'].includes(v))track(resources,v,i);
   if(value(i+1)==='('&&identifier(v)&&value(i-1)!=='.')track(calls,v,i);
   if(!structural||v!=='function'||!identifier(value(i+1))||value(i+2)!=='(')continue;
   const paramEnd=pairs.get(i+2),bodyStart=paramEnd===undefined?-1:paramEnd+1,bodyEnd=pairs.get(bodyStart);
   if(value(bodyStart)!=='{'||bodyEnd===undefined)continue;
   const name=value(i+1),line=t[i].line,endLine=t[bodyEnd].line;
   names.add(name);
   const entry={file,name,line,endLine,lines:endLine-line+1,tokenCount:bodyEnd-bodyStart-1,evidence:'LEXICAL_FUNCTION_BODY'};
   if(functions.length<maxFunctions)functions.push(entry);
   if(entry.lines>160||entry.tokenCount>1800)add('large-function',file,line,name+' possui corpo extenso ('+entry.lines+' linhas, '+entry.tokenCount+' tokens). Avaliar responsabilidades.');
   // Exact body equality including literals and comments. No normalization that erases constants.
   if(entry.tokenCount>=24&&bodies.size<400){
    const body=src.slice(t[bodyStart].offset,t[bodyEnd].offset+1);
    if(body.length<=16000){const prior=bodies.get(body);if(prior)add('duplicate-body',file,line,name+' tem corpo textual idêntico a '+prior.file+':'+prior.line+' ('+prior.name+'). Contextos podem ser distintos.','EXACT_TEXT');else bodies.set(body,entry);}
   }
   if(/^(?:update|tick|animate|render|frame|step|loop)/i.test(name)){
    let allocation=0,loops=0;
    for(let j=bodyStart+1;j<bodyEnd;j++){
     if(value(j)==='new'&&identifier(value(j+1)))allocation++;
     if(['for','while'].includes(value(j))&&value(j+1)==='(')loops++;
    }
    if(allocation>=2)add('hot-path-allocation',file,line,name+' contém '+allocation+' expressões new; medir alocações e GC no loop.');
    if(loops>=3)add('hot-path-loops',file,line,name+' contém '+loops+' estruturas de repetição; medir custo, não presumir complexidade quadrática.');
   }
  }
  for(const n of names)if(/^GameForge\w+$/.test(n))exports.add(n);
  for(const [start,end,kind] of [['addEventListener','removeEventListener','listener-lifecycle'],['setInterval','clearInterval','interval-lifecycle'],['requestAnimationFrame','cancelAnimationFrame','frame-lifecycle']]){
   if(resources.has(start)&&!resources.has(end)&&!(start==='addEventListener'&&resources.has('AbortController')))add(kind,file,resources.get(start)[0],start+' encontrado sem '+end+' no mesmo arquivo; verificar ciclo de vida e descarte em outros módulos.');
  }
  if(resources.has('dispose')){} // presence is not proof of correct resource ownership
 }
 const seen=new Set();
 for(const u of globalUses){const key=u.file+'|'+u.name;if(!exports.has(u.name)&&!seen.has(key)){seen.add(key);add('global-contract-unresolved',u.file,u.line,u.name+' não tem declaração/exportação simples detectada no conjunto analisado; pode vir de biblioteca, import ou código externo.');}}
 if(skipped.length)warnings.push('Arquivos omitidos por orçamento: '+skipped.length+'.');
 if(omitted)warnings.push(omitted+' alertas omitidos por limite.');
 return {checkpoint:'FM2-05',mode:'STRUCTURAL_LEXICAL',files:Object.keys(files),skipped,metrics:{characters:chars,tokens:totalTokens,functions:functions.length,variables:variables.length,dependencies:graph.edges.length,findings:findings.length},functions,variables,dependencies:graph.edges.slice(0,160),findings,warnings,execution:'NOT_RUN',writes:false,limitations:['Não é AST, não resolve escopos, imports dinâmicos, aliases, templates ou TypeScript.','Alertas de ciclo de vida e alocação são hipóteses; não confirmam vazamento ou gargalo.','Ausência de alertas não prova código correto.']};
}
function mount(panel,getInput){
 if(!panel)return;const $=id=>panel.querySelector('#'+id);let last=null;
 $('fm205-run').addEventListener('click',()=>{
  last=null;$('fm205-export').disabled=true;const el=$('fm205-result');el.replaceChildren();
  const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;el.append(n);};
  try{const snippet=$('fm205-snippet').value,i=getInput();last=inspect({files:snippet.trim()?{'trecho.js':snippet}:i.files});
   if(!last.files.length)throw Error('Crie um jogo ou cole um trecho JavaScript.');
   $('fm205-status').textContent=last.files.length+' arquivo(s) · '+last.metrics.functions+' funções · '+last.metrics.variables+' declarações simples · '+last.findings.length+' alertas.';
   for(const f of last.findings)add('p',f.file+(f.line?':'+f.line:'')+' · '+f.kind+' · '+f.message);
   if(!last.findings.length)add('p','Nenhum alerta estrutural localizado; não equivale a teste aprovado.');
   add('strong','Funções encontradas');for(const f of last.functions.slice(0,30))add('p',f.file+':'+f.line+' · '+f.name+' ('+f.lines+' linhas)');
   for(const w of [...last.warnings,...last.limitations])add('p',w);
   $('fm205-export').disabled=false;
  }catch(e){last=null;$('fm205-status').textContent=e.message;}
 });
 $('fm205-export').addEventListener('click',()=>{if(!last)return;const url=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='FORGEMIND_ANALISE_ESTRUTURAL.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
const api={inspect,mount};root.GameForgeForgeCodeAnalysis=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
