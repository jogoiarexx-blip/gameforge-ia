'use strict';
// GameForge P2P core v1 — pure, transport-independent. No timers, DOM, credentials or external dependencies.
(function(root){
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 function metrics(){return {seq:-1,at:null,t:null,jitter:0,interval:66,received:0,lost:0,delay:100}}
 function observe(m,seq,at,t){if(!Number.isSafeInteger(seq)||seq<=m.seq||!Number.isFinite(at)||!Number.isFinite(t))return false;
  if(m.seq>=0){let gap=seq-m.seq,arrival=at-m.at,source=(t-m.t)*1000;if(gap===1&&source>0&&source<500&&arrival>=0&&arrival<2000){m.interval+=.15*(source-m.interval);m.jitter+=.15*(Math.abs(arrival-source)-m.jitter)}m.lost+=gap-1}
  m.seq=seq;m.at=at;m.t=t;m.received++;m.delay=clamp(m.interval+30+3*m.jitter,95,240);return true}
 function bracket(frames,target){if(!frames.length)return null;let a=frames[0],b=frames[frames.length-1];if(target<=a.at)return {a,b:a,k:0,extra:0};for(let i=1;i<frames.length;i++)if(frames[i].at>=target){a=frames[i-1];b=frames[i];return {a,b,k:clamp((target-a.at)/Math.max(1,b.at-a.at),0,1),extra:0}}return {a:b,b,k:1,extra:clamp((target-b.at)/1000,0,.12)}}
 function inputGate(){return {seq:-1}}
 function acceptInput(g,seq){if(!Number.isSafeInteger(seq)||seq<0||seq<=g.seq)return false;g.seq=seq;return true}
 function interval(buffer,rtt,jitter){return buffer>32768?150:buffer>16384||rtt>250||jitter>45?100:66}
 function quality(m,rtt){let n=m.received+m.lost,loss=n?m.lost/n:0;return {loss,delay:Math.round(m.delay),jitter:Math.round(m.jitter),received:m.received,lost:m.lost,label:rtt==null?'Medindo':rtt>250||loss>.12||m.jitter>45?'Instável':rtt>120||loss>.04||m.jitter>20?'Regular':'Boa'}}
 function simulate({latency=80,jitter=20,loss=5,count=180,seed=123}={}){let m=metrics(),frames=[],events=[],g=inputGate(),accepted=0;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<count;i++){let drop=rand()*100<loss,at=i*66+latency+(rand()-.5)*2*jitter;if(!drop)events.push({seq:i,at:Math.max(0,at),t:i*.066})}events.sort((a,b)=>a.at-b.at);for(let e of events)if(observe(m,e.seq,e.at,e.t)){frames.push(e);if(acceptInput(g,e.seq))accepted++;if(frames.length>8)frames.shift()}let sample=frames.length?bracket(frames,frames.at(-1).at+1000):null;return {...quality(m,latency*2),accepted,discarded:events.length-accepted,generated:count,maxExtrapolation:sample?.extra??0}}
 const api=Object.freeze({version:1,metrics,observe,bracket,inputGate,acceptInput,interval,quality,simulate});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GameForgeP2P=api
})(typeof globalThis!=='undefined'?globalThis:this);
