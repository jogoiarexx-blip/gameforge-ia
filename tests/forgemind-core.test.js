const test=require('node:test');const assert=require('node:assert/strict');const core=require('../js/forgemind-core');
const input={instruction:'Melhorar jogo',spec:{genre:'platform'},files:{'game.js':'const GAME_SPEC = {};'}};
function deps(plan,route={restrictions:[],protectedFiles:[]}){return {development:{plan:()=>plan},routing:{plan:()=>route},knowledge:{learningPlan:()=>({references:[]})}};}
const plan={supported:true,tasks:[{title:'Velocidade',possible:true}],pending:[],tests:['QA']};
test('local candidate is only advisory and does not mutate',()=>{const before=JSON.stringify(input);const r=core.evaluate(input,deps(plan));assert.equal(r.next,'LOCAL_CANDIDATE');assert.equal(r.execution,'NOT_RUN');assert.equal(r.approvalRequired,true);assert.equal(JSON.stringify(input),before);});
test('restrictions take precedence',()=>assert.equal(core.evaluate(input,deps(plan,{restrictions:['não alterar'],protectedFiles:['game.js']})).next,'REVIEW_REQUIRED'));
test('partial and unsupported are distinct',()=>{assert.equal(core.evaluate(input,deps({...plan,pending:['pendente']})).next,'PARTIAL_REVIEW');assert.equal(core.evaluate(input,deps({...plan,supported:false,tasks:[]})).next,'EXTERNAL_OR_MANUAL');});
test('blank or absent project rejected',()=>{assert.throws(()=>core.evaluate({},deps(plan)));assert.throws(()=>core.evaluate({instruction:'teste'},deps(plan)));});
