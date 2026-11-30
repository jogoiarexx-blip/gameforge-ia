'use strict';
(function(root){
const sources=[
  {
    "repo": "Twisted-Metal-ps3-recomp",
    "path": "README.md",
    "blob": "ef8719bde2556b2194682657f64fa9355dce66da",
    "lesson": "Separar avanço natural do boot, jobs SPURS e renderização; existência de draws não comprova jogabilidade.",
    "url": "https://github.com/jogoiarexx-blip/Twisted-Metal-ps3-recomp/blob/main/README.md",
    "evidence": "source-inspected-not-executed"
  },
  {
    "repo": "Infamous-Festival-blood-recomp",
    "path": "CODEX_DESEMPENHO_RECOMP.md",
    "blob": "4e671a792a1a15b75f0a5d240d02d326719dc883",
    "lesson": "Distinguir flip guest de apresentação; instrumentação e pausas alteram medidas; identificar produtor de estado antes de alterar sincronização.",
    "url": "https://github.com/jogoiarexx-blip/Infamous-Festival-blood-recomp/blob/main/CODEX_DESEMPENHO_RECOMP.md",
    "evidence": "source-inspected-not-executed"
  },
  {
    "repo": "Recomp-vcs",
    "path": "docs/PROGRESS.md",
    "blob": "66a399ed9c25057313fb99d7bc9b60ee7c3f2ee6",
    "lesson": "Conferir limites DMA, alinhamento VIF/GIF, CLUT e cache de páginas; não sacrificar correção para subir VBlank.",
    "url": "https://github.com/jogoiarexx-blip/Recomp-vcs/blob/main/docs/PROGRESS.md",
    "evidence": "source-inspected-not-executed"
  },
  {
    "repo": "Forja65-Portar-jogo-snes",
    "path": "tools/compare-frame-traces.py",
    "blob": "40f12e6a5064259460964f3164fa436cd003be31",
    "lesson": "Comparar timeline, campos e horizonte explícito; execução interrompida não é equivalência.",
    "url": "https://github.com/jogoiarexx-blip/Forja65-Portar-jogo-snes/blob/main/tools/compare-frame-traces.py",
    "evidence": "source-inspected-not-executed"
  }
];
const profiles={
  "ps3": {
    "fields": [
      "pc",
      "registerHash",
      "memoryHash",
      "spuQueue",
      "mailbox",
      "rsxPass",
      "renderHash"
    ],
    "checks": [
      "PPU/SPU: identificar escritor e consumidor, contador, mailbox e estado do job.",
      "RSX: capturar a primeira passagem divergente, conferir binding, formato, endian, stride e swizzle."
    ]
  },
  "ps2": {
    "fields": [
      "pc",
      "registerHash",
      "memoryHash",
      "dmaTag",
      "vif",
      "gif",
      "clutHash",
      "renderHash"
    ],
    "checks": [
      "EE/IOP/VU: conferir estado e ABI.",
      "GS: comparar VIF/GIF, comprimento DMA, CLUT e cache."
    ]
  },
  "snes": {
    "fields": [
      "pc",
      "registerHash",
      "memoryHash",
      "ppuHash",
      "apuHash",
      "dmaState"
    ],
    "checks": [
      "65C816: conferir M/X, bancos, flags e interrupções.",
      "PPU/APU: comparar DMA/HDMA, estado e checkpoint por quadro."
    ]
  },
  "ps1": {
    "fields": [
      "pc",
      "registerHash",
      "memoryHash",
      "gteHash",
      "gpuHash",
      "spuHash"
    ],
    "checks": [
      "MIPS: conferir delay slot, exceções e GTE.",
      "GPU/SPU: comparar DMA e estado."
    ]
  },
  "gba": {
    "fields": [
      "pc",
      "registerHash",
      "memoryHash",
      "ppuHash",
      "dmaState",
      "irqState"
    ],
    "checks": [
      "ARM/Thumb: conferir modo, flags, PC, IRQ e DMA."
    ]
  }
};
function validMeta(m){if(!m||!Object.hasOwn(profiles,m.arch)||typeof m.gameHash!=="string"||!/^[a-f0-9]{64}$/i.test(m.gameHash)||typeof m.scene!=="string"||!m.scene.trim()||m.scene.length>120||typeof m.inputHash!=="string"||!/^[a-f0-9]{64}$/i.test(m.inputHash)||typeof m.build!=="string"||!m.build.trim()||m.build.length>120)throw Error("Metadados inválidos: arquitetura, SHA-256 do jogo e roteiro, cena e build.");return m;}
function sameContext(a,b){validMeta(a);validMeta(b);return ["arch","gameHash","scene","inputHash"].every(k=>a[k]===b[k]);}
function trace(input){if(!input||!sameContext(input.reference?.meta,input.candidate?.meta))throw Error("Capturas incompatíveis: arquitetura, jogo, cena ou roteiro.");const arch=input.reference.meta.arch,p=profiles[arch],fields=input.fields;if(!Array.isArray(fields)||!fields.length||fields.length>p.fields.length||new Set(fields).size!==fields.length||fields.some(k=>!p.fields.includes(k)))throw Error("Campos incompatíveis com arquitetura.");const through=input.through;if(!Number.isSafeInteger(through)||through<0)throw Error("Checkpoint final obrigatório.");const map=rows=>{if(!Array.isArray(rows)||!rows.length||rows.length>10000)throw Error("Captura inválida.");let prev=-1;const out=new Map();for(const row of rows){if(!row||!Number.isSafeInteger(row.frame)||row.frame<=prev||!row.state||fields.some(k=>!Object.hasOwn(row.state,k)||!(typeof row.state[k]==="string"&&row.state[k].length<=256||typeof row.state[k]==="number"&&Number.isFinite(row.state[k]))))throw Error("Checkpoint inválido, campo ausente ou ordem incorreta.");prev=row.frame;if(row.frame<=through)out.set(row.frame,row.state);}if(!out.has(through))throw Error("Captura não atingiu horizonte explícito.");return out;};const a=map(input.reference.rows),b=map(input.candidate.rows),frames=[...new Set([...a.keys(),...b.keys()])].sort((x,y)=>x-y);let differences=0,first=null;const countByField={};for(const frame of frames){const x=a.get(frame),y=b.get(frame);if(!x||!y){differences++;first??={frame,kind:!x?"extra":"missing",fields:[]};continue;}const delta=fields.filter(k=>x[k]!==y[k]).map(k=>({field:k,expected:x[k],actual:y[k]}));if(delta.length){differences++;first??={frame,kind:"different",fields:delta};for(const d of delta)countByField[d.field]=(countByField[d.field]||0)+1;}}return {arch,through,fields,comparedFrames:frames.length,match:differences===0,first,differences,countByField,checks:p.checks,status:differences?"divergence-observed":"selected-checkpoints-match",scope:"Somente estados fornecidos; não comprova equivalência do programa ou causa do defeito."};}
function median(v){const a=[...v].sort((x,y)=>x-y);return a.length%2?a[a.length>>1]:(a[a.length/2-1]+a[a.length/2])/2;}
function perf(input){if(!input||!sameContext(input.reference?.meta,input.candidate?.meta))throw Error("Benchmarks incompatíveis.");if(typeof input.hardware!=="string"||!input.hardware.trim()||input.hardware.length>200||typeof input.resolution!=="string"||!input.resolution.trim()||input.resolution.length>40||!["present-fps","frame-ms","guest-flips","vblanks"].includes(input.metric)||!Array.isArray(input.pairs)||input.pairs.length<3||input.pairs.length>100)throw Error("Informe hardware, resolução, métrica e 3–100 pares.");const ids=new Set();for(const r of input.pairs){if(!r||typeof r.id!=="string"||!r.id||r.id.length>64||ids.has(r.id)||!Number.isFinite(r.before)||!Number.isFinite(r.after)||r.before<=0||r.after<=0||r.before>100000||r.after>100000||typeof r.instrumented!=="boolean"||typeof r.visualMatch!=="boolean"||typeof r.gameplayMatch!=="boolean")throw Error("Par inválido.");ids.add(r.id);}const gains=input.pairs.map(r=>100*(input.metric==="frame-ms"?1-r.after/r.before:r.after/r.before-1));const eligible=["present-fps","frame-ms"].includes(input.metric)&&input.pairs.every(r=>!r.instrumented&&r.visualMatch&&r.gameplayMatch);return {metric:input.metric,hardware:input.hardware,resolution:input.resolution,pairs:gains.length,medianBefore:median(input.pairs.map(r=>r.before)),medianAfter:median(input.pairs.map(r=>r.after)),medianPairedGain:median(gains),improvedPairs:gains.filter(v=>v>0).length,eligibleForPerformanceReview:eligible&&median(gains)>0,status:eligible?"reported-comparable":"insufficient-evidence",warning:"Medições fornecidas pelo usuário; sem execução independente, sem inferência de significância estatística ou 1% low."};}
function investigate(input){if(!input||(!input.trace&&!input.performance))throw Error("Forneça capturas ou benchmark.");const comparison=input.trace?trace(input.trace):null,benchmark=input.performance?perf(input.performance):null;const blockers=[];if(!comparison)blockers.push("Sem capturas pareadas.");else if(!comparison.match)blockers.push("Primeira divergência deve ser investigada antes de aceitar otimização.");if(!benchmark)blockers.push("Sem benchmark pareado.");else if(!benchmark.eligibleForPerformanceReview)blockers.push("Benchmark não demonstra ganho comparável suficiente.");if(comparison&&benchmark&&(!sameContext(input.trace.reference.meta,input.performance.reference.meta)||input.trace.reference.meta.build!==input.performance.reference.meta.build||input.trace.candidate.meta.build!==input.performance.candidate.meta.build))throw Error("Trace e benchmark de contextos diferentes.");return {version:"GF-AGENT-06",comparison,benchmark,blockers,references:sources,automaticPatch:false,projectExecuted:false,conclusion:"Evidências analisadas; nenhuma correção automática de código nativo ou ganho de gameplay comprovado."};}
const api={sources,profiles,trace,perf,investigate};if(typeof module!=='undefined')module.exports=api;else root.GameForgeRecompEvidence=api;
})(typeof globalThis!=='undefined'?globalThis:this);
