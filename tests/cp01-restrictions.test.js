'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const core=require('../ai/agents/core');
const blocked=[
  'Não corrija o arquivo config.json',
  'Nunca execute os scripts do usuário',
  'Jamais publique uma alteração',
  'Sem consertar settings.json, explique o problema',
  'Somente diagnostique o erro',
  'Apenas explique o import',
  'Preserve a aparência mantendo a iluminação',
  'Não modifique o módulo de física',
  'Só verifique os arquivos',
  'Não quero corrigir JSON'
];
const permitted=[
  'Corrija a sintaxe de settings.json',
  'Conserte os imports relativos',
  'Repare os erros no arquivo level.json',
  'Investigue e corrija o problema',
  'Crie um backup do arquivo',
  'Melhore o FPS',
  'Repare a colisão do jogador',
  'Corrija o JSON e verifique a sintaxe'
];
test('CP01: Portuguese restrictions block automated repair',()=>{
  for(const command of blocked)assert.equal(core.interpret(command).repairBlocked,true,command);
});
test('CP01: explicit unrestricted commands are not blocked',()=>{
  for(const command of permitted)assert.equal(core.interpret(command).repairBlocked,false,command);
});
test('CP01: restrictions prevent a JSON repair candidate even with a repair verb',()=>{
  const r=core.run({command:'Corrigir JSON settings.json; jamais publique',files:{'settings.json':'{"x":1,}'}});
  assert.equal(r.results.interpreter.repairBlocked,true);
  assert.equal(r.candidates.length,0);
});
