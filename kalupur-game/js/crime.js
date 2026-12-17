// crime
const ang=['Aankh che ke button?!','Maro navo shirt bagadyo!','Koi police bolavo!','Dadagiri kare che? Aav!'],ouch=['Oye maa!','Mari kamar!','Arre, jalebi padi gai!'],pick=a=>a[R()*a.length|0];
let hp=100,heat=0,punchT=0,cop=null,bustT=0,lose=0,stuck=0,jobs=0,thief=null,kos=0;
const actors=npcs.map(q=>({g:q.g,n:q.n,st:'idle',home:q.home}));
const pool=['Kokila kaki','Jignesh bhai','Hansa masi','Paresh kaka','Bapu','Tinku'].map((n,i)=>{const g=human(['#d81b60','#00897b','#f4a300','#eeeeee','#5e35b1','#e53935'][i]);g.visible=false;blob(g,1.2,1.2,.07);const a={g,n,st:'off'};actors.push(a);return a});
const panelOpen=()=>$('panel').style.display=='block',money=n=>{save.money=Math.max(0,(save.money||0)+n);store()},wantedUp=n=>heat=Math.max(0,Math.min(5,heat+n)),noBeam=()=>{way=null;beam.visible=false};
function bubble(a,s){a.g.remove(a.bub);a.bub=sign(s,0,2.5,0,4.5,a.g);a.bt=2.5}
function snd(f,d){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.value=.12;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
const safe=p=>Math.hypot(p.x-marks[0].p[0],p.z-marks[0].p[1])<24;
function spare(x,z){const a=pool.find(q=>q.st=='off');if(!a)return;a.g.visible=true;a.g.position.set(x,0,z);a.g.rotation.set(0,0,0);return Object.assign(a,{st:'idle',hits:0,fight:false,asked:false,meek:false,driver:false,w:null})}
function targets(){return[...actors.filter(a=>a.st!='off'&&a.st!='down').map(a=>({a,x:a.g.position.x,z:a.g.position.z})),...walk.filter(w=>!w.out).map(w=>({w,x:w.x,z:w.z})),...(boss.on?[{boss:1,x:boss.g.position.x,z:boss.g.position.z}]:[])]}
function knock(h,dx,dz,f,car){if(h.boss)return hurtBoss(car?25:10);if(++kos%8==0)startBoss();if(safe(h))return say('Mandir pase shanti rakho 🙏');let a=h.a;if(!a){a=spare(h.x,h.z);if(!a)return;a.w=h.w;h.w.out=true}
a.st='down';a.t=2.2;a.hits++;a.hits=a.hits||1;a.asked=false;const b=a.b=new C.Body({mass:25,shape:new C.Box(new C.Vec3(.28,.85,.2))});b.position.set(h.x,1,h.z);b.velocity.set(dx*f,3+f*.25,dz*f);b.angularVelocity.set(dz*f*.7,0,-dx*f*.7);b.aabbNeedsUpdate=true;world.addBody(b);snd(90,.18);bubble(a,pick(ouch));wantedUp(car?1:.5);
if(a===thief){thief=null;a.meek=true;noBeam();wantedUp(-1.5);money(300);say('Chor pakdayo! Inaam ₹300')}}
function punch(){if(drive)return;audio();punchT=.25;const p=pb.position,q=targets().map(h=>[Math.hypot(h.x-p.x,h.z-p.z),h]).filter(q=>q[0]<2.6).sort((a,b)=>a[0]-b[0])[0];if(!q){const l=laris.find(l=>!l.broken&&Math.hypot(l.position.x-p.x,l.position.z-p.z)<2.6);return l?smash(l,{x:0,z:0}):say('Hava ma mukko! 💨')}const[d,h]=q;knock(h,(h.x-p.x)/(d||1),(h.z-p.z)/(d||1),5)}
function confront(a){a.asked=true;open(`<h3>😡 ${a.n}</h3><p>“${pick(ang)}”</p><button id="r0">Sorry 🙏</button><button id="r1">Pay ₹100</button><button id="r2">Tu jaane che hu kon chu?</button><button id="r3">Bhaago!</button>`);
const end=(s,fight)=>{close();bubble(a,s);a.fight=fight;if(!fight){a.st='back';wantedUp(-.5)}};
$('r0').onclick=()=>a.hits<2?end('Thik che, joi ne chal!'):end('Biji vaar? Sorry nahi chale!',true);
$('r1').onclick=()=>{if((save.money||0)<100)return end('Khissa khali ane rubaab?!',true);money(-100);end('Chalo, fafda-jalebi maari taraf thi!')};
$('r2').onclick=()=>{end('Mitro, aavo! Aaje to gayo!',true);wantedUp(1);const b=spare(a.g.position.x+3,a.g.position.z+3);if(b)Object.assign(b,{st:'rage',fight:true,asked:true,t:18})};
$('r3').onclick=()=>end('Ubho re! Pakdo ene!',true)}
const rp=roads.slice(0,7).flatMap(r=>r.p.slice(1).flatMap((b,j)=>[.2,.5,.8].map(k=>[r.p[j][0]+(b[0]-r.p[j][0])*k,r.p[j][1]+(b[1]-r.p[j][1])*k,seg(r.p[j],b).a]))).filter(q=>inside(q[0],q[1]));
const roadNear=(p,want)=>rp.reduce((m,q)=>{const d=Math.abs(Math.hypot(q[0]-p.x,q[1]-p.z)-want);return d<m[0]?[d,q]:m},[1e9,rp[0]])[1];
function chor(){const[x,z]=roadNear(pos(),25);thief=spare(x,z);if(!thief)return;thief.st='flee';bubble(thief,'Hehe, fafda maara!');say('Chor! Aunty na fafda lai bhaagyo. Pakdo!')}
function dispatch(p){const[x,z]=roadNear(p,28);if(!cop){cop=vehicle('car',x/.8+320,z/.8+205,0);const white=gloss(0xf4f4f4);cop.g.traverse(o=>{if(o.material===paint)o.material=white});for(const[sx,c]of[[-.3,0xff0000],[.3,0x0044ff]])box(.5,.18,.3,M(c,{emissive:c}),sx,1.05,-.1,cop.g);blob(cop.g,3,5.2,-.7);sign('POLICE',0,2,0,3,cop.g)}
cop.body.position.set(x,1,z);cop.body.quaternion.setFromEuler(0,Math.atan2(p.x-x,p.z-z),0);cop.body.velocity.set(0,0,0);cop.body.aabbNeedsUpdate=true}
function police(dt,p){const drivew=(force,brake,steer)=>{for(let i=0;i<4;i++){cop.v.applyEngineForce(i>1?force:0,i);cop.v.setBrake(brake,i)}cop.v.setSteeringValue(steer,0);cop.v.setSteeringValue(steer,1)};
if(cop&&cop===drive){cop=null;wantedUp(2);return say('Police ni gaadi chori?! 😳')}
if(heat<1){if(cop)drivew(0,6,0);return}if(!cop)dispatch(p);
const b=cop.body,f=b.quaternion.vmult(new C.Vec3(0,0,1)),dx=p.x-b.position.x,dz=p.z-b.position.z,d=Math.hypot(dx,dz),e=Math.atan2(dx,dz)-Math.atan2(f.x,f.z),v=b.velocity.dot(f);
drivew(d>5&&v<8+heat*2?-600:0,d>5?0:8,Math.max(-.55,Math.min(.55,Math.atan2(Math.sin(e),Math.cos(e)))));
stuck=d>8&&Math.abs(v)<1?stuck+dt:0;if(stuck>2.5){stuck=0;dispatch(p)}
lose=d>40?lose+dt:0;if(lose>7){lose=0;wantedUp(-1.5);say('Police thaki gayi 😮‍💨')}
bustT=d<6&&(drive?Math.abs(sp):Math.hypot(pb.velocity.x,pb.velocity.z))<3?bustT+dt:Math.min(0,bustT+dt);
if(bustT>1.5&&!panelOpen()){bustT=-6;open(`<h3>👮 Busted!</h3><p>“Licence batavo! Aa shu tamasho che?”</p><button id="b0">Pay challan ₹200</button><button id="b1">Offer chai-paani ₹100</button><button id="b2">Run!</button>`);
$('b0').onclick=()=>{money(-200);heat=0;close();say('Challan bharyu. Have sidha raho.')};
$('b1').onclick=()=>{close();money(-100);if(R()<.5){heat=0;say('Saheb khush ☕')}else{wantedUp(2);say('Laanch?! Have to andar!')}};
$('b2').onclick=close}}
function crime(dt,p){punchT-=dt;hp=Math.min(100,hp+dt*1.5);
const vel=drive&&drive.body.velocity,s=vel?Math.hypot(vel.x,vel.z):0;
if(s>3.5)for(const h of targets())if(Math.hypot(h.x-p.x,h.z-p.z)<2.3){knock(h,vel.x/s,vel.z/s,s*.7,true);shake=.5}
for(const a of actors){if(a.st=='off')continue;const g=a.g.position,dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz)||1;
if(a.bub&&(a.bt-=dt)<0){a.g.remove(a.bub);a.bub=null}
if(a.st=='down'){const b=a.b,o=b.quaternion.vmult(new C.Vec3(0,-.85,0));a.g.quaternion.copy(b.quaternion);g.set(b.position.x+o.x,b.position.y+o.y,b.position.z+o.z);
if((a.t-=dt)<0){world.remove(b);a.g.rotation.set(0,0,0);g.y=0;if(a.meek){a.meek=false;a.st='back'}else{a.st='rage';a.t=18;bubble(a,pick(ang))}}continue}
let tx=0,tz=0,go=0;
if(a.st=='rage'){a.t-=dt;a.cool=(a.cool||0)-dt;if(d>(a.driver?60:35)||a.t<0){a.st='back';continue}if(a.driver){if(!a.bub&&R()<dt)bubble(a,'Ubho re, chor!');if(drive&&a.t<22&&d<3.5&&Math.abs(sp)<2){exit();say('Driver e bahar kheencho! 😤')}}
if(d>1.7){tx=dx/d;tz=dz/d;go=a.driver?7:5}else if(!drive&&!panelOpen()){if(!a.asked)confront(a);else if(a.fight&&a.cool<=0){a.cool=1.5;hp-=6;snd(140,.1);bubble(a,'🩴 Le! Le!')}}}
else if(a.st=='flee'){tx=-dx/d;tz=-dz/d;go=d<25?6.5:2;setWay([g.x,g.z]);if(d>80){a.st='back';thief=null;noBeam();say('Chor bhaagi gayo!')}}
else if(a.st=='back'){const[mx2,mz2]=a.home||(a.w?[a.w.x,a.w.z]:[g.x,g.z]),m=Math.hypot(mx2-g.x,mz2-g.z);
if(m<1||(!a.home&&d>40)){a.hits=0;if(a.home)a.st='idle';else{a.st='off';a.g.visible=false;if(a.w)a.w.out=false}continue}tx=(mx2-g.x)/m;tz=(mz2-g.z)/m;go=2.5}
if(go){g.x+=tx*go*dt;g.z+=tz*go*dt;a.g.rotation.y=Math.atan2(tx,tz)}
a.g.legs.forEach((l,i)=>l.rotation.x=go?Math.sin(performance.now()*.012+i*Math.PI)*.7:0)}
if(hp<=0){boss.on=false;boss.g.visible=false;hp=100;heat=0;money(-50);actors.forEach(a=>{if(a.st=='rage')a.st='back'});tp(marks[1].go);say('Hospital! ₹50 bill. Chappal bhaari hati 🩴')}
chaos(dt,p);police(dt,p);$('hud').textContent='❤ '+Math.max(0,hp|0)+'  '+'★'.repeat(Math.ceil(heat))+(boss.on?'  👵 '+'▮'.repeat(Math.ceil(boss.hp/10)):'')}
// chaos: carjacking, dents, stalls, boss
const smoke=[],flying=[];let smokeT=0;
const smokeMat=new T.SpriteMaterial({map:bm.map,transparent:true,depthWrite:false});
const boss={on:false,hp:100,cool:0,inv:0,thr:2,g:human('#e91e63')};boss.g.scale.setScalar(1.6);boss.g.visible=false;ball(.12,0x17100c,0,1.85,-.15,boss.g);blob(boss.g,1.2,1.2,.07);sign('👵 Chappal Aunty',0,2.35,0,3,boss.g);
function startBoss(){if(boss.on)return;const[x,z]=roadNear(pos(),18);boss.g.position.set(x,0,z);boss.g.visible=true;Object.assign(boss,{on:true,hp:100,rage:false,cool:1,thr:2});bubble(boss,'Kon chhe e tofani?!');say('Chappal Aunty aavi gai! Lado ya bhaago!')}
function hurtBoss(n){if(boss.inv>0)return;boss.inv=.6;boss.hp-=n;snd(70,.2);bubble(boss,pick(['Ayyo!','Mari saree!','Bas etlu j?']));if(boss.hp<=50&&!boss.rage){boss.rage=true;bubble(boss,'Have velan kaadhyu!')}if(boss.hp<=0){boss.on=false;boss.g.visible=false;hp=100;heat=0;money(1000);say('Aunty haari gai! ₹1000 ane laddoo 🍬')}}
function hijack(){const p=pb.position;let c,best=4.8;for(const q of traffic){const d=Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z);if(d<best){best=d;c=q}}if(!c)return false;
traffic.splice(traffic.indexOf(c),1);scene.remove(c.g);world.remove(c.body);const{x,z}=c.g.position,o=vehicle(c.type,x/.8+320,z/.8+205,c.g.rotation.y);blob(o.g,...{car:[3,5.2],rick:[2.4,3.8],scoot:[1.4,2.4]}[c.type],-.7);o.g.position.set(x,.77,z);drive=o;world.remove(pb);
const a=spare(x+3,z);if(a){Object.assign(a,{st:'rage',fight:true,driver:true,t:25});bubble(a,'Mari gaadi! Chor! Pakdo!')}wantedUp(1);return true}
function bump(o,e){const v=Math.abs(e.contact.getImpactVelocityAlongNormal()),m=e.body.mass;if(v<6||e.body===gp||(m>0&&m<20)||o.hit>t)return;o.hit=t+.4;o.dmg=(o.dmg||0)+1;if(o.dmg<6)o.force*=.93;
const c=e.contact,pt=c.bi===o.body?c.bi.position.vadd(c.ri):c.bj.position.vadd(c.rj),at=o.g.worldToLocal(new T.Vector3(pt.x,pt.y,pt.z)),k0=Math.min(.9,v/18),q=new T.Vector3();snd(55,.15);
o.g.traverse(n=>{if(!n.isMesh||!(n.geometry.type=='ExtrudeGeometry'||n.userData.own))return;if(!n.userData.own){n.geometry=new T.BufferGeometry().copy(n.geometry);n.userData.own=1}const a=n.geometry.attributes.position;for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i);const k=(1-q.distanceTo(at)/1.5)*k0;if(k>0)a.setXYZ(i,q.x*(1-k*.4),q.y-k*.12,q.z*(1-k*.2))}a.needsUpdate=true;n.geometry.computeVertexNormals()});if(o===drive&&o.dmg==3)say('Gaadi khatara thai gai! 💨')}
function smash(l,v){l.broken=true;const w=new T.Vector3(),r=new T.Quaternion();[...l.children].forEach(m=>{if(!m.isMesh)return;m.getWorldPosition(w);m.getWorldQuaternion(r);scene.add(m);m.position.copy(w);m.quaternion.copy(r);const b=new C.Body({mass:.6,shape:m.geometry===BG?new C.Box(new C.Vec3(m.scale.x/2,m.scale.y/2,m.scale.z/2)):new C.Sphere(.18)});b.position.set(w.x,w.y,w.z);b.quaternion.set(r.x,r.y,r.z,r.w);b.velocity.set(v.x*.6+(R()-.5)*7,3+R()*5,v.z*.6+(R()-.5)*7);b.aabbNeedsUpdate=true;world.addBody(b);props.push([m,b])});snd(60,.3);wantedUp(.5);
const a=spare(l.position.x+2.5,l.position.z);if(a){Object.assign(a,{st:'rage',fight:true,t:18});bubble(a,'Mari lari todi! Paisa kaadh!')}}
function chaos(dt,p){
if(drive&&drive.dmg>2&&(smokeT-=dt)<0){smokeT=.15;const s=new T.Sprite(smokeMat.clone());s.position.copy(drive.g.position);s.position.y+=.8;scene.add(s);smoke.push({s,t:0})}
for(let i=smoke.length;i--;){const q=smoke[i];q.t+=dt;q.s.position.y+=dt*1.5;q.s.scale.setScalar(.6+q.t*2);q.s.material.opacity=.6*(1-q.t/1.5);if(q.t>1.5){scene.remove(q.s);q.s.material.dispose();smoke.splice(i,1)}}
if(drive&&Math.abs(sp)>3)for(const l of laris)if(!l.broken&&Math.hypot(l.position.x-p.x,l.position.z-p.z)<2.6)smash(l,drive.body.velocity);
for(let i=flying.length;i--;){const c=flying[i],m=c.m.position;c.t+=dt;c.vy-=24*dt;m.x+=c.vx*dt;m.y+=c.vy*dt;m.z+=c.vz*dt;c.m.rotation.x+=dt*14;const hit=m.y<2.2&&Math.hypot(m.x-p.x,m.z-p.z)<(drive?1.8:.9);if(hit){if(!drive)hp-=8;snd(170,.08);say('🩴 Chappal!')}if(hit||m.y<0||c.t>3){scene.remove(c.m);flying.splice(i,1)}}
if(!boss.on)return;const g=boss.g.position,dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz)||1,moving=d>2.2;boss.inv-=dt;boss.cool-=dt;if(boss.bub&&(boss.bt-=dt)<0){boss.g.remove(boss.bub);boss.bub=null}
if(d>70){boss.on=false;boss.g.visible=false;return say('Aunty: ghare aavje, joi laish!')}
if(moving){const s=(boss.rage?6:4.2)*dt;g.x+=dx/d*s;g.z+=dz/d*s}boss.g.rotation.y=Math.atan2(dx,dz);boss.g.legs.forEach((l,i)=>l.rotation.x=moving?Math.sin(t*9+i*Math.PI)*.7:i==2&&boss.cool>1?-2:0);
if(d<2.6&&boss.cool<=0){boss.cool=1.5;if(!drive){hp-=14;snd(130,.15);bubble(boss,'🩴 Thapaaak!');pb.position.x+=dx/d*1.5;pb.position.z+=dz/d*1.5}else if(Math.abs(sp)<3){exit();say('Aunty e bahar kadhyo!')}}
if(d>4&&d<28&&(boss.thr-=dt)<0){boss.thr=boss.rage?.9:1.8;const T1=d/18;flying.push({m:box(.2,.07,.42,0x8a4b2a,g.x,2.6,g.z),vx:dx/T1,vz:dz/T1,vy:-1.6/T1+12*T1,t:0})}}
