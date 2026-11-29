/* GF-EMU-03 — análise estática heurística, sem executar código fornecido. */
(function(root){
'use strict';
const sources=[
  {
    "repository": "jogoiarexx-blip/Twisted-Metal-ps3-recomp",
    "path": "tools/seed_gaps.py",
    "blob": "6f2316df5f3d003189e2b8925511201e0d0b339d",
    "url": "https://github.com/jogoiarexx-blip/Twisted-Metal-ps3-recomp/blob/main/tools/seed_gaps.py",
    "lesson": "Cobertura de intervalos executáveis e candidatos de entrada a partir de logs; cobertura não prova função válida.",
    "evidence": "source-inspected-not-executed"
  },
  {
    "repository": "jogoiarexx-blip/Recomp-vcs",
    "path": "tools/find_missing_functions.py",
    "blob": "d53c747464bc979022c542b7047d2f67f7b8653c",
    "url": "https://github.com/jogoiarexx-blip/Recomp-vcs/blob/main/tools/find_missing_functions.py",
    "lesson": "Ponteiros alinhados na região executável e alvos indiretos como candidatos; confirmar CFG e ABI antes de promover.",
    "evidence": "source-inspected-not-executed"
  },
  {
    "repository": "jogoiarexx-blip/Infamous-Festival-blood-recomp",
    "path": "tools/diagnose_spurs_dma_loop.py",
    "blob": "6733f8f8fa97801a7e52efd11942afb32ef4abc6",
    "url": "https://github.com/jogoiarexx-blip/Infamous-Festival-blood-recomp/blob/main/tools/diagnose_spurs_dma_loop.py",
    "lesson": "Cruzar filas, proprietários e espera a partir de logs; validar identidade do módulo antes de análise; não forçar sinais.",
    "evidence": "source-inspected-not-executed"
  },
  {
    "repository": "jogoiarexx-blip/Forja65-Portar-jogo-snes",
    "path": "tools/compare-frame-traces.py",
    "blob": "40f12e6a5064259460964f3164fa436cd003be31",
    "url": "https://github.com/jogoiarexx-blip/Forja65-Portar-jogo-snes/blob/main/tools/compare-frame-traces.py",
    "lesson": "Comparar checkpoints, detectar lacunas e primeira diferença; exigir horizonte explícito para evitar falso sucesso.",
    "evidence": "source-inspected-not-executed"
  },
  {
    "repository": "jogoiarexx-blip/Forja65-Portar-jogo-snes",
    "path": "tools/bench_ppu_data_rev159.cpp",
    "blob": "dd9e73ca213877ba61fa4fedf049f001075ce158",
    "url": "https://github.com/jogoiarexx-blip/Forja65-Portar-jogo-snes/blob/main/tools/bench_ppu_data_rev159.cpp",
    "lesson": "Benchmark isolado repetido com saída observável; não equivale a FPS de gameplay.",
    "evidence": "source-inspected-not-executed"
  }
];
const MAX=200000;
const safeName=/^[A-Za-z0-9_.\/-]{1,180}$/;
const normalize=s=>String(s).replace(/\\/g,'/');
const lang=p=>/\.(?:cpp|cc|cxx|c|h|hpp)$/i.test(p)?'cpp':/\.py$/i.test(p)?'python':/\.(?:s|asm)$/i.test(p)?'asm':null;
const control=new Set(['if','for','while','switch','catch','return','sizeof','alignof','decltype','static_assert','assert','defined','with','print','raise','range','len','int','str','set','list','dict','tuple','super','isinstance']);
const checks=[
 ['pending',/\b(?:TODO|FIXME|UNIMPLEMENTED|NOT_IMPLEMENTED|NotImplementedError|unsupported opcode|unresolved indirect call)\b/i,'P1','Confirmar contrato, caminho chamado e entradas; criar teste que falha antes de implementar.'],
 ['stub',/\b(?:return\s+(?:0|false|true|nullptr|None|False|True)\s*;?\s*(?:\/\/|#)\s*(?:stub|todo|fixme|fake)|(?:stub|placeholder)\s*[:\-])/i,'P1','Verificar retorno, efeitos colaterais e erro real; não substituir por sucesso fictício.'],
 ['wait',/\b(?:while\s*\(\s*(?:true|1)\s*\)|while\s+True\s*:|spin_wait|busy_wait)\b/i,'P2','Medir progresso, atomicidade e produtor/consumidor; não introduzir sleep arbitrário.'],
 ['unsafe-shift',/\b(?:1\s*<<\s*(?:31|32)|1\s*<<\s*63)\b/,'P2','Confirmar largura e sinal, comparar vetores de fronteira antes de alterar.']
];
function scrub(line,state,language){
 let out='',i=0;
 while(i<line.length){
  const c=line[i],n=line[i+1];
  if(state.block){if(c==='*'&&n==='/'){state.block=false;out+='  ';i+=2;}else{out+=' ';i++;}continue;}
  if(state.triple){if(line.startsWith(state.triple,i)){out+='   ';i+=3;state.triple=null;}else{out+=' ';i++;}continue;}
  if(state.quote){if(c==='\\'){out+='  ';i+=2;continue;}if(c===state.quote)state.quote=null;out+=' ';i++;continue;}
  if((language==='cpp'&&c==='/'&&n==='/')||(language==='python'&&c==='#')||(language==='asm'&&(c===';'||(c==='/'&&n==='/'))))break;
  if(language==='cpp'&&c==='/'&&n==='*'){state.block=true;out+='  ';i+=2;continue;}
  if(language==='python'&&(line.startsWith("'''",i)||line.startsWith('"""',i))){state.triple=line.slice(i,i+3);out+='   ';i+=3;continue;}
  if(c==='"'||c==="'"){state.quote=c;out+=' ';i++;continue;}
  out+=c;i++;
 }
 state.quote=null;return out;
}
function inspect(files){
 if(!Array.isArray(files)||!files.length||files.length>30)throw Error('Forneça de 1 a 30 arquivos');
 const names=new Set(),defs=[],calls=[],findings=[],dependencies=[];
 let size=0;
 for(const f of files){
  const path=normalize(f.path??''),language=lang(path),body=String(f.code??'');
  if(!safeName.test(path)||path.split('/').some(x=>!x||x==='..'||x==='.')||names.has(path)||!language)throw Error('Arquivo inválido ou duplicado: '+path);
  names.add(path);size+=body.length;if(size>MAX)throw Error('Limite total: 200 mil caracteres');
  const state={},lines=body.split(/\r?\n/);let owner=null,depth=0,indent=0;
  for(let i=0;i<lines.length;i++){
   const raw=lines[i],line=scrub(raw,state,language),num=i+1;
   for(const [id,re,priority,action] of checks){
    const text=id==='pending'||id==='stub'?raw:line;
    if(re.test(text)&&findings.length<300)findings.push({id,path,line:num,priority,excerpt:raw.trim().slice(0,180),action,status:'indício textual, revisar manualmente'});
   }
   let d=null;
   if(language==='python'){
    const whitespace=line.match(/^\s*/)[0].replace(/\t/g,'    ').length;
    if(line.trim()&&owner&&whitespace<=indent)owner=null;
    d=/^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.exec(line);
    if(d)indent=whitespace;
    const imp=/^\s*(?:from\s+([\w.]+)\s+import|import\s+([\w.]+))/.exec(line);if(imp)dependencies.push({from:path,to:imp[1]||imp[2],kind:'python-import',status:'textual'});
   }else if(language==='cpp'){
    const imp=/^\s*#\s*include\s*[<"]([^>"]+)[>"]/.exec(raw);if(imp&&!state.block)dependencies.push({from:path,to:imp[1],kind:'include',status:'textual'});
    d=/^\s*(?:(?:[\w:*&<>,]+\s+)+)([A-Za-z_]\w*)\s*\([^;{}]*\)\s*(?:const\s*)?(?:noexcept\s*)?\{/.exec(line);
    if(d&&control.has(d[1]))d=null;
   }else{
    d=/^\s*([A-Za-z_.$][\w.$]*)\s*:\s*$/.exec(line);
   }
   if(d){owner=d[1];defs.push({path,line:num,name:owner,kind:language==='asm'?'label':'function-candidate'});}
   if(owner){
    if(language==='asm'){
     const c=/^\s*(?:jal|bl|bsr|jsr|jsl|call)\s+([A-Za-z_.$][\w.$]*)\b/i.exec(line);
     if(c)calls.push({path,line:num,from:owner,to:c[1],kind:'direct-call-text'});
    }else{
     const re=/\b([A-Za-z_]\w*)\s*\(/g;let m;
     while((m=re.exec(line)))if(!control.has(m[1])&&!(d&&m[1]===d[1])&&calls.length<3000)calls.push({path,line:num,from:owner,to:m[1],kind:'call-candidate'});
    }
   }
   if(language==='cpp'){depth+=(line.match(/\{/g)||[]).length-(line.match(/\}/g)||[]).length;if(depth<=0){depth=0;owner=null;}}
  }
 }
 const byName=new Map();for(const d of defs){if(!byName.has(d.name))byName.set(d.name,[]);byName.get(d.name).push(d);}
 const edges=calls.map(c=>({...c,targets:(byName.get(c.to)||[]).map(d=>({path:d.path,line:d.line})),status:!byName.has(c.to)?'unresolved-in-input':byName.get(c.to).length===1?'unique-text-match':'ambiguous-text-match'}));
 const unresolved=[...new Set(edges.filter(e=>e.status==='unresolved-in-input').map(e=>e.to))].sort();
 return {files:[...names],definitions:defs,edges,dependencies,findings,unresolved,warning:'Heurística textual, não AST/linker/CFG. Chamada sem alvo no conjunto pode ser biblioteca, macro ou código não fornecido. Não prova função ausente. Limites: 30 arquivos, 200 mil caracteres, 300 achados, 3000 chamadas.'};
}
function gaps(lo,hi,intervals,targets=[],alignment=4){
 if(![lo,hi,alignment].every(Number.isSafeInteger)||lo<0||hi<=lo||hi>0x100000000||alignment<1||alignment>16||!Array.isArray(intervals)||!Array.isArray(targets)||intervals.length>10000||targets.length>10000)throw Error('Intervalo inválido');
 const spans=intervals.map(x=>{if(!Array.isArray(x)||x.length!==2||!x.every(Number.isSafeInteger)||x[0]<lo||x[1]>hi||x[0]>=x[1])throw Error('Faixa fora da região');return x;}).sort((a,b)=>a[0]-b[0]);
 let cursor=lo;const holes=[];
 for(const [a,b] of spans){if(a>cursor)holes.push([cursor,a]);cursor=Math.max(cursor,b);}
 if(cursor<hi)holes.push([cursor,hi]);
 const candidates=[...new Set(targets.filter(t=>Number.isSafeInteger(t)&&t%alignment===0&&holes.some(([a,b])=>t>=a&&t<b)))].sort((a,b)=>a-b);
 return {holes,uncoveredBytes:holes.reduce((n,[a,b])=>n+b-a,0),candidates,warning:'Faixas fornecidas pelo usuário; alvo em lacuna é candidato, não função confirmada. Validar seção executável, modo, ABI, CFG e execução.'};
}
function checkpoints(a,b,through){
 if(!Number.isSafeInteger(through)||through<0)throw Error('Informe o checkpoint final explícito');
 function map(rows){if(!Array.isArray(rows)||!rows.length||rows.length>10000)throw Error('Captura vazia ou extensa');let prev=-1;const m=new Map();for(const row of rows){if(!row||!Number.isSafeInteger(row.frame)||row.frame<=prev||typeof row.state!=='string'||row.state.length>1000)throw Error('Checkpoint inválido ou fora de ordem');prev=row.frame;if(row.frame<=through)m.set(row.frame,row.state);}if(!m.has(through))throw Error('Captura não contém checkpoint final');return m;}
 const x=map(a),y=map(b),keys=[...new Set([...x.keys(),...y.keys()])].sort((a,b)=>a-b),differences=[];
 for(const frame of keys)if(!x.has(frame)||!y.has(frame)||x.get(frame)!==y.get(frame))differences.push({frame,expected:x.get(frame)??null,actual:y.get(frame)??null,kind:!x.has(frame)?'extra':!y.has(frame)?'missing':'different'});
 return {match:!differences.length,through,compared:keys.length,first:differences[0]??null,count:differences.length,warning:'Compara apenas checkpoints informados; não garante equivalência de todo o programa.'};
}
function proposals(report){
 if(!report||!Array.isArray(report.findings))throw Error('Relatório inválido');
 return report.findings.slice(0,20).map(f=>({path:f.path,line:f.line,priority:f.priority,problem:f.id,evidence:f.excerpt,change:f.action,test:'Reproduzir falha com estado inicial e resultado esperado de referência; aplicar alteração isolada; confirmar equivalência, regressão e desempenho antes de publicar.',patchStatus:'pendente: não há contrato suficiente para diff seguro'}));
}
const api={sources,inspect,gaps,checkpoints,proposals};root.GameForgeCodeLab=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
