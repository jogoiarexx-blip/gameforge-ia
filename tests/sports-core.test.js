'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),s=require('../js/sports-core.js');
test('same trajectory under 60 Hz and analytical prediction',()=>{for(const w of s.profiles){let b={x:1,z:2,y:1.1,vx:18,vz:4,vy:3,curve:5};let p=s.predict(b,1.2,w);for(let i=0;i<72;i++)s.stepFreeBall(b,1/60,w);assert.ok(Math.hypot(b.x-p.x,b.y-p.y,b.z-p.z)<1e-7)}});
test('weather and lofted delivery',()=>{const d=[0,1,2].map(weather=>s.sample({weather}).end.x);assert.ok(d[1]>d[0]&&d[0]>d[2]);for(let dist of [12,24,36]){let l=s.loftedDelivery(dist),b={x:0,y:.22,z:0,vx:l.speed,vy:l.lift,vz:0,curve:0};s.stepFreeBall(b,l.time);assert.ok(Math.abs(b.x-dist)<1e-7&&Math.abs(b.y-1.35)<1e-7)}assert.equal(s.segmentRisk({x:0,z:0},{x:20,z:0},[{x:10,z:0}]),1)});
