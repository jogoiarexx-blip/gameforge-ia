/* GF-FOOTBALL-01: offline Three.js prototype runtime. */
function gameForgeFootballBoot(){
 'use strict';
 const T=globalThis.THREE,F=gameForgeFootballFactory(),$=id=>document.getElementById(id),canvas=$('pitch');let s=F.create(),paused=false,acc=0,last=0,renderer;
 F.kickoff(s,0);
 try{renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'});}catch(e){$('event').textContent='WebGL indisponível: '+e.message;return;}
 const scene=new T.Scene();scene.background=new T.Color(0x182d38);const camera=new T.PerspectiveCamera(48,16/9,.5,220);
 const mat=c=>new T.MeshBasicMaterial({color:c}),green=[mat(0x307b42),mat(0x36894a)],white=mat(0xe8f3dc),steel=mat(0xffffff);
 function box(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;}
 for(let i=0;i<10;i++)box(10.5,.05,68,-47.25+i*10.5,-.03,0,green[i%2]);
 const line=(w,d,x,z)=>box(w,.025,d,x,.015,z,white);
 line(105,.14,0,-34);line(105,.14,0,34);line(.14,68,-52.5,0);line(.14,68,52.5,0);line(.14,68,0,0);
 const ring=new T.Mesh(new T.RingGeometry(9.05,9.2,48),white);ring.rotation.x=-Math.PI/2;ring.position.y=.03;scene.add(ring);
 for(const end of [-1,1]){for(const [depth,width] of [[16.5,40.32],[5.5,18.32]]){line(.14,width,end*(52.5-depth),0);line(depth,.14,end*(52.5-depth/2),width/2);line(depth,.14,end*(52.5-depth/2),-width/2);}for(const z of [-3.66,3.66]){box(.12,2.44,.12,end*52.5,1.22,z,steel);box(2,.08,.08,end*53.5,2.44,z,steel);}box(.12,.12,7.44,end*52.5,2.44,0,steel);box(.12,.08,7.44,end*54.5,.04,0,steel);}
 const stands=mat(0x526275);for(const side of [-1,1])for(let i=0;i<3;i++)box(114,1.2+i*.8,3,0,.5+i*.6,side*(38+i*3),stands);
 const bodyGeo=new T.CylinderGeometry(.34,.42,.75,7),headGeo=new T.SphereGeometry(.23,8,6),legGeo=new T.BoxGeometry(.19,.65,.22),skins=[mat(0xd9aa83),mat(0x996344),mat(0x634332)],uniforms=[mat(0x16a05c),mat(0xf1eee8)],keeper=mat(0xe9a72b),shorts=[mat(0xf1eee8),mat(0x25282e)];
 const shadowMat=new T.MeshBasicMaterial({color:0x102615,transparent:true,opacity:.42,depthWrite:false}),shadowGeo=new T.CircleGeometry(.53,12);
 const players=s.players.map(p=>{const g=new T.Group(),body=new T.Mesh(bodyGeo,p.role==='GK'?keeper:uniforms[p.team]);body.position.y=1.05;g.add(body);const head=new T.Mesh(headGeo,skins[p.id%3]);head.position.y=1.65;g.add(head);const legs=[];for(const x of [-.17,.17]){const leg=new T.Mesh(legGeo,shorts[p.team]);leg.position.set(x,.36,0);g.add(leg);legs.push(leg);}const shadow=new T.Mesh(shadowGeo,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;scene.add(shadow,g);return {g,legs,shadow};});
 const marker=new T.Mesh(new T.RingGeometry(.58,.69,20),mat(0xffe24a));marker.rotation.x=-Math.PI/2;marker.position.y=.04;scene.add(marker);
 const ball=new T.Mesh(new T.SphereGeometry(.11,12,8),white);scene.add(ball);
 const keys=new Set(),touch=new Map(),map={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyJ:'pass',KeyI:'through',KeyK:'shot',KeyL:'cross',ShiftLeft:'sprint',ShiftRight:'sprint',KeyQ:'switch'};
 window.addEventListener('keydown',e=>{if(map[e.code]){e.preventDefault();keys.add(map[e.code]);}if(e.code==='Escape'&&!e.repeat){paused=!paused;}});window.addEventListener('keyup',e=>keys.delete(map[e.code]));window.addEventListener('blur',()=>{keys.clear();touch.clear();paused=true;});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();touch.clear();paused=true;}});
 document.querySelectorAll('[data-control]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.control);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>touch.delete(e.pointerId));});
 $('pause').onclick=()=>{paused=!paused;};$('restart').onclick=()=>{s=F.create();F.kickoff(s,0);paused=false;acc=0;keys.clear();touch.clear();};
 function input(){const held=k=>keys.has(k)||Array.from(touch.values()).includes(k),pad=navigator.getGamepads?.()?.find(p=>p?.connected),btn=i=>!!pad?.buttons[i]?.pressed,axis=i=>Math.abs(pad?.axes[i]||0)>.18?pad.axes[i]:0;return{x:(+held('right')-+held('left'))||axis(0)||(+btn(15)-+btn(14)),z:(+held('down')-+held('up'))||axis(1)||(+btn(13)-+btn(12)),pass:held('pass')||btn(0),through:held('through')||btn(3),shot:held('shot')||btn(2),cross:held('cross')||btn(1),sprint:held('sprint')||btn(5),switch:held('switch')||btn(4)};}
 function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.3));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 window.addEventListener('resize',resize);resize();
 function frame(now){acc=paused||s.finished?0:Math.min(.1,acc+(last?Math.min(.1,(now-last)/1000):0));last=now;const i=input();while(acc>=F.DT){F.step(s,i);acc-=F.DT;}
 for(const p of s.players){const v=players[p.id];v.g.position.set(p.x,0,p.z);v.shadow.position.set(p.x,.025,p.z);const speed=Math.hypot(p.vx,p.vz);if(speed>.2)v.g.rotation.y=Math.atan2(p.vx,p.vz);const swing=paused||s.finished||s.restart?0:Math.sin(s.tick*.24)*Math.min(.7,speed*.11);v.legs[0].rotation.x=swing;v.legs[1].rotation.x=-swing;}
 const p=s.players[s.selected];marker.position.set(p.x,.04,p.z);ball.position.set(s.ball.x,s.ball.y,s.ball.z);const x=Math.max(-30,Math.min(30,s.ball.x*.65));camera.position.set(x,39,48);camera.lookAt(x,0,s.ball.z*.15);renderer.render(scene,camera);
 const minute=Math.min(90,Math.floor(s.clock*90/240));$('score').textContent='ADV '+s.score[0]+' × '+s.score[1]+' UDC';$('time').textContent=minute+"' · "+s.half+'º tempo';$('event').textContent=paused?'Pausado':s.event;$('pause').textContent=paused?'Continuar':'Pausar';requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
}
if(typeof module!=='undefined')module.exports=gameForgeFootballBoot;
