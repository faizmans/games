const SAVE=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('tpd_save'))||{}}catch(e){}s.stars=s.stars||{};s.up=Object.assign({boots:0,jet:0,shield:0,magnet:0},s.up);s.ach=s.ach||{};s.cnt=s.cnt||{};s.set=s.set||{};s.wallet=s.wallet||0;s.own=s.own||{};s.out=Object.assign({hat:'cap',scarf:'gold',trail:'dust'},s.out);return s;})();
function save(){try{localStorage.setItem('tpd_save',JSON.stringify(SAVE))}catch(e){}}
const strip=s=>String(s).replace(/[\u{1F000}-\u{1FFFF}\u{2B50}\u{26A1}\u{2604}\u{2620}\u{26C8}\u{2699}\u{23F8}\u{FE0F}]/gu,'').replace(/ {2,}/g,' ').trim();
function setH(id,h){const e=document.getElementById(id);if(e._h!==h){e._h=h;e.innerHTML=h;}}
function mkMap(){const t=new THREE.DataTexture(new Uint8Array([70,150,255]),3,1,THREE.LuminanceFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;}
const toonMap=mkMap();
const R=18,G=16,VMAX=8.5,CC=Math.cos(1.7/R),$=id=>document.getElementById(id);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a);
const ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a.dot(b))));
const tangentOf=(v,n)=>v.addScaledVector(n,-v.dot(n));
function randDir(){const u=rnd(-1,1),t=rnd(0,6.2832),s=Math.sqrt(1-u*u);return V(s*Math.cos(t),u,s*Math.sin(t));}
function randTan(p){return tangentOf(randDir(),p).normalize();}
const _m=new THREE.Matrix4(),_r=V(),_f=V(),_a=V(),_b=V(),_c=V(),_t=V();
function orient(o,up,fwd){_r.crossVectors(fwd,up).normalize();_f.crossVectors(up,_r);_m.makeBasis(_r,up,_f.negate());o.quaternion.setFromRotationMatrix(_m);}
const signedAng=(a,b,n)=>Math.atan2(_t.crossVectors(a,b).dot(n),a.dot(b));
let AC;function beep(f,d=.1,t='square',v=.05){try{if(SAVE.set.mute)return;AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}

/* ---------- scene ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(SAVE.set.low?1:Math.min(devicePixelRatio,2));$('c').appendChild(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(65,1,.1,600);
const hemi=new THREE.HemisphereLight(0xffffff,0x335533,.6),sun=new THREE.DirectionalLight(0xffffff,1);
scene.add(hemi,sun);
const sunBall=new THREE.Mesh(new THREE.SphereGeometry(7,16,12),new THREE.MeshBasicMaterial({color:0xffe27a}));scene.add(sunBall);
const planet=new THREE.Mesh(new THREE.SphereGeometry(R,64,48),new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonMap}));scene.add(planet);
{const pa=planet.geometry.attributes.position,cols=[];for(let i=0;i<pa.count;i++){const n=Math.sin(pa.getX(i)*.5)*Math.sin(pa.getY(i)*.5+1)*Math.sin(pa.getZ(i)*.5+2);cols.push(.25+.08*n,.72+.12*n,.3+.05*n);}
planet.geometry.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));}
const noiseArr=[];{const pa=planet.geometry.attributes.position;for(let i=0;i<pa.count;i++)noiseArr.push(Math.sin(pa.getX(i)*.5)*Math.sin(pa.getY(i)*.5+1)*Math.sin(pa.getZ(i)*.5+2));}
function paint(g){const ca=planet.geometry.attributes.color;for(let i=0;i<ca.count;i++){const n=noiseArr[i];ca.setXYZ(i,g[0]*(1+.3*n),g[1]*(1+.17*n),g[2]*(1+.15*n));}ca.needsUpdate=true;}
const starPos=[];for(let i=0;i<500;i++){const d=randDir().multiplyScalar(300);starPos.push(d.x,d.y,d.z);}
const starMat=new THREE.PointsMaterial({color:0xffffff,size:1.6,transparent:true,opacity:0});
scene.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(starPos,3)),starMat));
const world=new THREE.Group();scene.add(world);

/* player */
const mat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:toonMap});
const player=new THREE.Group();
const mk=(g,c,x,y,z)=>{const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);player.add(m);return m;};
const body=mk(new THREE.CylinderGeometry(.42,.5,1,12),0x2f6fdb,0,1,0);
mk(new THREE.SphereGeometry(.4,16,12),0xffd2a8,0,1.85,0);
const capM=mk(new THREE.SphereGeometry(.43,16,8,0,6.283,0,1.57),0xe53935,0,1.9,0);
const visM=mk(new THREE.BoxGeometry(.5,.06,.3),0xe53935,0,1.88,-.4);
mk(new THREE.BoxGeometry(.7,.6,.35),0xc99a52,0,1.1,.5);
const lg=new THREE.BoxGeometry(.22,.6,.25);lg.translate(0,-.3,0);
const legL=mk(lg,0x222a44,-.18,.6,0),legR=mk(lg,0x222a44,.18,.6,0);
const ag=new THREE.BoxGeometry(.16,.55,.16);ag.translate(0,-.27,0);
const armL=mk(ag,0x2f6fdb,-.55,1.45,0),armR=mk(ag,0x2f6fdb,.55,1.45,0);
[armL,armR].forEach(a=>{const h=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),mat(0xffd2a8));h.position.y=-.58;a.add(h);});
{const l=new THREE.Mesh(new THREE.BoxGeometry(.22,.03,.3),mat(0xffffff));l.position.set(0,-.6,-.12);armR.add(l);}
[legL,legR].forEach(l=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.26,.14,.36),mat(0x4a2c17));b.position.set(0,-.58,-.05);l.add(b);});
mk(new THREE.SphereGeometry(.045,6,4),0x111111,-.13,1.9,-.37);mk(new THREE.SphereGeometry(.045,6,4),0x111111,.13,1.9,-.37);
const scarfM=mk(new THREE.TorusGeometry(.3,.07,8,16).rotateX(Math.PI/2),0xffc107,0,1.5,0);
const scarfTail=mk(new THREE.BoxGeometry(.18,.04,.9),0xd6402b,0,1.45,.65);scarfTail.visible=false;
const hatG=new THREE.Group();player.add(hatG);
const canopy=new THREE.Group();{const cm=mat(0xd6402b);cm.side=THREE.DoubleSide;const cone=new THREE.Mesh(new THREE.ConeGeometry(1.5,.7,10,1,true),cm);cone.position.y=3.3;canopy.add(cone);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.8,6),mat(0x444444));pole.position.y=2.4;canopy.add(pole);canopy.userData.o=0;canopy.visible=false;player.add(canopy);}
const vSk=new THREE.Group(),vBk=new THREE.Group(),vSl=new THREE.Group();player.add(vSk,vBk,vSl);
{const B=(g,geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m;};
 B(vSk,new THREE.BoxGeometry(.5,.07,1.5),0x2d5fd4,0,.12,0);for(const z of[-.5,.5])for(const x of[-.2,.2])B(vSk,new THREE.CylinderGeometry(.1,.1,.08,8).rotateZ(Math.PI/2),0xf4ead2,x,.06,z);
 for(const z of[-.7,.7])B(vBk,new THREE.TorusGeometry(.38,.06,8,16).rotateY(Math.PI/2),0x222222,0,.38,z);B(vBk,new THREE.BoxGeometry(.08,.08,1.4),0xd6402b,0,.6,0);B(vBk,new THREE.BoxGeometry(.6,.06,.06),0x444444,0,.95,-.6);
 B(vSl,new THREE.BoxGeometry(.9,.5,2.1),0xd6402b,0,.35,0);const nose=B(vSl,new THREE.ConeGeometry(.45,.8,10),0xf4ead2,0,.35,-1.4);nose.rotation.x=-Math.PI/2;for(const x of[-.5,.5])B(vSl,new THREE.BoxGeometry(.08,.06,2.2),0x888888,x,.06,0);
 const fl=B(vSl,new THREE.ConeGeometry(.3,1,8),0xffa02a,0,.35,1.5);fl.rotation.x=Math.PI/2;vSl.userData.fl=fl;vSk.visible=vBk.visible=vSl.visible=false;}
const fire=[];for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.45,10,8),new THREE.MeshBasicMaterial({color:0xff6a00}));m.visible=false;scene.add(m);fire.push({m,v:V(),life:0});}
const clouds=new THREE.Group();{const cm=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.85,roughness:1,emissive:0x555555});for(let i=0;i<14;i++){const g=new THREE.Group();for(let k=0;k<5;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(rnd(2,3.5),8,6),cm);s.position.set(rnd(-3,3),rnd(-.5,.8),rnd(-2,2));g.add(s);}g.position.copy(randDir()).multiplyScalar(R+rnd(11,18));g.lookAt(0,0,0);clouds.add(g);}}scene.add(clouds);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(R*1.13,32,24),new THREE.MeshBasicMaterial({color:0x8fd0ff,transparent:true,opacity:.22,side:THREE.BackSide,depthWrite:false})));
document.body.classList.toggle('lefty',!!SAVE.set.left);
const moon=new THREE.Mesh(new THREE.SphereGeometry(8,16,12),new THREE.MeshBasicMaterial({color:0xdde6ff}));moon.visible=false;scene.add(moon);
const ffMat=new THREE.PointsMaterial({color:0xfff27a,size:.45,transparent:true,opacity:0,depthWrite:false});{const a=[];for(let i=0;i<70;i++){const p=randDir().multiplyScalar(R+rnd(.6,2.2));a.push(p.x,p.y,p.z);}scene.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(a,3)),ffMat));}
const trailM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6}),trail=[],trailH=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.2,6,4),trailM);scene.add(m);trail.push(m);}
const strikes=[];for(let i=0;i<8;i++){const ring=new THREE.Mesh(new THREE.SphereGeometry(R+.07,16,3,0,6.2832,0,2.4/R),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.45,depthWrite:false})),rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.9),new THREE.MeshBasicMaterial({color:0xff7a1a})),bolt=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,60,6),new THREE.MeshBasicMaterial({color:0xfffbd0}));[ring,rock,bolt].forEach(m=>{m.visible=false;scene.add(m);});strikes.push({ring,rock,bolt,c:V(),t:0,kind:0});}
scene.add(player);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.7,16).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}));scene.add(shadow);

/* confetti (real ballistic motion toward planet centre) */
const conf=[];for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.25,.25,.05),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(Math.random(),1,.6)}));m.visible=false;scene.add(m);conf.push({m,v:V(),life:0});}
function burst(p){conf.forEach(c=>{c.m.visible=true;c.life=rnd(1.2,2);c.m.position.copy(p).multiplyScalar(R+2);c.v.copy(p).multiplyScalar(rnd(7,14)).addScaledVector(randTan(p),rnd(0,5));});}

/* ---------- game state ---------- */
let state='menu',level=1,houses=[],lavas=[],winds=[],obst=[],coinsL=[],pads=[],ices=[],sheepL=[],wolves=[],flyers=[],trees=[],bodies=[],inp={x:0,y:0},best=0;
try{best=+localStorage.getItem('tpd_best')||0}catch(e){}
let life=0;try{life=+localStorage.getItem('tpd_life')||0}catch(e){}
let maxL=1;try{maxL=+localStorage.getItem('tpd_max')||1}catch(e){}const cp=()=>Math.max(1,Math.floor((maxL-1)/5)*5+1);
const ranks=['Rookie Runner','Parcel Pro','Mail Hero','Galaxy Courier','Legend of the Tiny Worlds'];const rk=()=>Math.min(ranks.length-1,Math.floor(life/12));
const rankHTML=()=>{const r=rk(),p=r>=ranks.length-1?100:(life%12)/12*100;return '<p class="rk">'+ranks[r]+' &middot; '+life+' stars</p><div class="bar" style="height:10px;margin:4px auto 10px;max-width:240px"><i style="width:'+p+'%"></i></div>';};
const S={pos:V(0,1,0),vel:V(),head:V(0,0,-1),cam:V(0,0,-1),h:0,vh:0,jump:0,squash:0,inv:0,time:60,maxT:60,score:0,combo:0,sinceLast:99,walk:0,coins:0,boost:0,stars:0,lvCoins:0};
const cfg=L=>{const h=Math.min(3+Math.floor(L/3),12);return{houses:h,lava:L>=2?Math.min(Math.round(1+L*.45),22):0,wind:L>=3?Math.min(1+Math.floor(L/8),8):0,moving:L>=4?Math.min(h,Math.floor((L-2)/2.5)):0,ice:L>=8?Math.min(2+Math.floor((L-8)/6),10):0,wolves:L>=12?Math.min(1+Math.floor((L-12)/8),9):0,dragons:L>=5?Math.min(1+Math.floor((L-5)/10)+(L%10===0?2:0),8):0,time:Math.round(18+h*Math.max(5.2,11.5-L*.07))};};

function hit(d,sec,msg){if(blocked())return;fragBreak();S.shk=.4;S.inv=1.5;S.time-=sec;S.combo=0;if(d.lengthSq()<1e-8)d=randTan(S.pos);S.vel.copy(d).normalize().multiplyScalar(10);S.vh=6;toast(msg);beep(160,.3,'sawtooth');try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}}
function moveC(c,dt,spd){c.t-=dt;if(c.t<=0){c.t=rnd(2,6);c.axis=randTan(c.p);}c.p.applyAxisAngle(c.axis,spd*dt/R);}
function shoot(dr,off=0){const f=fire.find(x=>x.life<=0);if(!f)return;const o=_b.copy(dr.d).multiplyScalar(R+dr.alt),tg=_c.copy(S.pos).multiplyScalar(R+1).addScaledVector(S.vel,.9),tf=o.distanceTo(tg)/18;if(off)tg.addScaledVector(_t.crossVectors(S.cam,S.pos),off);tg.addScaledVector(S.pos,.5*G*tf*tf);f.m.position.copy(o);f.v.copy(tg).sub(o).divideScalar(tf);f.life=4;f.m.visible=true;beep(260,.25,'sawtooth');}
function bx(g,geo,c,x,y,z,s){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);if(s)m.scale.set(s[0],s[1],s[2]);g.add(m);return m;}
function mkSheep(){const g=new THREE.Group();bx(g,new THREE.SphereGeometry(.5,10,8),0xf4f4f0,0,.7,0,[1,.85,1.3]);bx(g,new THREE.SphereGeometry(.22,8,6),0x333333,0,.85,-.7);for(const x of[-.22,.22])for(const z of[-.35,.35])bx(g,new THREE.BoxGeometry(.1,.4,.1),0x333333,x,.2,z);return g;}
function mkWolf(){const g=new THREE.Group(),gr=0x6f747d,dk=0x555a62;bx(g,new THREE.SphereGeometry(.5,10,8),gr,0,.75,0,[.8,.8,1.7]);bx(g,new THREE.SphereGeometry(.28,8,6),gr,0,.95,-.95);bx(g,new THREE.ConeGeometry(.12,.35,6),dk,0,.9,-1.3).rotation.x=-Math.PI/2;for(const x of[-.12,.12])bx(g,new THREE.SphereGeometry(.05,6,4),0xff2200,x,1.05,-1.15);for(const x of[-.15,.15])bx(g,new THREE.ConeGeometry(.1,.3,4),dk,x,1.25,-.9);bx(g,new THREE.BoxGeometry(.12,.12,.8),dk,0,.9,.95).rotation.x=.5;for(const x of[-.22,.22])for(const z of[-.55,.55])bx(g,new THREE.BoxGeometry(.13,.5,.13),0x4a4e55,x,.25,z);return g;}
function mkDragon(col){const g=new THREE.Group();bx(g,new THREE.SphereGeometry(.9,12,10),col,0,0,0,[1,.85,2.1]);bx(g,new THREE.SphereGeometry(.5,10,8),col,0,.5,-2.2);for(const x of[-.25,.25])bx(g,new THREE.ConeGeometry(.12,.5,6),0xf5e6c8,x,1,-2.2);bx(g,new THREE.ConeGeometry(.5,3.2,8),col,0,0,3.3).rotation.x=Math.PI/2;for(const x of[-.22,.22])bx(g,new THREE.SphereGeometry(.09,6,6),0xffee00,x,.7,-2.55);
 const wg=new THREE.BoxGeometry(3.4,.08,1.8);wg.translate(1.7,0,0);const W=s=>{const p=new THREE.Group();p.position.set(s*.5,.5,0);p.scale.x=s;p.add(new THREE.Mesh(wg,mat(0x5a1a7a)));g.add(p);return p;};g.userData={wl:W(-1),wr:W(1)};return g;}
const ACH={dodge:['Dragon Dodger','Survive 10 fireballs'],ice:['Ice Skater','Slide on ice for 60 seconds'],nolava:['Lava Walker','Clear a level with 3+ lava patches and no burns'],star3:['Perfectionist','Earn 3 stars on a planet'],combo:['Combo King','Reach a x5 combo'],pizza:['Hot Delivery','Deliver a hot pizza in time'],gold:['Golden Touch','Deliver a golden parcel'],boss:['Dragon Slayer','Defeat a boss dragon'],rich:['Coin Hoarder','Collect 200 coins'],l10:['Rising Star','Unlock level 10'],l30:['Veteran','Unlock level 30'],l60:['Legend Zone','Unlock level 61'],dog:['Good Boy','Let the dog dig up 5 coin stashes'],shield:['Lucky Break','Block a hit with a shield'],timber:['Lumberjack','Fell 10 trees'],glide:['Sky Postie','Glide for 30 seconds in total'],twist:['Twister Ride','Get thrown by a tornado']};
function ach(id){if(SAVE.ach[id])return;SAVE.ach[id]=1;save();toast('🏆 '+ACH[id][0]+'!\n'+ACH[id][1]);beep(1000,.2,'triangle');}
function winAch(st){if(st>=3)ach('star3');if(S.lava3&&!S.burnL)ach('nolava');if(S.bdead)ach('boss');if(maxL>=10)ach('l10');if(maxL>=30)ach('l30');if(maxL>=61)ach('l60');if((SAVE.cnt.coins||0)>=200)ach('rich');}
function blocked(){if(S.shield>0){S.shield--;S.inv=1.2;toast('🛡️ Shield blocked it!');beep(900,.15,'triangle');ach('shield');return true;}return false;}
function fragBreak(){houses.forEach(h=>{if(h.type==='frag'&&!h.done&&!h.broken){h.broken=true;toast('💔 Fragile parcel broke!');}});}
function tipFor(h){if(h.type==='pizza'){if(S.el<20){S.time+=10;S.maxT+=10;S.tip='🍕 Hot pizza tip +300 & +10s';ach('pizza');return 300;}S.tip='🍕 The pizza went cold...';return 0;}if(h.type==='frag'){if(!h.broken){S.tip='🔮 Perfect condition +200';return 200;}S.tip='💔 Broken parcel, no tip';return 0;}if(h.type==='gold')S.tip='🌟 Golden parcel x5!';return 0;}
function ring(d){for(let i=0;i<8;i++){const f=fire.find(x=>x.life<=0);if(!f)break;f.m.position.copy(d.d).multiplyScalar(R+d.alt);_c.copy(d.axis).applyAxisAngle(d.d,i*Math.PI/4);f.v.copy(_c).multiplyScalar(11);f.life=4;f.m.visible=true;}}
function bossAI(d,dt){
 if(d.mode==='fly'){d.alt+=(13-d.alt)*Math.min(1,dt*2);d.t-=dt;if(d.t<.7&&!d.tel){d.tel=1;beep(180,.5,'sawtooth');}
  if(d.t<=0){d.t=2.6;d.tel=0;d.pat=(d.pat+1)%3;if(d.pat===0)[-7,0,7].forEach(o=>shoot(d,o));else if(d.pat===1)ring(d);else{d.rapid=4;d.rt=0;}
   if(++d.n%3===0){d.mode='dive';d.pt=5.5;d.w*=.3;toast('💥 Boss stunned! Jump on its glowing belly!');}}
  if(d.rapid>0){d.rt-=dt;if(d.rt<=0){d.rt=.28;d.rapid--;shoot(d,0);}}}
 else{d.alt+=(3.2-d.alt)*Math.min(1,dt*2);d.pt-=dt;if(d.pt<=0){d.mode='fly';d.w/=.3;d.t=1.5;}
  if(S.stomp<=0&&S.vh<0&&S.h>.8&&S.h<5.5&&ang(S.pos,d.d)*R<4.2){S.stomp=.8;S.vh=10;d.hp--;S.score+=150;burst(d.d.clone());beep(300,.2);toast('🐉 Hit! '+Math.max(0,d.hp)+' left');if(d.hp<=0){S.score+=1000;S.bdead=1;win();}}}}
const MN=[0,3,7,10,12,10,7,3];let mi=0,mt=0;
function music(dt){if(SAVE.set.mute)return;try{AC=AC||new AudioContext();if(AC.state==='suspended')AC.resume();}catch(e){return;}mt-=dt;if(mt>0)return;const fr=Math.max(0,Math.min(1,S.time/S.maxT));mt=.16+.3*fr;beep(220*2**(MN[mi%8]/12)*(S.time<15?1.12:1),.14,'triangle',.025);if(mi%4===0)beep(110*2**(MN[(mi>>2)%8]/12),.3,'sine',.04);mi++;}
let dog=null,hid=[];
function mkDog(){const g=new THREE.Group(),b=0xb5733a;bx(g,new THREE.SphereGeometry(.35,10,8),b,0,.5,0,[.8,.8,1.5]);bx(g,new THREE.SphereGeometry(.22,8,6),b,0,.75,-.55);bx(g,new THREE.SphereGeometry(.07,6,4),0x222222,0,.72,-.76);for(const x of[-.14,.14])bx(g,new THREE.ConeGeometry(.08,.2,4),0x7a4a22,x,.95,-.5);bx(g,new THREE.BoxGeometry(.07,.07,.4),b,0,.75,.55).rotation.x=-.7;for(const x of[-.13,.13])for(const z of[-.3,.3])bx(g,new THREE.BoxGeometry(.09,.3,.09),0x7a4a22,x,.15,z);return g;}
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_e=new THREE.Euler(),_v3=new THREE.Vector3();
function slide(arr,p,dir,dist){const ax=_v3.crossVectors(p,dir).normalize().clone();arr.forEach(v=>v.applyAxisAngle(ax,dist/R));}
function mkBody(p,r){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(r),mat(new THREE.Color().setHSL(rnd(.04,.12),.1,rnd(.34,.52))));const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(0,3),rnd(0,3),rnd(0,3)));m.quaternion.copy(q);world.add(m);bodies.push({p:p.clone(),v:V(),r,m:r*r*r*5+.2,h:0,vh:0,q,mesh:m,dead:false});}
function treeHit(tr,E,d){if(tr.fall)return false;_t.copy(d).applyQuaternion(_q.copy(tr.q0).invert());const k=Math.sqrt(E)*.012;tr.wx+=_t.z*k;tr.wz-=_t.x*k;
 if(E>170*tr.sc){const n=Math.hypot(_t.x,_t.z)||1;tr.fall=.08;tr.fw=.6;tr.fd={x:_t.x/n,z:_t.z/n};S.score+=20;SAVE.cnt.trees=(SAVE.cnt.trees||0)+1;if(SAVE.cnt.trees>=10)ach('timber');S.tf=(S.tf||0)+1;clearTimeout(S.tft);S.tft=setTimeout(()=>{S.tf=0},3000);if(S.tf===3){S.score+=100;toast('STRIKE! 3 trees down');}else toast('Timber!');beep(140,.2,'sawtooth',.06);burst(tr.p.clone());return true;}
 if(E>20)beep(300+Math.random()*80,.05,'triangle',.03);return false;}
function wob(h,E,d){_t.copy(d).applyQuaternion(_q.copy(h.g.quaternion).invert());const k=Math.sqrt(E)*.004;h.wx+=_t.z*k;h.wz-=_t.x*k;if(E>40)beep(120,.12,'square',.04);return false;}
function blast(pos,rad,pw){for(const b of bodies){if(b.dead)continue;const d=ang(b.p,pos)*R;if(d>=rad)continue;const k=1-d/rad,dir=tangentOf(pos.clone().negate(),b.p).normalize();b.v.addScaledVector(dir,pw*k/Math.sqrt(b.m));b.vh=Math.max(b.vh,3*k);}
 for(const tr of trees){if(tr.fall)continue;const d=ang(tr.p,pos)*R;if(d>=rad*.5)continue;treeHit(tr,300*(1-d/(rad*.5)),tangentOf(pos.clone().negate(),tr.p).normalize());}
 for(const h of houses){const d=ang(h.p,pos)*R;if(d<rad+2)wob(h,200*(1-d/(rad+2)),tangentOf(pos.clone().negate(),h.p).normalize());}}
function stepBody(b,dt){b.cool=(b.cool||0)-dt;twist(b,b.p,b.v,dt,b.m);const air=b.h>0||b.vh>0;
 if(!air)b.v.multiplyScalar(Math.exp(-(ices.some(i=>b.p.dot(i.c)>i.cos)?.12:.9+b.r*.2)*dt));
 for(const w of winds)if(b.p.dot(w.c)>w.cos){_c.crossVectors(w.axis,b.p).normalize();b.v.addScaledVector(_c,28/b.m*dt);}
 if(air){b.vh-=G*dt;b.h+=b.vh*dt;if(b.h<=0){b.h=0;if(b.vh<-2.5){if(b.r>.55)beep(70,.15,'sawtooth',.05);b.vh=-b.vh*.38;b.v.multiplyScalar(.88);}else b.vh=0;}}
 const sp=b.v.length();
 if(sp>1e-3){_a.crossVectors(b.p,b.v).normalize();const th=sp*dt/(R+b.h);b.p.applyAxisAngle(_a,th);b.v.applyAxisAngle(_a,th);b.q.premultiply(_q.setFromAxisAngle(_a,sp*dt*(1/R+(b.h>0?0:1/(b.r*.8)))));b.p.normalize();tangentOf(b.v,b.p);}else b.v.set(0,0,0);
 if(b.h<.3)for(const l of lavas)if(b.p.dot(l.c)>l.cos){b.dead=true;b.mesh.visible=false;burst(b.p.clone());beep(220,.3,'sawtooth',.05);toast('Rock melted in lava');break;}}
function physics(dt){const P=S.pos,Vv=S.vel;
 for(const T of tornados){T.t-=dt;if(T.t<=0){T.t=rnd(3,7);T.axis=randTan(T.p);}T.p.applyAxisAngle(T.axis,T.spd*dt/R);}
 for(const s of sheepL){s.cool-=dt;twist(s,s.p,s.v,dt,s.m);const air=s.h>0||s.vh>0;if(air){s.vh-=G*dt;s.h+=s.vh*dt;if(s.h<=0){s.h=0;s.vh=s.vh<-3?-s.vh*.3:0;s.v.multiplyScalar(.5);}}
  const sp=s.v.length();if(sp>.05){_a.crossVectors(s.p,s.v).normalize();const th=sp*dt/R;s.p.applyAxisAngle(_a,th);s.v.applyAxisAngle(_a,th);s.p.normalize();tangentOf(s.v,s.p);if(!air)s.v.multiplyScalar(Math.exp(-3*dt));}}
 for(const tr of trees)if(tr.fall&&!tr.dead){tr.fw+=10*Math.sin(tr.fall)*dt;tr.fall+=tr.fw*dt;if(tr.fall>=1.5){tr.fall=1.5;tr.dead=true;beep(80,.25,'sawtooth',.06);}}
 for(const b of bodies)if(!b.dead)stepBody(b,dt);
 for(let i=0;i<bodies.length;i++){const a=bodies[i];if(a.dead)continue;for(let j=i+1;j<bodies.length;j++){const b=bodies[j];if(b.dead||a.p.dot(b.p)<.97)continue;const rr=(a.r+b.r)*.9,d=ang(a.p,b.p)*R;if(d>=rr||Math.abs(a.h-b.h)>rr)continue;
   const n=tangentOf(b.p.clone(),a.p).normalize(),na=n.clone().negate(),nb=tangentOf(a.p.clone().negate(),b.p).normalize(),vr=b.v.clone().sub(a.v).dot(n);
   if(vr<0){const jj=-1.35*vr/(1/a.m+1/b.m);a.v.addScaledVector(n,-jj/a.m);b.v.addScaledVector(n,jj/b.m);if(jj>1.5)beep(120+jj*5,.06,'triangle',.04);}
   const ov=rr-d,sa=ov*b.m/(a.m+b.m);slide([a.p,a.v],a.p,na,sa);slide([b.p,b.v],b.p,nb,ov-sa);a.p.normalize();b.p.normalize();}}
 for(const b of bodies){if(b.dead)continue;for(const o of obst){if(o.tree&&o.tree.fall)continue;if(b.p.dot(o.p)<.95||b.h>o.hgt)continue;const cr=b.r*.9+o.m-.45,d=ang(b.p,o.p)*R;if(d>=cr)continue;
   const n=tangentOf(o.p.clone().negate(),b.p).normalize(),vn=b.v.dot(n);slide([b.p,b.v],b.p,n,cr-d);
   if(vn<0){const fell=o.hit&&o.hit(2*b.m*vn*vn,n.clone().negate());if(fell)b.v.multiplyScalar(.85);else{b.v.addScaledVector(n,-1.35*vn);if(-vn>3)beep(100-vn*8,.07,'triangle',.04);}}}}
 for(const b of bodies){if(b.dead)continue;const rr=b.r*.9+.5;if(P.dot(b.p)<Math.cos(rr/R)||S.h>b.h+b.r*1.7)continue;
  const n=tangentOf(b.p.clone(),P).normalize(),d=ang(P,b.p)*R,cl=Vv.clone().sub(b.v).dot(n),mp=VH().mass;
  if(cl>0){const j=1.3*cl/(1/mp+1/b.m);b.v.addScaledVector(n,j/b.m);Vv.addScaledVector(n,-j/mp);if(b.m<4)b.vh=Math.max(b.vh,Math.min(3,j*.04));if(j>3)beep(150+j*4,.05,'triangle',.04);}
  const ov=rr-d;if(ov>0){const sb=ov*mp/(mp+b.m),nb=tangentOf(P.clone().negate(),b.p).normalize();slide([b.p,b.v],b.p,nb,sb);slide([P,Vv,S.head,S.cam],P,n.clone().negate(),ov-sb);P.normalize();}
  if(b.v.length()>5&&b.m>1.5&&S.inv<=0&&S.h<b.r*1.2&&ov>-.3)hit(tangentOf(b.v.clone(),P),2,'Boulder! -2s');}}
const VEHS={none:{n:'On foot',vmax:8.5,grip:9,ice:1,jump:8.5,mass:3},skate:{n:'Skateboard',vmax:11,grip:4,ice:.5,jump:8.5,mass:3.5},bike:{n:'Bike',vmax:13,grip:6,ice:.35,jump:7.2,mass:5},sled:{n:'Rocket sled',vmax:16,grip:2.2,ice:.9,jump:6,mass:9}};
function VH(){return VEHS[S.veh||'none']||VEHS.none;}
function mkTornado(){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0x8d98a6,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide});for(let i=0;i<7;i++){const l=new THREE.Group();l.position.y=i*2+1;l.userData.s=1+i*.25;l.add(new THREE.Mesh(new THREE.CylinderGeometry(1.2+i*.95,.7+i*.95,2.2,14,1,true),m));for(let k=0;k<2;k++){const d=new THREE.Mesh(new THREE.BoxGeometry(.4,.3,.4),new THREE.MeshBasicMaterial({color:0x4a4036}));d.position.set(Math.cos(k*3.14)*(1.4+i*.9),.2,Math.sin(k*3.14)*(1.4+i*.9));l.add(d);}g.add(l);}return g;}
function mkRamp(){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(2.4,.5,3.2),mat(0xd98a3a));m.rotation.x=.3;m.position.y=.3;g.add(m);const st=new THREE.Mesh(new THREE.BoxGeometry(2.45,.06,.5),mat(0xf4ead2));st.rotation.x=.3;st.position.set(0,.42,-.4);g.add(st);return g;}
let tornados=[],ramps=[];
function twist(o,P,Vv,dt,m){for(const T of tornados){const d=ang(P,T.p)*R;if(d>=T.rad)continue;const k=1-d/T.rad,f=1/Math.sqrt(m),to=tangentOf(T.p.clone(),P).normalize(),sw=new THREE.Vector3().crossVectors(P,to).normalize();
  Vv.addScaledVector(to,10*k*f*dt).addScaledVector(sw,22*k*f*dt);if(o.h<9)o.vh+=30*k*f*dt;
  if(o.h>6&&!(o.cool>0)){Vv.addScaledVector(to,-15).addScaledVector(sw,8);o.vh=Math.max(o.vh,2);o.cool=2.2;if(o===S)ach('twist');}}}
const HATS=[{id:'cap',n:'Postal Cap',c:0},{id:'top',n:'Top Hat',c:90},{id:'helm',n:'Pilot Helmet',c:150},{id:'wiz',n:'Wizard Hat',c:250},{id:'crown',n:'Golden Crown',r:3}];
const SCARVES=[{id:'gold',n:'Gold',c:0,col:0xffc107},{id:'red',n:'Crimson',c:40,col:0xd6402b},{id:'blue',n:'Azure',c:40,col:0x2d7be4},{id:'mint',n:'Mint',c:80,col:0x4fd6a0},{id:'tail',n:'Long Tail',c:150,col:0xd6402b},{id:'rain',n:'Rainbow',r:2}];
const TRAILS=[{id:'dust',n:'Dust',c:0,col:0xffffff},{id:'cyan',n:'Frost',c:60,col:0x7fe8ff},{id:'ember',n:'Ember',c:120,col:0xff7a2a},{id:'star',n:'Stardust',c:200,col:0xffe27a},{id:'rain',n:'Rainbow',r:4}];
const OUTS={hat:HATS,scarf:SCARVES,trail:TRAILS};
const owned=(k,it)=>!!(it.c===0||(it.r!=null&&rk()>=it.r)||SAVE.own[k+it.id]);
function setOutfit(){const o=SAVE.out;[...hatG.children].forEach(c=>hatG.remove(c));const h=o.hat;capM.visible=visM.visible=h==='cap';
 if(h==='top'){bx(hatG,new THREE.CylinderGeometry(.27,.29,.5,14),0x1a1a22,0,2.2,0);bx(hatG,new THREE.CylinderGeometry(.46,.46,.05,16),0x1a1a22,0,1.97,0);bx(hatG,new THREE.CylinderGeometry(.29,.29,.08,14),0xd6402b,0,2.05,0);}
 else if(h==='helm'){bx(hatG,new THREE.SphereGeometry(.43,14,8,0,6.283,0,1.7),0x8a5a2b,0,1.88,0);for(const x of[-.17,.17])bx(hatG,new THREE.TorusGeometry(.11,.035,6,12),0x222222,x,1.97,-.36);}
 else if(h==='wiz'){bx(hatG,new THREE.ConeGeometry(.36,.95,12),0x5a2ea6,0,2.35,0);bx(hatG,new THREE.CylinderGeometry(.55,.55,.04,16),0x5a2ea6,0,1.95,0);bx(hatG,new THREE.SphereGeometry(.07,6,6),0xffe27a,.12,2.2,-.3);}
 else if(h==='crown'){bx(hatG,new THREE.CylinderGeometry(.32,.3,.22,12,1,true),0xf2b631,0,2.08,0).material.side=THREE.DoubleSide;for(let i=0;i<6;i++){const a=i*Math.PI/3;bx(hatG,new THREE.ConeGeometry(.07,.2,4),0xf2b631,Math.sin(a)*.31,2.28,Math.cos(a)*.31);}}
 const sc=SCARVES.find(x=>x.id===o.scarf)||SCARVES[0];scarfM.material.color.setHex(sc.col||0xffc107);scarfTail.visible=o.scarf==='tail';}
function outAnim(t,sp){if(SAVE.out.scarf==='rain')scarfM.material.color.setHSL((t*.5)%1,.8,.55);if(scarfTail.visible)scarfTail.rotation.x=.4+Math.sin(t*8)*.25*Math.min(1,sp/6);}
function trailCol(t){if(S.boost>0){trailM.color.setHex(0x4de1ff);return;}const tr=SAVE.out.trail;if(tr==='rain')trailM.color.setHSL((t*.8)%1,.9,.6);else trailM.color.setHex((TRAILS.find(x=>x.id===tr)||TRAILS[0]).col);}
let wtab='hat';
function wardUI(k){if(k)wtab=k;const list=OUTS[wtab];let h='<h1>Outfits</h1><p class="wal"><i class="coin"></i> '+SAVE.wallet+'</p><div class="tabs"><button onclick="wardUI(\'hat\')">Hats</button><button onclick="wardUI(\'scarf\')">Scarves</button><button onclick="wardUI(\'trail\')">Trails</button></div>';
 list.forEach(it=>{const own=owned(wtab,it),on=SAVE.out[wtab]===it.id;h+='<p style="margin:8px 0"><b>'+it.n+'</b><br>'+(on?'<span class="sm">Equipped</span>':own?'<button class="go" style="margin:4px;padding:5px 16px;font-size:13px" onclick="equip(\''+wtab+'\',\''+it.id+'\')">Equip</button>':it.r!=null?'<span class="sm">Reach rank: '+ranks[it.r]+'</span>':'<button class="go" style="margin:4px;padding:5px 16px;font-size:13px;opacity:'+(SAVE.wallet>=it.c?1:.5)+'" onclick="buyOut(\''+wtab+'\',\''+it.id+'\')">Buy '+it.c+'</button>')+'</p>';});
 ov(h+'<button class="go" onclick="menu()">BACK</button>');}
function equip(k,id){SAVE.out[k]=id;save();setOutfit();wardUI();}
function buyOut(k,id){const it=OUTS[k].find(x=>x.id===id);if(owned(k,it)||SAVE.wallet<it.c)return;SAVE.wallet-=it.c;SAVE.own[k+id]=1;SAVE.out[k]=id;save();beep(900,.15,'triangle');setOutfit();wardUI();}
const pals=[{n:'Meadow Mini',g:[.25,.72,.3],tree:0x1f8f4a,sky:0x7fd0ff},{n:'Sandy Dunes',g:[.85,.68,.38],tree:0x5a9a3a,sky:0xffd9a0},{n:'Frosty Peak',g:[.82,.92,1],tree:0x2a7a6a,sky:0xbfe6ff},{n:'Candy Cove',g:[1,.55,.78],tree:0xb06cff,sky:0xffc2f0},{n:'Mossy Marsh',g:[.2,.5,.36],tree:0x2e6b3a,sky:0xb5e8c8},{n:'Moonlit Ridge',g:[.42,.42,.58],tree:0x3a4a8a,sky:0x7a8cc8}];
function place(minAng,avoid){for(let i=0;i<300;i++){const p=randDir();if(avoid.every(a=>ang(p,a.p)>=a.r+minAng))return p;}return randDir();}
function cap(c,a,color,op,em){const m=new THREE.Mesh(new THREE.SphereGeometry(R+.05,32,8,0,6.2832,0,a),new THREE.MeshStandardMaterial({color,emissive:em||0,transparent:op<1,opacity:op,depthWrite:false}));m.quaternion.setFromUnitVectors(V(0,1,0),c);world.add(m);return m;}
function mkHouse(col,beamCol){const g=new THREE.Group(),M=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m;};
 M(new THREE.BoxGeometry(2.2,1.6,2.2),col,0,.8,0);const r=M(new THREE.ConeGeometry(1.9,1.1,4),0xb5483a,0,2.15,0);r.rotation.y=Math.PI/4;M(new THREE.BoxGeometry(.5,.9,.1),0x5a3a22,0,.45,1.12);const wm=new THREE.MeshBasicMaterial({color:0x556677});g.userData.wm=wm;[-.6,.6].forEach(x=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.4,.4,.05),wm);w.position.set(x,.9,1.12);g.add(w);});
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,16,16,1,true),new THREE.MeshBasicMaterial({color:beamCol,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=9;g.add(beam);g.userData.beam=beam;return g;}

function startLevel(L){
 level=L;world.clear();houses=[];lavas=[];winds=[];obst=[];coinsL=[];pads=[];ices=[];sheepL=[];wolves=[];flyers=[];trees=[];bodies=[];tornados=[];ramps=[];fire.forEach(f=>{f.life=0;f.m.visible=false});const c=cfg(L);
 if(L===1){S.score=0;S.coins=0;S.stars=0;}
 const pal=pals[(L-1)%pals.length];paint(pal.g);dayC.set(pal.sky);if(L>60)dayC.multiplyScalar(L>80?.35:.6);
 Object.assign(S,{h:0,vh:0,squash:0,inv:0,combo:0,sinceLast:99,time:c.time,maxT:c.time,boost:0,lvCoins:0,warned:0,glide:1,hold:false,el:0,shield:SAVE.up.shield,jets:0,burnL:0,stomp:0,tip:'',bdead:0});
 S.pos.set(0,1,0);S.vel.set(0,0,0);S.head.set(0,0,-1);S.cam.set(0,0,-1);
 const occ=[{p:S.pos.clone(),r:.5}];
 for(let i=0;i<c.houses;i++){const p=place(.5,occ);occ.push({p,r:.2});const mv=i<c.moving;
  const g=mkHouse(new THREE.Color().setHSL(rnd(0,1),.55,.7),mv?0xff4dd2:0xffd34d);world.add(g);
  houses.push({p,g,done:false,axis:mv?randTan(p):null,w:rnd(.05,.1)*(Math.random()<.5?-1:1),dir:randTan(p),tx:0,tz:0,wx:0,wz:0});const hh=houses[houses.length-1];obst.push({p,m:2.05,hgt:3.2,c:Math.cos(2.05/R),hit:(E,d)=>wob(hh,E,d)});}
 for(let i=0;i<c.lava;i++){const a=rnd(.13,.2),p=place(a+.06,occ);occ.push({p,r:a});
  const m=cap(p,a,0xff5a1a,1,0xff3300);lavas.push({c:p,cos:Math.cos(a),m});}
 for(let i=0;i<c.wind;i++){const a=rnd(.3,.45),p=place(.1,[occ[0]]),f=randTan(p),axis=new THREE.Vector3().crossVectors(p,f);
  cap(p,a,0x9be7ff,.25);const st=[];for(let k=0;k<10;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(.1,.05,1.4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));world.add(s);
   const b=p.clone().applyAxisAngle(f,rnd(-a,a)*.8).applyAxisAngle(axis,rnd(-a,a)*.5);st.push({s,b,o:k/10});}
  winds.push({c:p,cos:Math.cos(a),a,axis,st});}
 {const fl=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,6,4),new THREE.MeshStandardMaterial(),SAVE.set.low?80:260),mm=new THREE.Matrix4(),cl=new THREE.Color();for(let i=0;i<(SAVE.set.low?80:260);i++){mm.setPosition(randDir().multiplyScalar(R+.08));fl.setMatrixAt(i,mm);fl.setColorAt(i,cl.setHSL(rnd(0,1),.8,.65));}world.add(fl);}
 for(let i=0;i<45;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.08,.18)),mat(0x8a8d94));r.position.copy(randDir()).multiplyScalar(R+.05);r.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));world.add(r);}
 for(let i=0;i<c.ice;i++){const a=rnd(.12,.2),p=place(a+.05,occ);occ.push({p,r:a});cap(p,a,0xcfefff,1,0x336688);ices.push({c:p,cos:Math.cos(a)});}
 for(let i=0;i<5;i++){const p=place(.2,occ),g=mkSheep();world.add(g);sheepL.push({p,g,axis:randTan(p),t:rnd(0,3),v:V(),h:0,vh:0,cool:0,m:1.2});obst.push({p,m:1.3,hgt:1.1,c:Math.cos(1.3/R)});}
 for(let i=0;i<c.wolves;i++){const p=place(.9,[occ[0]]),g=mkWolf();world.add(g);wolves.push({p,g,axis:randTan(p),t:rnd(0,3),sp:Math.min(8,5.5+L*.04)});}
 for(let i=0;i<c.dragons+6;i++){const fr=i<c.dragons,d=randDir(),g=mkDragon(fr?[0xc62828,0x2e7d32,0x1565c0,0xef6c00][i%4]:0xdddddd);g.scale.setScalar(fr?1.2:.2);world.add(g);
  flyers.push({d,axis:randTan(d),w:(Math.random()<.5?-1:1)*(fr?.18+L*.004:.35),alt:fr?rnd(8,11):rnd(5,9),g,wl:g.userData.wl,wr:g.userData.wr,fire:fr,t:rnd(2,4),gap:Math.max(1.1,4.2-L*.035)+rnd(0,.8),tel:0,o:rnd(0,6)});}
 {const idx=houses.map((_,i)=>i).sort(()=>Math.random()-.5),tp=[];if(L>=3)tp.push('gold');if(L>=6)tp.push('pizza');if(L>=9)tp.push('frag');
  tp.forEach((t,k)=>{const h=houses[idx[k]];if(!h)return;h.type=t;const col=t==='gold'?0xffd700:t==='pizza'?0xff3b3b:0x7aa7ff;h.g.userData.beam.material.color.setHex(col);const m=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8),new THREE.MeshBasicMaterial({color:col}));m.position.y=4.2;h.g.add(m);});}
 {const dp=S.pos.clone().applyAxisAngle(randTan(S.pos),.05);dog={p:dp,g:mkDog(),axis:randTan(dp),mode:'follow',t:8,tg:null,dig:0};world.add(dog.g);hid=[];for(let i=0;i<4;i++)hid.push({p:place(.1,occ)});}
 if(L%10===0){const hp=5+Math.floor(L/20),d=randDir(),g=mkDragon(0x8b0000);g.scale.setScalar(3.2);const o=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),new THREE.MeshBasicMaterial({color:0xffee66}));o.position.set(0,-.8,-.3);o.visible=false;g.add(o);world.add(g);flyers.push({d,axis:randTan(d),w:.1,alt:13,g,wl:g.userData.wl,wr:g.userData.wr,fire:false,boss:true,orb:o,hp,mhp:hp,mode:'fly',t:2,pt:0,n:0,pat:-1,rapid:0,rt:0,tel:0,o:0});}
 S.meteor=L>=7&&L%4===3;S.storm=L>=9&&L%5===4;S.stt=2;S.lava3=c.lava>=3;if(S.storm)dayC.multiplyScalar(.45);strikes.forEach(s=>{s.t=0;s.ring.visible=false;s.rock.visible=false;s.bolt.visible=false;});
 S.veh=L%6===0?['skate','bike','sled'][(L/6-1)%3]:'none';
 const nT=L>=14?Math.min(1+Math.floor((L-14)/25),3):0;
 for(let i=0;i<nT;i++){const p=place(.9,[occ[0]]),g=mkTornado();world.add(g);tornados.push({p:p.clone(),axis:randTan(p),t:rnd(1,4),g,rad:10,spd:3.5+L*.02});}
 for(let i=0;i<(S.veh!=='none'?4:(L>=6?2:0));i++){const p=place(.2,occ),g=mkRamp();occ.push({p,r:.08});g.position.copy(p).multiplyScalar(R);orient(g,p,randTan(p));world.add(g);ramps.push({c:p,cos:Math.cos(1.8/R)});}
 setOutfit();
 for(let i=0;i<8+Math.floor(L/6);i++){mkBody(place(.15,occ),rnd(.35,1.1));}
 if(L>=2)for(let i=0;i<(L>=60?1:Math.min(L,4));i++){const a=.1,p=place(a+.08,occ);occ.push({p,r:a});cap(p,a,0x20e0ff,1,0x00b0d0);pads.push({c:p,cos:Math.cos(a)});}
 for(let i=0;i<12+L;i++){const p=place(.07,occ);occ.push({p,r:.03});const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.12,16).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0xffd23d,emissive:0xaa7700,metalness:.6,roughness:.3}));m.position.y=1.4;g.add(m);g.position.copy(p).multiplyScalar(R);orient(g,p,randTan(p));world.add(g);coinsL.push({p,g,m,got:false});}
 for(let i=0;i<(SAVE.set.low?50:110);i++){const p=place(.12,occ.concat(houses.map(h=>({p:h.p,r:.1}))));const t=new THREE.Group();
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.6,6),mat(0x6b4a2b));tr.position.y=.3;const lf=new THREE.Mesh(new THREE.ConeGeometry(.6,1.5,7),mat(pal.tree));lf.position.y=1.3;t.add(tr,lf);
  const sc=rnd(.7,1.4);t.scale.setScalar(sc);t.position.copy(p).multiplyScalar(R);orient(t,p,randTan(p));world.add(t);const tn={g:t,p,sc,q0:t.quaternion.clone(),tx:0,tz:0,wx:0,wz:0,ph:rnd(0,6),fall:0,fw:0,fd:null,dead:false};trees.push(tn);obst.push({p,m:.3*sc+.45,hgt:1.7*sc,c:Math.cos((.3*sc+.45)/R),tree:tn,hit:(E,d)=>treeHit(tn,E,d)});}
 $('lvl').textContent='No. '+L+(S.veh&&S.veh!=='none'?' · '+VEHS[S.veh].n:'');
 const tips=['🪐 '+pal.n+' · deliver '+c.houses+' parcels'];if(L%10===0)tips.unshift('☠️ BOSS PLANET: stomp its glowing belly when stunned');if(houses.some(h=>h.type==='gold'))tips.push('🌟 Golden parcel = 5x points');if(houses.some(h=>h.type==='pizza'))tips.push('🍕 Hot pizza: deliver within 20s!');if(houses.some(h=>h.type==='frag'))tips.push('🔮 Fragile parcel: avoid hits!');if(S.meteor)tips.push('☄️ Meteors: avoid the red rings');if(S.storm)tips.push('⛈️ Storm: lightning strikes!');if(nT)tips.push('Tornado! It flings rocks, sheep and you');if(S.veh!=='none')tips.push(VEHS[S.veh].n+' level: ramps launch you!');if(L>=3&&L<9)tips.push('Hold jump in the air to glide');if(c.dragons)tips.push('🐉 Dragons: dodge the fireballs!');if(c.wolves)tips.push('🐺 Wolves chase you: jump over them');if(c.ice)tips.push('🧊 Ice is slippery');if(L>60)tips.push('☠️ Legend zone: no bonus time');if(c.lava)tips.push('🌋 Lava! Jump over it');if(c.wind)tips.push('💨 Wind zones push you');if(c.moving)tips.push('🏠 Pink houses move!');
 toast(tips.length?tips.join('\n'):'Deliver all parcels before sunset!');state='play';ov(null);
}
function toast(t){const e=$('toast');e.textContent=strip(t);e.style.whiteSpace='pre-line';e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.opacity=0,2600);}
function ov(html){const o=$('ov');if(!html){o.style.display='none';return;}o.innerHTML='<div class="card">'+strip(html)+'</div>';o.style.display='flex';}

const UP=[['boots','👟 Speed Boots','+8% run speed per level'],['jet','🚀 Jetpack','higher jump + mid-air boosts'],['shield','🛡️ Shield','blocks one hit every planet'],['magnet','🧲 Magnet','collect coins from farther away']],COST=[60,150,300];
function buy(k){const l=SAVE.up[k];if(l>=3||SAVE.wallet<COST[l])return;SAVE.wallet-=COST[l];SAVE.up[k]++;save();beep(900,.15,'triangle');shopUI();}
function shopUI(){let h='<h1>Upgrade Shop</h1><p class="wal"><i class="coin"></i> '+SAVE.wallet+'</p>';UP.forEach(u=>{const l=SAVE.up[u[0]];h+='<p style="margin:8px 0"><b>'+u[1]+'</b> Lv '+l+'/3<br><span class="sm">'+u[2]+'</span><br>'+(l>=3?'MAX':'<button class="go" style="margin:4px;padding:6px 18px;font-size:14px;opacity:'+(SAVE.wallet>=COST[l]?1:.5)+'" onclick="buy(\''+u[0]+'\')">Buy '+COST[l]+' 🪙</button>')+'</p>';});ov(h+'<button class="go" onclick="menu()">BACK</button>');}
function trophyUI(){let h='<h1>🏆 Trophy Room</h1><p class="sm">'+Object.keys(SAVE.ach).length+'/'+Object.keys(ACH).length+' unlocked</p>';for(const k in ACH)h+='<p style="margin:4px 0;opacity:'+(SAVE.ach[k]?1:.45)+'">'+(SAVE.ach[k]?'<i class="medal on"></i>':'<i class="medal"></i>')+' <b>'+ACH[k][0]+'</b><br><span class="sm">'+ACH[k][1]+'</span></p>';ov(h+'<button class="go" onclick="menu()">BACK</button>');}
function mapUI(){let h='<h1>🗺️ Galaxy Map</h1><p class="sm">'+Object.values(SAVE.stars).reduce((a,b)=>a+b,0)+'/300 stars · replay for 3 stars</p><div class="grid">';for(let n=1;n<=100;n++){const c=cfg(n),ic=c.dragons?'DRAGON':c.wolves?'WOLF':c.ice?'ICE':c.lava?'LAVA':'?',st=SAVE.stars[n]||0;h+=n<=maxL?'<button class="gb" onclick="startLevel('+n+')">'+n+'<br>'+(st?'★'.repeat(st):'·')+'</button>':'<button class="gb lock'+(n>60?' tough':'')+'" disabled>'+(n<=maxL+3?'<small>'+ic+'</small>':'<small>LOCKED</small>')+'<br>'+n+'</button>';}ov(h+'</div><button class="go" onclick="menu()">BACK</button>');}
function setOpt(k,v){SAVE.set[k]=v;save();if(k==='low'){renderer.setPixelRatio(v?1:Math.min(devicePixelRatio,2));resize();}if(k==='left')document.body.classList.toggle('lefty',!!v);}
function setUI(){const s=SAVE.set;ov('<h1>⚙️ Settings</h1><p><label><input type="checkbox" '+(s.left?'checked':'')+' onchange="setOpt(\'left\',this.checked)"> Left-handed layout</label></p><p><label><input type="checkbox" '+(s.low?'checked':'')+' onchange="setOpt(\'low\',this.checked)"> Low graphics (older phones)</label></p><p><label><input type="checkbox" '+(s.mute?'checked':'')+' onchange="setOpt(\'mute\',this.checked)"> Mute sound &amp; music</label></p><p>Joystick sensitivity<br><input type="range" min="0.6" max="1.8" step="0.1" value="'+(s.sens||1)+'" oninput="setOpt(\'sens\',+this.value)"></p><p class="sm">Low graphics fully applies from the next planet.</p><button class="go" onclick="menu()">BACK</button>');}
function menu(){startLevel(1);state='menu';S.score=0;
 ov('<svg class="pm" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="38" fill="none" stroke="currentColor" stroke-width="1.5"/><path id="pmp" d="M15 60a45 45 0 1 1 90 0" fill="none"/><text font-size="10" letter-spacing="2" fill="currentColor"><textPath href="#pmp" startOffset="50%" text-anchor="middle">TINY PLANET POST</textPath></text><text x="60" y="70" text-anchor="middle" font-size="24" fill="currentColor" font-family="Bowlby One">'+String(maxL).padStart(2,'0')+'</text><path d="M16 86h88M22 94h76" stroke="currentColor" stroke-width="2"/></svg><div class="logo"><h1>Tiny Planet<br>Delivery Co.</h1></div><p class="tag">Every parcel brings a smile.<br>Outrun the sunset.</p>'+rankHTML()+(maxL>1?'<button class="go alt" onclick="startLevel('+cp()+')">Continue &middot; No. '+cp()+'</button>':'')+'<button class="go" onclick="S.score=0;startLevel(1)">New route</button><div class="tabs"><button onclick="mapUI()">Map</button><button onclick="trophyUI()">Trophies</button><button onclick="shopUI()">Shop</button><button onclick=\"wardUI()\">Outfits</button><button onclick="setUI()">Settings</button></div><p class="how">Drag left to run &middot; tap right to jump<br>WASD + Space on desktop &middot; Best '+best+'</p>');}
function menuOld(){state='menu';startLevel(1);state='menu';S.score=0;
 ov('<h1>📮 Tiny Planet Delivery</h1><p style="font-size:17px"><b>“Every parcel brings a smile. Outrun the sunset!”</b></p><p>Tiny worlds are waiting for their mail. Only you can deliver it before night falls.</p><p>🐉 100 planets · dragons, wolves & ice · few will pass level 60</p>'+rankHTML()+'<p>🕹️ Drag on the left side to run<br>👆 Tap the right side to jump<br>⌨️ WASD / arrows + Space</p><p>Grab 🪙 coins, hit ⚡ turbo pads, hop over small trees, earn up to 3 ⭐ per planet. Lava burns, wind pushes, pink houses wander.</p><p>Best: '+best+'</p>'+(maxL>1?'<button class="go" style="background:#7cf" onclick="startLevel('+cp()+')">CONTINUE · LEVEL '+cp()+'</button><br>':'')+'<button class="go" onclick="S.score=0;startLevel(1)">PLAY</button><div class="tabs"><button onclick="mapUI()">🗺️ Map</button><button onclick="trophyUI()">🏆 Trophies</button><button onclick="shopUI()">🛒 Shop</button><button onclick=\"wardUI()\">Outfits</button><button onclick="setUI()">⚙️ Settings</button></div>');}
function end(){state='over';save();beep(120,.5,'sawtooth');if(S.score>best){best=S.score;try{localStorage.setItem('tpd_best',best)}catch(e){}}
 ov('<h1>Sun has set</h1><p>'+houses.filter(h=>!h.done).length+' parcel(s) were still waiting… so close!</p><p>Level '+level+' · Score '+S.score+(S.score>=best&&S.score>0?' &middot; NEW BEST':'')+'</p><p>Best '+best+'</p><button class="go" onclick="startLevel(level)">RETRY LEVEL</button><br><button class="go" style="background:#fff;font-size:14px;padding:8px 20px" onclick="S.score=0;startLevel(1)">NEW GAME</button> <button class="go" style="background:#fff;font-size:14px;padding:8px 20px" onclick="mapUI()">🗺️ MAP</button>');}
function win(){if(state!=='play')return;state='levelup';const b=Math.round(S.time)*5,f=S.time/S.maxT,st=f>.5?3:f>.25?2:1;S.score+=b+st*50;S.stars+=st;const rb=rk();life+=st;try{localStorage.setItem('tpd_life',life)}catch(e){}const up=rk()>rb;maxL=Math.max(maxL,level+1);SAVE.stars[level]=Math.max(SAVE.stars[level]||0,st);SAVE.wallet+=10*st;winAch(st);save();try{localStorage.setItem('tpd_max',maxL)}catch(e){}beep(880,.3);if(level>=100){ov('<h1>Legend of the route</h1><p>You delivered mail to all 100 planets. Almost nobody gets here.</p>'+rankHTML()+'<button class="go" onclick="menu()">MENU</button>');return;}const nx=cfg(level+1),nt=[nx.lava&&'🌋 lava',nx.wind&&'💨 wind',nx.moving&&'🏠 moving houses'].filter(Boolean).join(', ');
 ov('<h1>Delivered!<small>Route No. '+level+' complete</small></h1><p class="stars">'+'★'.repeat(st)+'<u>'+'★'.repeat(3-st)+'</u></p><p>Time bonus +'+b+' &middot; Coins '+S.lvCoins+'</p>'+(up?'<p class="rank-up">RANK UP</p>':'')+rankHTML()+'<p>Next: '+(nt||'more houses')+' on '+pals[level%pals.length].n+'</p><p>Score '+S.score+'</p><button class="go" onclick="startLevel('+(level+1)+')">NEXT PLANET ➜</button><br><button class="go" style="background:#fff;font-size:14px;padding:8px 20px" onclick="mapUI()">🗺️ MAP</button>');}

/* ---------- physics: motion on a sphere ---------- */
function burn(l){if(blocked())return;S.burnL=1;fragBreak();S.shk=.4;S.inv=1.5;S.time-=4;S.combo=0;_c.copy(S.pos).addScaledVector(l.c,-S.pos.dot(l.c));if(_c.lengthSq()<1e-6)_c.copy(randTan(S.pos));S.vel.copy(_c.normalize().multiplyScalar(10));S.vh=7;toast('🔥 Ouch! -4s');beep(160,.3,'sawtooth');}
function step(dt){
 const P=S.pos,Vv=S.vel;
 const mag=Math.min(1,Math.hypot(inp.x,inp.y));_a.set(0,0,0);
 if(mag>.05){_b.crossVectors(S.cam,P);_a.addScaledVector(S.cam,inp.y).addScaledVector(_b,inp.x).normalize().multiplyScalar(VH().vmax*(1+.08*SAVE.up.boots)*(S.boost>0?(S.veh&&S.veh!=='none'?1.3:1.7):1)*mag);}
 const onIce=ices.some(i=>P.dot(i.c)>i.cos);if(onIce&&S.h===0&&Vv.length()>1){SAVE.cnt.ice=(SAVE.cnt.ice||0)+dt;if(SAVE.cnt.ice>60)ach('ice');}Vv.addScaledVector(_c.copy(_a).sub(Vv),Math.min(1,(S.h>0?(S.gl_on?3:1.3):onIce?VH().ice:VH().grip)*dt));      // ground traction vs air inertia
 for(const w of winds)if(P.dot(w.c)>w.cos){_c.crossVectors(w.axis,P).normalize();Vv.addScaledVector(_c,40*dt);}
 S.cool=(S.cool||0)-dt;twist(S,P,Vv,dt,1.6);if(S.h===0)S.glide=Math.min(1,S.glide+dt*.9);if(S.jump>0)S.jump-=dt;
 if(S.jump>0&&S.h===0){S.vh=VH().jump+.6*SAVE.up.jet;S.jets=SAVE.up.jet;S.jump=0;beep(520,.08);}else if(S.jump>0&&S.h>0&&S.jets>0){S.vh=Math.max(S.vh,0)+7;S.jets--;S.jump=0;beep(700,.08,'triangle');}
 S.gl_on=false;if(S.h>0||S.vh>0){S.vh-=G*dt;if(S.hold&&S.glide>0&&S.h>.8&&S.vh<0&&(S.veh||'none')==='none'){S.gl_on=true;S.glide-=dt*.28;S.vh=Math.max(S.vh,-2.3);for(const w of winds)if(P.dot(w.c)>w.cos)S.vh=Math.min(S.vh+22*dt,4);SAVE.cnt.glide=(SAVE.cnt.glide||0)+dt;if(SAVE.cnt.glide>30)ach('glide');}S.h+=S.vh*dt;if(S.h<=0){S.h=0;if(S.vh<-4)S.squash=1;S.vh=0;}}
 const sp=Vv.length();
 if(sp>1e-5){_a.crossVectors(P,Vv).normalize();const a=sp*dt/(R+S.h);[P,Vv,S.head,S.cam].forEach(v=>v.applyAxisAngle(_a,a));}   // parallel transport on the sphere
 P.normalize();[Vv,S.head,S.cam].forEach(v=>tangentOf(v,P));S.head.normalize();S.cam.normalize();
 if(Vv.length()>.8){_a.copy(Vv).normalize();S.head.applyAxisAngle(P,signedAng(S.head,_a,P)*Math.min(1,14*dt));
  if(S.cam.dot(_a)>-.2)S.cam.applyAxisAngle(P,signedAng(S.cam,_a,P)*Math.min(1,2.2*dt));}
 for(const o of obst)if(P.dot(o.p)>o.c&&S.h<o.hgt&&!(o.tree&&o.tree.fall)){const d=ang(P,o.p)*R;_c.copy(o.p).negate();tangentOf(_c,P);if(_c.lengthSq()<1e-8)_c.copy(randTan(P));_c.normalize();
  _a.crossVectors(P,_c).normalize();const da=(o.m-d)/R;[P,Vv,S.head,S.cam].forEach(v=>v.applyAxisAngle(_a,da));
  P.normalize();[Vv,S.head,S.cam].forEach(v=>tangentOf(v,P));S.head.normalize();S.cam.normalize();
  const vn=Vv.dot(_c);if(vn<0){const fell=o.hit&&o.hit(.5*VH().mass*vn*vn,_c.clone().negate());if(fell)Vv.multiplyScalar(.9);else Vv.addScaledVector(_c,-vn);}}
 for(const c of coinsL)if(!c.got&&S.h<3&&P.dot(c.p)>Math.cos((1.7+2.2*SAVE.up.magnet)/R)){c.got=true;c.g.visible=false;S.coins++;S.lvCoins++;S.score+=10;SAVE.wallet++;SAVE.cnt.coins=(SAVE.cnt.coins||0)+1;beep(1100+S.lvCoins*40,.06,'triangle');}
 if(S.h<1.5)for(const p of pads)if(P.dot(p.c)>p.cos&&S.boost<1.5){S.boost=2.5;toast('⚡ TURBO!');beep(700,.2,'sawtooth');}
 for(const r of ramps)if(S.h<.6&&S.vh<=0&&P.dot(r.c)>r.cos&&Vv.length()>4){S.vh=3.5+Vv.length()*.5;beep(600,.1,'triangle');}
 physics(dt);
 if(dog){let tp=P,spd=7;if(dog.mode==='dig'){tp=dog.tg.p;if(ang(dog.p,tp)*R<.8){spd=0;dog.dig+=dt;if(dog.dig>1.4){hid.splice(hid.indexOf(dog.tg),1);SAVE.wallet+=15;S.score+=25;SAVE.cnt.dog=(SAVE.cnt.dog||0)+1;if(SAVE.cnt.dog>=5)ach('dog');burst(tp.clone());toast('🐶 Dog dug up a coin stash! +15🪙');dog.mode='follow';dog.t=9;}}}
  else{dog.t-=dt;if(dog.t<=0&&hid.length){dog.mode='dig';dog.dig=0;dog.tg=hid.reduce((a,b)=>ang(dog.p,a.p)<ang(dog.p,b.p)?a:b);}if(ang(P,dog.p)*R<3)spd=0;}
  if(spd>0){const a=ang(dog.p,tp);if(a>.002){_c.crossVectors(dog.p,tp).normalize();dog.axis.copy(_c);dog.p.applyAxisAngle(_c,Math.min(a,spd*dt/R));}}}
 if(S.meteor||S.storm){S.stt-=dt;if(S.stt<=0){S.stt=S.storm?rnd(1.2,2):Math.max(.6,2.4-level*.02);const s=strikes.find(x=>x.t<=0);if(s){s.kind=S.storm?1:0;s.t=1.25;_c.copy(P);if(Vv.length()>.1){_a.crossVectors(P,Vv).normalize();_c.applyAxisAngle(_a,Vv.length()*1.25/R);}s.c.copy(_c).add(randDir().multiplyScalar(.05)).normalize();s.ring.quaternion.setFromUnitVectors(V(0,1,0),s.c);s.ring.visible=true;s.rock.visible=!s.kind;}}}
 for(const s of strikes)if(s.t>0){s.t-=dt;s.rock.position.copy(s.c).multiplyScalar(R+Math.max(0,s.t)*30);
  if(s.t<=0){s.ring.visible=false;s.rock.visible=false;if(s.kind){s.bolt.position.copy(s.c).multiplyScalar(R+30);s.bolt.quaternion.setFromUnitVectors(V(0,1,0),s.c);s.bolt.visible=true;setTimeout(()=>s.bolt.visible=false,150);$('flash').style.opacity=.8;setTimeout(()=>$('flash').style.opacity=0,60);}
   burst(s.c.clone());beep(90,.25,'sawtooth');blast(s.c.clone(),9,22);if(S.inv<=0&&P.dot(s.c)>Math.cos(2.4/R)&&S.h<2.5){tangentOf(_c.copy(s.c).negate(),P);hit(_c,3,s.kind?'⚡ Lightning! -3s':'☄️ Meteor! -3s');}}}
 for(const s of sheepL)moveC(s,dt,1);
 for(const w of wolves){const d=ang(P,w.p);if(d<1&&d>.01){_c.crossVectors(w.p,P).normalize();w.axis.copy(_c);w.p.applyAxisAngle(_c,Math.min(d,w.sp*dt/R));}else if(d>=1)moveC(w,dt,1.5);
  if(S.inv<=0&&S.h<1&&ang(P,w.p)*R<1.5){_c.copy(w.p).negate();tangentOf(_c,P).normalize();hit(_c,3,'🐺 Wolf bite! -3s');}}
 for(const d of flyers){d.d.applyAxisAngle(d.axis,d.w*dt);if(d.boss)bossAI(d,dt);if(d.fire){d.t-=dt;if(d.t<.7&&!d.tel){d.tel=1;beep(220,.4,'sawtooth');}if(d.t<=0){d.t=d.gap;d.tel=0;shoot(d);}}}
 for(const f of fire)if(f.life>0){f.life-=dt;_c.copy(f.m.position).normalize();f.v.addScaledVector(_c,-G*dt);f.m.position.addScaledVector(f.v,dt);
  if(f.m.position.length()<R||f.life<=0){const grounded=f.m.position.length()<R;f.life=0;f.m.visible=false;_t.copy(f.m.position).normalize();const ip=_t.clone();burst(ip);beep(110,.15,'sawtooth',.04);blast(ip,8,16);_t.copy(ip);if(S.inv<=0&&P.dot(_t)>Math.cos(2.2/R)&&S.h<1.5){tangentOf(_c.copy(f.v),P);hit(_c,4,'💥 Fireball blast! -4s');}else if(grounded){SAVE.cnt.dodge=(SAVE.cnt.dodge||0)+1;if(SAVE.cnt.dodge>=10)ach('dodge');}continue;}
  if(S.inv<=0&&f.m.position.distanceTo(_a.copy(P).multiplyScalar(R+S.h+1))<1.5){f.life=0;f.m.visible=false;_c.copy(f.v);tangentOf(_c,P);hit(_c,4,'🔥 Dragonfire! -4s');}}
 if(S.time<15&&!S.warned){S.warned=1;toast('🌅 Sun is setting, hurry!');beep(300,.3);}
 S.inv-=dt;S.boost-=dt;S.sinceLast+=dt;S.time-=dt;S.el+=dt;S.stomp-=dt;
 if(S.inv<=0&&S.h<.5)for(const l of lavas)if(P.dot(l.c)>l.cos){burn(l);break;}
 for(const h of houses){if(h.axis)h.p.applyAxisAngle(h.axis,h.w*dt);
  if(!h.done&&ang(P,h.p)*R<2.8&&S.h<2.5){h.done=true;h.g.userData.beam.visible=false;S.combo=S.sinceLast<14?S.combo+1:1;S.sinceLast=0;
   S.score+=100*S.combo*(h.type==='gold'?5:1)+tipFor(h);if(S.combo>=5)ach('combo');if(h.type==='gold')ach('gold');const bn=Math.max(0,Math.round(7-level*.1));S.time=Math.min(S.time+bn,S.maxT+bn);S.maxT+=bn;burst(h.p);[660,880,1100].forEach((f,i)=>setTimeout(()=>beep(f,.12),i*80));
   toast(['😍 "Thank you, postie!"','🥰 "Just in time!"','🎂 "My birthday gift!"','🤩 "Best postie ever!"'][Math.random()*4|0]+(S.combo>1?'\n🔥 x'+S.combo+' combo!':'\n+'+bn+'s'));if(S.tip){const tp2=S.tip;S.tip='';setTimeout(()=>toast(tp2),1000);}
   if(houses.every(x=>x.done)){win();return;}}}
 for(const c of conf)if(c.life>0){c.life-=dt;_c.copy(c.m.position).normalize();c.v.addScaledVector(_c,-G*dt);c.m.position.addScaledVector(c.v,dt);
  if(c.life<=0||c.m.position.length()<R)c.m.visible=false,c.life=0;}
 if(S.time<=0){S.time=0;end();}
}

/* ---------- rendering ---------- */
const dayC=new THREE.Color(0x7fd0ff),duskC=new THREE.Color(0xff8a50),nightC=new THREE.Color(0x141a40),skyC=new THREE.Color();
function draw(dt,t){
 const P=S.pos,frac=Math.max(0,Math.min(1,S.time/S.maxT));
 if(state==='menu')S.cam.applyAxisAngle(P,.25*dt);
 // sky + sun
 if(frac>.4)skyC.copy(duskC).lerp(dayC,(frac-.4)/.6);else skyC.copy(nightC).lerp(duskC,frac/.4);
 scene.background=skyC;if(!scene.fog)scene.fog=new THREE.Fog(skyC,70,190);scene.fog.color.copy(skyC);scene.fog.near=level>80?25:level>60?45:70;scene.fog.far=level>80?85:level>60?120:190;
 const a=1.3+(1-frac)*2.3,sd=V(Math.cos(a),Math.sin(a),.35).normalize();
 sun.position.copy(sd).multiplyScalar(100);sun.intensity=.35+1.1*frac;sun.color.set(frac>.4?0xffffff:0xff8a50);
 hemi.intensity=.3+.4*frac;sunBall.position.copy(sd).multiplyScalar(150);moon.position.copy(sd).multiplyScalar(-150);moon.visible=frac<.6;ffMat.opacity=SAVE.set.low?0:(frac<.5?.5+.5*Math.sin(t*3):0);starMat.opacity=Math.max(0,1-frac*2.2);
 // houses
 for(const h of houses){h.g.position.copy(h.p).multiplyScalar(R);orient(h.g,h.p,h.axis?_c.crossVectors(h.axis,h.p).normalize():h.dir);h.g.userData.wm.color.setHex(frac<.45?0xffe27a:0x556677);h.wx+=(-30*h.tx-2.5*h.wx)*dt;h.wz+=(-30*h.tz-2.5*h.wz)*dt;h.tx+=h.wx*dt;h.tz+=h.wz*dt;h.g.rotateX(h.tx);h.g.rotateZ(h.tz);
  if(h.done)h.g.rotation.y+=0;else h.g.userData.beam.material.opacity=.3+.15*Math.sin(t*4);}
 for(const c of coinsL)if(!c.got){c.m.rotation.y=t*3;c.m.position.y=1.4+.15*Math.sin(t*3+c.p.x*5);}
 for(const b of bodies)if(!b.dead){b.mesh.position.copy(b.p).multiplyScalar(R+b.h+b.r*.8);b.mesh.quaternion.copy(b.q);}
 for(const tr of trees){tr.wx+=(-45*tr.tx-3.5*tr.wx)*dt;tr.wz+=(-45*tr.tz-3.5*tr.wz)*dt;tr.tx+=tr.wx*dt;tr.tz+=tr.wz*dt;_e.set(tr.tx+Math.sin(t*1.3+tr.ph)*.022,0,tr.tz+Math.cos(t*1.1+tr.ph)*.022);tr.g.quaternion.copy(tr.q0).multiply(_q.setFromEuler(_e));if(tr.fall){_v3.set(tr.fd.z,0,-tr.fd.x);tr.g.quaternion.multiply(_q2.setFromAxisAngle(_v3,tr.fall));}}
 for(const T of tornados){T.g.position.copy(T.p).multiplyScalar(R);orient(T.g,T.p,_c.crossVectors(T.axis,T.p).normalize());T.g.children.forEach(l=>{l.rotation.y+=dt*l.userData.s*3;});}
 clouds.rotation.y+=dt*.01;if(dog){dog.g.position.copy(dog.p).multiplyScalar(R);orient(dog.g,dog.p,_c.crossVectors(dog.axis,dog.p).normalize());}
 for(const c of sheepL.concat(wolves)){c.g.position.copy(c.p).multiplyScalar(R+(c.h||0));orient(c.g,c.p,_c.crossVectors(c.axis,c.p).normalize());if(c.h>.3)c.g.rotateZ(t*6);}
 for(const f of flyers){f.g.position.copy(f.d).multiplyScalar(R+f.alt+Math.sin(t*2+f.o)*.5);orient(f.g,f.d,_c.crossVectors(f.axis,f.d).normalize());const fl=Math.sin(t*(f.fire||f.boss?5:14)+f.o)*.6;f.wl.rotation.z=-fl;f.wr.rotation.z=fl;if(f.fire)f.g.scale.setScalar(f.tel?1.35+.1*Math.sin(t*40):1.2);if(f.boss)f.orb.visible=f.mode==='dive';}
 for(const l of lavas)l.m.material.emissiveIntensity=.7+.5*Math.sin(t*5);
 for(const w of winds)for(const s of w.st){const q=((t*.35+s.o)%1-.5)*w.a*2;const p=s.b.clone().applyAxisAngle(w.axis,q);
  s.s.position.copy(p).multiplyScalar(R+.5);orient(s.s,p,_c.crossVectors(w.axis,p).normalize());}
 // player
 const sp=S.vel.length();S.walk+=sp*dt*1.3;S.squash=Math.max(0,S.squash-dt*5);
 player.position.copy(P).multiplyScalar(R+S.h+(S.veh&&S.veh!=='none'?.18:0));orient(player,P,S.head);
 player.scale.set(1+.2*S.squash,1-.25*S.squash,1+.2*S.squash);
 const sw=S.h>0?.9:Math.sin(S.walk)*Math.min(1,sp/4)*.9;const vv=S.veh&&S.veh!=='none';legL.rotation.x=vv?.5:sw;legR.rotation.x=vv?-.2:-sw;const aa=S.gl_on?-2.9:(vv?-.9:(S.h>0?-2.6:0));armL.rotation.x=aa||-sw*1.1;armR.rotation.x=aa||sw*1.1;vSk.visible=S.veh==='skate';vBk.visible=S.veh==='bike';vSl.visible=S.veh==='sled';if(vSl.visible)vSl.userData.fl.scale.y=.7+Math.random()*.7;canopy.userData.o+=((S.gl_on?1:0)-canopy.userData.o)*Math.min(1,dt*10);canopy.scale.setScalar(Math.max(.01,canopy.userData.o));canopy.visible=canopy.userData.o>.05;outAnim(t,sp);
 body.position.y=1+(S.h>0?0:Math.abs(Math.sin(S.walk))*.06*Math.min(1,sp/4));
 player.visible=!(S.inv>0&&Math.floor(t*14)%2===0);
 trailH.unshift(player.position.clone());if(trailH.length>34)trailH.pop();trail.forEach((m,i)=>{m.position.copy(trailH[Math.min(trailH.length-1,i*3+3)]);m.scale.setScalar(sp>5?(1-i/10)*(S.boost>0?1.5:.8):0);});trailCol(t);
 shadow.position.copy(P).multiplyScalar(R+.03);orient(shadow,P,S.head);shadow.scale.setScalar(Math.max(.4,1-S.h*.2));
 // camera
 camera.fov=65+Math.min(18,sp*(S.boost>0?1.6:.7));camera.updateProjectionMatrix();camera.up.copy(P);
 camera.position.copy(P).multiplyScalar(R+7+S.h*.5).addScaledVector(S.cam,-12);
 if(S.shk>0){S.shk-=dt;camera.position.addScaledVector(_b.copy(randDir()),S.shk*.8);}
 camera.lookAt(_a.copy(P).multiplyScalar(R+1).addScaledVector(S.cam,6));
 // HUD
 {const gb=$('glbar');gb.style.display=S.glide<.99?'block':'none';gb.firstElementChild.style.width=Math.max(0,S.glide)*100+'%';}
 {const B=flyers.find(f=>f.boss);$('bossrow').style.display=B?'flex':'none';if(B)$('bbar').style.width=Math.max(0,B.hp/B.mhp)*100+'%';}
 $('tbar').style.width=frac*100+'%';$('tt').textContent=Math.ceil(S.time)+'s';$('score').textContent=String(S.score).padStart(5,'0');setH('coins','<i class="coin"></i> '+SAVE.wallet+(S.boost>0?' <i class="bolt"></i>':'')+(S.shield>0?' <i class="shd"></i>'+S.shield:''));
 const left=houses.filter(h=>!h.done);setH('parc',houses.map(h=>'<i class="stp'+(h.done?' done':'')+(h.type?' '+h.type:'')+'"></i>').join(''));
 const cb=$('combo');cb.style.display=S.combo>1?'block':'none';cb.textContent='x'+S.combo+' combo';
 if(left.length){let n=left[0],d=9;for(const h of left){const x=ang(P,h.p);if(x<d){d=x;n=h;}}
  _b.crossVectors(S.cam,P);_c.copy(n.p);tangentOf(_c,P);$('arr').style.transform='rotate('+Math.atan2(_c.dot(_b),_c.dot(S.cam))+'rad)';$('dist').textContent=Math.round(d*R)+' m';}
}

/* ---------- input ---------- */
const keys={};let stickId=null,so={x:0,y:0},holdId=null;
function keyInput(){if(stickId!==null)return;inp.x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);inp.y=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k===' '){S.jump=.15;S.hold=true;e.preventDefault();}keys[k]=true;keyInput();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key===' ')S.hold=false;keyInput();});
const stick=$('stick'),knob=stick.firstElementChild;
addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;
 if(SAVE.set.left?e.clientX<innerWidth*.45:e.clientX>innerWidth*.55){S.jump=.15;S.hold=true;holdId=e.pointerId;return;}
 stickId=e.pointerId;so={x:e.clientX,y:e.clientY};stick.style.left=so.x+'px';stick.style.top=so.y+'px';stick.style.display='block';knob.style.transform='';});
addEventListener('pointermove',e=>{if(e.pointerId!==stickId)return;let dx=e.clientX-so.x,dy=e.clientY-so.y;const l=Math.hypot(dx,dy),m=50;if(l>m){dx*=m/l;dy*=m/l;}
 knob.style.transform='translate('+dx+'px,'+dy+'px)';const sn=SAVE.set.sens||1;inp.x=Math.max(-1,Math.min(1,dx/m*sn));inp.y=Math.max(-1,Math.min(1,-dy/m*sn));});
const rel=e=>{if(e.pointerId===holdId){S.hold=false;holdId=null;}if(e.pointerId!==stickId)return;stickId=null;stick.style.display='none';inp.x=inp.y=0;keyInput();};
addEventListener('pointerup',rel);addEventListener('pointercancel',rel);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play'){state='pause';ov('<h1>⏸ Paused</h1><button class="go" onclick="state=\'play\';ov(null)">RESUME</button>');}});
let last=performance.now(),acc=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(state==='play'){music(dt);acc+=dt;let n=0;while(acc>=1/120&&n++<8&&state==='play'){step(1/120);acc-=1/120;}}
 draw(dt,now/1000);renderer.render(scene,camera);}
menu();requestAnimationFrame(loop);
