'use strict';
// GF-SPORTS-01. SI units, y up, x length, z width.
(function(root){
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const profiles=Object.freeze([{ground:.8,bounce:.38,skid:.91,traction:1},{ground:.58,bounce:.29,skid:.96,traction:.94},{ground:1.15,bounce:.23,skid:.84,traction:.88}].map(Object.freeze));
function rollBallSegment(b,t,k){let e=Math.exp(-k*t),c=b.curve||0,f=(1-e)/k,l=1.4,ec=Math.exp(-l*t);b.x+=b.vx*f;b.z+=b.vz*f+c*(f-(1-ec)/l)/(l-k);b.vx*=e;b.vz=b.vz*e+c*(e-ec)/(l-k);b.curve=c*ec}
function stepFreeBall(b,dt,w=profiles[0]){let left=dt;for(let n=0;n<5&&left>1e-7;n++){let h=Math.max(0,b.y-.22),vy=b.vy;if(h<1e-6&&vy<=.08){b.y=.22;b.vy=0;rollBallSegment(b,left,w.ground);if(Math.hypot(b.vx,b.vz)<.11)b.vx=b.vz=0;return b}let hit=(vy+Math.sqrt(vy*vy+19.6*h))/9.8,t=Math.min(left,hit);rollBallSegment(b,t,.24);b.y=Math.max(.22,.22+h+vy*t-4.9*t*t);b.vy=vy-9.8*t;left-=t;if(hit<=t+1e-7){let impact=Math.abs(b.vy);b.y=.22;b.vy=impact*w.bounce>=.42?impact*w.bounce:0;if(impact>1){b.vx*=w.skid;b.vz*=w.skid}}}return b}
function loftedDelivery(d,throwing=false){let t=clamp(d/(throwing?16:20),throwing?.55:.75,throwing?1.65:1.9),height=throwing?1.87:.22,target=throwing?.9:1.35;return {speed:clamp(d*.24/(1-Math.exp(-.24*t)),throwing?7:10,throwing?26:36),lift:Math.max(.15,(target-height+4.9*t*t)/t),time:t}}

function predict(b,t,w=profiles[0]){return stepFreeBall({...b},clamp(t,0,1.8),w)}
function sample({speed=15,lift=0,curve=0,weather=0,seconds=2}={}){let b={x:0,y:.22,z:0,vx:clamp(Number(speed)||0,0,60),vy:clamp(Number(lift)||0,0,20),vz:0,curve:clamp(Number(curve)||0,-20,20)},points=[{t:0,x:0,y:.22,z:0}],w=profiles[weather]||profiles[0],n=Math.round(clamp(Number(seconds)||2,.1,8)*60);for(let i=1;i<=n;i++){stepFreeBall(b,1/60,w);if(i%6===0||i===n)points.push({t:i/60,x:b.x,y:b.y,z:b.z})}return {points,end:{...b},peak:Math.max(...points.map(p=>p.y))}}
function segmentRisk(a,b,defenders){let dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,risk=0;for(let q of defenders){if(q.sent)continue;let t=((q.x-a.x)*dx+(q.z-a.z)*dz)/l2;if(t<.08||t>.99)continue;let d=Math.hypot(q.x-a.x-dx*t,q.z-a.z-dz*t);risk=Math.max(risk,clamp((3.2-d)/3.2,0,1))}return risk}
const api=Object.freeze({version:1,profiles,stepFreeBall,predict,loftedDelivery,sample,segmentRisk});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GameForgeSports=api
})(typeof globalThis!=='undefined'?globalThis:this);
