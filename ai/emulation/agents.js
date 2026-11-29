/* GF-EMU-05: deterministic, bounded multi-specialist coordinator. No execution of supplied code. */
(function(root){
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const agents=[
 {id:'cpu',name:'CPU e Assembly',signals:/\b(?:cpu|ppu|spu|mips|arm|thumb|opcode|instrucao|assembly|registrador|flags|irq|65c816|6502|dma|mailbox|spurs|deadlock)\b/,work:'Identificar ISA, modo, PC, registradores, flags, endian e efeitos de memória; verificar sincronização e contrato de instrução.',gate:'Vetores de estado e comparação com emulador de referência; sem stubs de sucesso.'},
 {id:'gpu',name:'GPU e shaders',signals:/\b(?:gpu|rsx|shader|shaders|textura|texturas|swizzle|mrt|clut|vif|gif|gs|verde|amarelo|render target|d3d12|vulkan)\b/,work:'Localizar primeira passagem divergente; validar formatos, bindings, stride, canais, estados e caches.',gate:'Comparar capturas intermediárias e imagem final da mesma cena; preservar materiais, profundidade e transparência.'},
 {id:'recomp',name:'Recompilação e decompilação',signals:/\b(?:recomp|recompilacao|recompilar|decomp|decompilacao|ghidra|cfg|elf|hle|nid|boot|menu|funcao|funcoes|indirect call|spurs|port)\b/,work:'Mapear edição/hash, ABI, funções, CFG, alvos indiretos e HLE; isolar primeiro bloqueio em vez de forçar progresso.',gate:'Boot natural, controle real, checkpoints e retorno; confirmar alvos candidatos antes de traduzir.'},
 {id:'performance',name:'Desempenho',signals:/\b(?:fps|gpu|cpu|desempenho|performance|benchmark|gtx|stutter|flip|frametime|lento|gargalo|otimizar|otimizacao)\b/,work:'Separar CPU, GPU e espera; investigar hotpaths, cache e fallback por ISA, evitando regressões em hardware fraco.',gate:'Três pares sem sonda, mesma cena e input, FPS apresentado ou frame-time, p95 e imagem válida.'},
 {id:'repair',name:'Correção de código',signals:/\b(?:corrigir|correcao|patch|bug|stub|todo|fixme|crash|codigo|erro|falha|travado|travou)\b/,work:'Transformar achados em hipótese, teste mínimo, alteração reversível e diff revisável; sem editar automaticamente.',gate:'Revisão humana, git apply --check, build real e teste que reproduz o defeito.'},
 {id:'audit',name:'Testes e auditoria',signals:/./,work:'Reunir evidências, verificar lacunas e separar observação, hipótese e validação.',gate:'Não declarar correção, gameplay ou ganho de FPS sem evidência independente; aprovação humana obrigatória.'}
];
const deps={cpu:[],gpu:[],recomp:[],performance:[],repair:['cpu','gpu','recomp','performance'],audit:['cpu','gpu','recomp','performance','repair']};
function bounded(s,max,label,required=false){if(typeof s!=='string'||s.length>max||(required&&!s.trim()))throw Error('Campo inválido: '+label);return s.trim();}
function coordinate(input,api){
 if(!input||!api?.lab||!api?.code||!api?.memory||!api?.knowledge)throw Error('Módulos de IA ausentes');
 const goal=bounded(input.goal,4000,'objetivo',true),project=bounded(input.project??'',100,'projeto'),architecture=bounded(input.architecture??'',40,'arquitetura'),log=bounded(input.log??'',200000,'log');
 const files=input.files??[],memory=input.memory??[];if(!Array.isArray(memory)||memory.length>150)throw Error('Memória inválida');
 const logFindings=api.lab.diagnose(log),analysis=files.length?api.code.inspect(files):null;
 const query=goal+' '+project+' '+architecture+' '+log.slice(0,10000),text=norm(query),selected=new Set(agents.filter(a=>a.id!=='audit'&&a.signals.test(text)).map(a=>a.id));
 const mapping={opcode:'cpu',sync:'cpu',graphics:'gpu',memory:'cpu',boot:'recomp',perf:'performance'};
 for(const f of logFindings)if(mapping[f.id])selected.add(mapping[f.id]);
 if(analysis){selected.add('repair');if(analysis.findings.some(f=>f.id==='pending'))selected.add('recomp');}
 if(input.benchmark)selected.add('performance');
 if(input.trace)selected.add('audit');
 if(!selected.size||[...selected].every(x=>x==='audit'))selected.add('recomp');
 const ruleAgents=[...selected];let neural=null;
 if(api.neural&&api.weights){neural=api.neural.classify(api.weights,query);if(neural.accepted&&agents.some(a=>a.id===neural.agent&&a.id!=='audit'))selected.add(neural.agent);}
 selected.add('audit');
 const references=api.knowledge.rank('emulação '+query.slice(0,14000),12).filter(r=>r.id.startsWith('emu-')).slice(0,6).map(r=>({id:r.id,title:r.title,url:r.url,lesson:r.guidance,verification:r.verify,evidence:r.evidenceType||'reference'}));
 const recalled=api.memory.search(memory,goal+' '+project,architecture);
 const tasks=agents.filter(a=>selected.has(a.id)).map(a=>({id:a.id,name:a.name,dependsOn:deps[a.id].filter(x=>selected.has(x)),action:a.work,acceptance:a.gate,status:'proposto',evidence:[]}));
 function put(id,item){const t=tasks.find(x=>x.id===id);if(t)t.evidence.push(item);}
 for(const f of logFindings)put(mapping[f.id],{type:'log-signal',id:f.id,count:f.count,lines:f.matches.map(m=>m.line),interpretation:f.next});
 if(analysis){put('repair',{type:'static-heuristic',files:analysis.files.length,findings:analysis.findings.length,proposals:api.code.proposals(analysis)});put('recomp',{type:'unresolved-in-input',symbols:analysis.unresolved.slice(0,40),warning:'Pode ser biblioteca ou arquivo ausente, não função comprovadamente faltante.'});}
 let benchmark=null,trace=null;
 if(input.benchmark){const b=input.benchmark;benchmark=api.memory.benchmark(b.pairs,b.hardware,b.metric);put('performance',{type:'user-reported-benchmark',result:benchmark});}
 if(input.trace){const t=input.trace;trace=api.code.checkpoints(t.reference,t.candidate,t.through);put('audit',{type:'checkpoint-comparison',result:trace});}
 const blockers=['Build e execução real ainda não verificados.','Aprovação humana e teste de regressão obrigatórios antes de aplicar ou publicar.'];
 if(!log)blockers.push('Falta log de execução.');
 if(!analysis)blockers.push('Falta código-fonte para análise.');
 if(selected.has('performance')&&!benchmark)blockers.push('Faltam medições pareadas.');
 if(!trace)blockers.push('Falta comparação de checkpoints com referência.');
 if(trace&&!trace.match)blockers.push('Checkpoints divergentes: bloquear promoção da correção.');
 if(benchmark&&benchmark.medianPairedImprovementPercent<=0)blockers.push('Benchmark informado não mostra melhoria mediana.');
 const reused=recalled.map(x=>({id:x.record.id,project:x.record.project,architecture:x.record.architecture,symptom:x.record.symptom,solution:x.record.solution,status:x.record.status,scope:x.scope,confidence:x.confidence,test:x.record.test,evidence:x.record.evidence}));
 return {version:6,neural,ruleAgents,project,architecture,goal,tasks,references,memory:reused,summary:{agents:tasks.length,logSignals:logFindings.length,staticFindings:analysis?.findings.length??0,matchedCases:reused.length},audit:{status:'review-required',blockers,mayApply:false,mayPublish:false},warning:'Agentes são módulos de regras locais com classificação neural auxiliar; não são LLMs independentes, não executam código/compiladores e não aplicam patches.'};
}
function markdown(r){
 const out=['# GF-EMU-06 — Plano híbrido','','Projeto: '+(r.project||'não informado'),'Arquitetura: '+(r.architecture||'não informada'),'Objetivo: '+r.goal,'',r.warning,''];
 if(r.neural)out.push('Classificação neural: '+r.neural.label+' / '+(r.neural.score*100).toFixed(1)+'% (não calibrada); '+(r.neural.accepted?'sugestão aceita':'abstenção'),'Agentes por regras: '+r.ruleAgents.join(', '),'');
 for(const t of r.tasks){out.push('## '+t.name+' ('+t.status+')','Dependências: '+(t.dependsOn.join(', ')||'nenhuma'),t.action,'Critério: '+t.acceptance,'Evidências: '+JSON.stringify(t.evidence,null,2),'');}
 out.push('## Referências',...r.references.map(x=>'- '+x.title+' — '+x.url+'\n  '+x.lesson),'','## Memória local',...r.memory.map(x=>'- '+x.project+' / '+x.status+' — '+x.scope+' — '+x.confidence+'\n  '+x.symptom+'\n  '+x.solution+'\n  Teste: '+x.test+'\n  Evidência relatada: '+x.evidence),'','## Auditoria: revisão obrigatória',...r.audit.blockers.map(x=>'- '+x),'','Não aplicar ou publicar automaticamente.');
 return out.join('\n');
}
const api={agents:agents.map(({id,name})=>({id,name})),coordinate,markdown};root.GameForgeEmulationAgents=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
