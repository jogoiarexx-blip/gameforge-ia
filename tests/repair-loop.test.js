'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('../ai/agents/repair-loop');
const qa=status=>({status,baseline:{ok:true},candidate:{ok:true},newAlerts:[]});
function adapter(results){let calls=0;return {get calls(){return calls;},assertCurrent(){},generate:async()=>({id:++calls}),stage:p=>p,test:async p=>qa(results[p.id-1])};}
test('retry at most twice and select only tested copy',async()=>{const a=adapter(['REGRESSION','NO_NEW_ALERTS']);const r=await R.run({initial:qa('REGRESSION')},a);assert.equal(a.calls,2);assert.equal(r.selected.proposal.id,2);assert.equal(r.summary.applied,false);});
test('two failures never select proposal',async()=>{const a=adapter(['REGRESSION','REGRESSION']);const r=await R.run({initial:qa('REGRESSION')},a);assert.equal(a.calls,2);assert.equal(r.selected,null);});
test('inconclusive stops without selection',async()=>{const a=adapter(['INCONCLUSIVE']);assert.equal((await R.run({initial:qa('REGRESSION')},a)).selected,null);assert.equal(a.calls,1);});
test('stale context aborts before test',async()=>{const a=adapter(['NO_NEW_ALERTS']);let n=0;a.assertCurrent=()=>{if(++n===2)throw Error('stale');};await assert.rejects(R.run({initial:qa('REGRESSION')},a),/stale/);});
test('no retry without observed regression and working baseline',async()=>{await assert.rejects(R.run({initial:qa('NO_NEW_ALERTS')},adapter([])));await assert.rejects(R.run({initial:{status:'REGRESSION',baseline:{ok:false}}},adapter([])));});
test('optional journal contains only bounded summary',async()=>{const r=await R.run({initial:qa('REGRESSION')},adapter(['NO_NEW_ALERTS']));let raw=null;R.remember({getItem:()=>raw,setItem:(_,v)=>raw=v},r.summary);assert.equal(JSON.parse(raw).length,1);assert.ok(!raw.includes('proposal'));});
