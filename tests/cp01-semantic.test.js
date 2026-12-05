'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const core=require('../ai/agents/core');
const network=require('../ai/neural/network');
const model=require('../ai/neural/model.json');
const dataset=require('../benchmarks/cp01-commands-pt.json');
const development=require('../benchmarks/cp01-semantic-dev.json');
const before=require('../benchmarks/cp01-semantic-before.json');
const route=command=>core.interpret(command,model,network);
const labels=r=>[...new Set(r.tasks.flatMap(t=>t.labels))].sort();
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
test('CP01.2: explicit semantic domains and compound requests',()=>{
  assert.deepEqual(labels(route('Faça a esquiva consumir energia')),['gameplay']);
  assert.deepEqual(labels(route('Crie uma habilidade de esquiva e grave seu desbloqueio')),['gameplay','save']);
  assert.deepEqual(labels(route('Melhore os reflexos da água e reduza a memória de vídeo')),['graphics','performance']);
});
test('CP01.2: ambiguous commands abstain even with neural weights',()=>{
  for(const command of ['Deixa mais legal','Agora faz direito','Faz como combinamos','Pode cuidar disso']){
    const result=route(command);
    assert.ok(result.tasks.length,command);
    assert.ok(result.tasks.every(t=>t.status==='review'&&!t.labels.length),command);
  }
});
test('CP01.2: preserve every previously correct routing on both frozen development corpora',()=>{
  for(const [cases,baseline] of [[dataset.cases,before.original],[development.cases,before.development]]){
    assert.equal(cases.length,baseline.details.length);
    for(const [i,c] of cases.entries()){
      assert.equal(c.id,baseline.details[i].id);
      const r=route(c.command);
      if(baseline.details[i].match)assert.ok(equal(labels(r),[...c.labels].sort()),c.id+': '+c.command);
      if(c.block)assert.equal(r.repairBlocked,true,c.command);
      if(c.review)assert.ok(r.tasks.length&&r.tasks.every(t=>t.status==='review'&&!t.labels.length),c.command);
    }
  }
});
