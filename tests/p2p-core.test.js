'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const core=require('../js/p2p-core.js');
test('GF-P2P-01: ordered input, snapshots and bounded prediction',()=>{const g=core.inputGate();assert.ok(core.acceptInput(g,3));assert.ok(!core.acceptInput(g,2));const m=core.metrics();assert.ok(core.observe(m,0,0,0));assert.ok(core.observe(m,2,132,.132));assert.ok(!core.observe(m,1,133,.066));assert.equal(m.lost,1);const f=[{at:100},{at:200}];assert.equal(core.bracket(f,50).k,0);assert.equal(core.bracket(f,150).k,.5);assert.equal(core.bracket(f,1000).extra,.12);assert.equal(core.interval(40000,80,0),150)});
test('GF-P2P-01: deterministic simulated network',()=>{const ideal=core.simulate({latency:35,jitter:0,loss:0});assert.equal(ideal.accepted,180);assert.equal(ideal.lost,0);assert.equal(core.simulate({latency:80,jitter:20,loss:5}).accepted,174);assert.equal(core.simulate({latency:180,jitter:90,loss:20}).accepted,110)});
