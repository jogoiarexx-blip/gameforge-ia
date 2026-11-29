'use strict';
// GF-SPORTS-02: shared competition, roster and match-state primitives.
(function(root){
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function fixtures(ids, double=true){if(!Array.isArray(ids)||ids.length<2||ids.length>128||new Set(ids).size!==ids.length||ids.some(i=>!Number.isSafeInteger(i)||i<0))throw Error('Invalid club IDs');let a=[...ids],out=[];if(a.length%2)a.push(null);for(let r=0;r<a.length-1;r++){out.push(Array.from({length:a.length/2},(_,i)=>r%2?[a[a.length-1-i],a[i]]:[a[i],a[a.length-1-i]]).filter(p=>!p.includes(null)));a.splice(1,0,a.pop())}return double?out.concat(out.map(row=>row.map(([a,b])=>[b,a]))):out}
function blankTable(ids){return ids.map(i=>({i,p:0,j:0,v:0,e:0,d:0,gp:0,gc:0}))}
function sortTable(t){return [...t].sort((a,b)=>b.p-a.p||b.v-a.v||(b.gp-b.gc)-(a.gp-a.gc)||b.gp-a.gp||a.i-b.i)}
function addResult(a,b,x,y,table){if(a===b||![x,y].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999))throw Error('Invalid result');let rows=[table.find(r=>r.i===a),table.find(r=>r.i===b)];if(rows.some(r=>!r))throw Error('Club not in table');for(let [p,f,c] of [[rows[0],x,y],[rows[1],y,x]]){p.j++;p.gp+=f;p.gc+=c;if(f>c){p.v++;p.p+=3}else if(f===c){p.e++;p.p++}else p.d++}}
function validXI(xi,size=18,keepers=[0,11],count=11){return Array.isArray(xi)&&xi.length===count&&new Set(xi).size===count&&xi.every(n=>Number.isInteger(n)&&n>=0&&n<size)&&keepers.includes(xi[0])&&!xi.slice(1).some(n=>keepers.includes(n))}
function secondDefender(players,team,side){let a=-Infinity,b=-Infinity;for(let q of players){if(q.t===team||q.sent)continue;let v=q.x*side;if(v>a){b=a;a=v}else if(v>b)b=v}return Number.isFinite(b)?b:51}
function arrival(dx,dz){let d=Math.hypot(dx,dz),a=clamp((d-.35)/3.2,0,1);return {x:dx/Math.max(1,d)*a,z:dz/Math.max(1,d)*a}}
function createMatch(seconds=120){return {score:[0,0],elapsed:0,duration:clamp(Number(seconds)||120,10,1200),phase:'kickoff',kickoffTeam:0}}
function resume(m){if(m.phase==='kickoff'){m.phase='play';return true}return false}
function tick(m,dt){if(m.phase!=='play'||!Number.isFinite(dt)||dt<=0)return;m.elapsed=Math.min(m.duration,m.elapsed+dt);if(m.elapsed>=m.duration)m.phase='finished'}
function goal(m,t){if(m.phase!=='play'||![0,1].includes(t))return false;m.score[t]++;m.kickoffTeam=1-t;m.phase='kickoff';return true}
const api=Object.freeze({version:1,fixtures,blankTable,sortTable,addResult,validXI,secondDefender,arrival,createMatch,resume,tick,goal});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GameForgeFootball=api
})(typeof globalThis!=='undefined'?globalThis:this);
