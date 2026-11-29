'use strict';
// GF-P2P-02: transport for exported browser games, manual signaling, host authority.
(function(root){
function create({onState=()=>{},onStatus=()=>{},onReady=()=>{},core=root.GameForgeP2P,RTC=root.RTCPeerConnection,session='',clock=()=>performance.now()}={}){
 let pc=null,control=null,stream=null,role=null,ready=false,lastRx=0,seq=0,gate=core.inputGate(),metric=core.metrics(),input={x:0,z:0},events=[],lastSend=0,stopped=false;
 const status=s=>onStatus(s);const open=c=>c?.readyState==='open';const send=(c,m)=>{if(!open(c)||c.bufferedAmount>65536)return false;try{c.send(JSON.stringify(m));return true}catch{return false}};
 function close(){stopped=true;ready=false;for(let c of [control,stream])try{c?.close()}catch{}try{pc?.close()}catch{}pc=control=stream=null;role=null;input={x:0,z:0};events=[]}
 function setReady(){if(stopped||ready||!open(control)||!open(stream))return;if(role==='guest')send(control,{type:'hello',v:1,session});}
 function receive(m,reliable){if(!m||typeof m!=='object')return;
 if(reliable&&m.type==='hello'&&role==='host'&&m.v===1){if(m.session!==session){send(control,{type:'reject'});status('Configurações diferentes: use o mesmo HTML.');return}if(ready)return;ready=true;lastRx=clock();send(control,{type:'welcome',v:1});onReady(role);status('Conectado • anfitrião');return}
 if(reliable&&m.type==='reject'){status('Configurações diferentes: use o mesmo HTML.');return}if(reliable&&m.type==='welcome'&&role==='guest'&&m.v===1){ready=true;lastRx=clock();onReady(role);status('Conectado • convidado');return}
 if(!ready)return;
 if(role==='host'&&m.type==='input'&&!reliable&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&Math.abs(m.x)<=1&&Math.abs(m.z)<=1&&core.acceptInput(gate,m.seq)){input={x:m.x,z:m.z};lastRx=clock()}
 if(role==='host'&&m.type==='action'&&reliable&&clock()-lastRx<=1500&&['pass','shoot','switch'].includes(m.action)){if(events.length<16)events.push(m.action)}
 if(role==='guest'&&m.type==='state'&&!reliable&&Number.isFinite(m.t)&&Number.isSafeInteger(m.seq)&&m.data&&core.observe(metric,m.seq,clock(),m.t)){lastRx=clock();onState(m.data)}
 }
 function attach(c){if(c.label==='gf-control-1')control=c;else if(c.label==='gf-stream-1')stream=c;else{c.close();return}c.onopen=setReady;c.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>50000)return;try{receive(JSON.parse(e.data),c===control)}catch{}};c.onclose=()=>{ready=false;input={x:0,z:0};events=[];status('Canal fechado; faça novo convite.')}}
 function init(r){if(typeof RTC!=='function')throw Error('WebRTC indisponível neste navegador.');close();stopped=false;role=r;gate=core.inputGate();metric=core.metrics();seq=0;lastSend=0;lastRx=clock();pc=new RTC({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});pc.onconnectionstatechange=()=>{if(!pc)return;if(['failed','closed'].includes(pc.connectionState)){ready=false;status('Conexão encerrada. Novo convite necessário.')}else if(pc.connectionState==='disconnected')status('Rede interrompida; aguardando recuperação.')};if(r==='host'){attach(pc.createDataChannel('gf-control-1'));attach(pc.createDataChannel('gf-stream-1',{ordered:false,maxRetransmits:0}))}else pc.ondatachannel=e=>attach(e.channel)}
 function gather(p){if(p.iceGatheringState==='complete')return Promise.resolve();return new Promise(resolve=>{let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);p.removeEventListener('icegatheringstatechange',change);resolve()};const change=()=>{if(p.iceGatheringState==='complete')finish()};let timer=setTimeout(finish,12000);p.addEventListener('icegatheringstatechange',change)})}
 function parse(s,type){if(typeof s!=='string'||s.length>100000)throw Error('Código inválido');let d=JSON.parse(s);if(d.type!==type||typeof d.sdp!=='string')throw Error('Código inválido');return d}
 async function offer(){init('host');let p=pc;await p.setLocalDescription(await p.createOffer());await gather(p);return JSON.stringify(p.localDescription)}
 async function answer(code){let d=parse(code,'offer');init('guest');let p=pc;await p.setRemoteDescription(d);await p.setLocalDescription(await p.createAnswer());await gather(p);return JSON.stringify(p.localDescription)}
 async function accept(code){if(role!=='host'||!pc)throw Error('Crie o convite primeiro');await pc.setRemoteDescription(parse(code,'answer'))}
 function transmitInput(cmd){if(role!=='guest'||!ready)return;for(let action of ['pass','shoot','switch'])if(cmd[action])send(control,{type:'action',action});let now=clock();if(now-lastSend>=50){lastSend=now;send(stream,{type:'input',seq:++seq,x:Math.max(-1,Math.min(1,Number(cmd.x)||0)),z:Math.max(-1,Math.min(1,Number(cmd.z)||0))})}}
 function remote(){if(role!=='host'||!ready||clock()-lastRx>1500){events=[];input={x:0,z:0};return null}let cmd={...input};for(let action of events.splice(0))cmd[action]=true;return cmd}
 function transmitState(data,t){if(role!=='host'||!ready)return;let now=clock();if(now-lastSend>=core.interval(stream?.bufferedAmount||0,0,0)){lastSend=now;send(stream,{type:'state',seq:++seq,t,data})}}
 return {offer,answer,accept,close,transmitInput,remote,transmitState,get role(){return role},get ready(){return ready},get alive(){return ready&&clock()-lastRx<=1500}}
}
const api=Object.freeze({version:1,create});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GameForgePeer=api
})(typeof globalThis!=='undefined'?globalThis:this);
