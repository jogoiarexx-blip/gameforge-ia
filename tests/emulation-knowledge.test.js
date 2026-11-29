'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const K=require('../js/repository-knowledge');
const cases=[
  [
    "emulador neo multi gambatte mame",
    "emu-core-routing"
  ],
  [
    "emulador nes mapper irq vrc7",
    "emu-nes-mappers"
  ],
  [
    "GBA ARM THUMB VBlank IRQ",
    "emu-gba-timing"
  ],
  [
    "emulação SNES Snes9x bsnes EmulatorJS COEP",
    "emu-snes-web"
  ],
  [
    "Forja65 recomp SNES 65C816 CFG DMA",
    "emu-snes-recomp"
  ],
  [
    "Twisted Metal PS3 SPURS JobQueue boot mailbox",
    "emu-ps3-bringup"
  ],
  [
    "inFAMOUS PS3 RSX shader verde amarelo MRT",
    "emu-ps3-render"
  ],
  [
    "recomp inFAMOUS GTX 1050 CPU FPS flip benchmark",
    "emu-perf-evidence"
  ],
  [
    "PS2 recomp Vice City Stories VU1 VIF CLUT",
    "emu-ps2-render"
  ],
  [
    "Crash GBA port híbrido tradução reconstrução",
    "emu-gba-hybrid"
  ]
];
test('GF-EMU-01: 10 referências com evidência e consultas especializadas',()=>{
 const rows=K.entries.filter(r=>r.id.startsWith('emu-'));
 assert.equal(rows.length,10);
 assert.equal(new Set(rows.map(r=>r.id)).size,10);
 for(const r of rows){assert.match(r.sourceBlob,/^[a-f0-9]{40}$/);assert.ok(r.guidance&&r.verify&&r.application);assert.ok(['document','configuration'].includes(r.evidenceType));}
 for(const [q,id] of cases)assert.ok(K.rank(q,5).some(r=>r.id===id),q);
});
test('GF-EMU-01: não contamina jogos comuns nem promete emulador funcional',()=>{
 assert.ok(K.rank('criar jogo de corrida com carros camera fps e sombras',20).every(r=>!r.id.startsWith('emu-')));
 assert.equal(K.rank('jogo comum',1,['emu-ps3-render'])[0].id,'emu-ps3-render');
 const plan=K.learningPlan('PS3 recomp RSX shader verde amarelo',6);
 assert.ok(plan.references.some(r=>r.id==='emu-ps3-render'));
 assert.ok(plan.references.every(r=>r.status==='reference'));
 assert.match(K.learningReport(plan),/não implementa um emulador/);
});
