const $=i=>document.getElementById(i),R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
const scene=new THREE.Scene();scene.background=new THREE.Color(0xf6a96b);scene.fog=new THREE.Fog(0xf6a96b,90,260);
const cam=new THREE.PerspectiveCamera(62,1,.5,600);
scene.add(new THREE.HemisphereLight(0xfff1dd,0x554466,1));const sun=new THREE.DirectionalLight(0xffcc88,.6);sun.position.set(-1,2,1);scene.add(sun);
const mats={},M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
function box(w,h,d,c,x,y,z,p=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),c.isMaterial?c:M(c));m.position.set(x,y,z);p.add(m);return m}
function sign(t,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#1b2a5c';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 46px sans-serif';g.textAlign='center';g.fillText(t,256,64);
const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.position.set(x,y,z);s.scale.set(18,3.4,1);scene.add(s)}
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const BR=[-100,20,140],solids=[],places=[];
const bridge=z=>BR.some(b=>Math.abs(z-b)<5);
box(400,1,400,0x8d8578,0,-.6,0);box(28,.2,400,0x3f8fb0,0,-.05,0);
for(let v=-180;v<=180;v+=40){box(10,.1,370,0x3a3a40,v,.02,0);if(v>-20&&v!==0){}
  box(165,.1,10,0x3a3a40,-102,.03,v);box(165,.1,10,0x3a3a40,102,.03,v);
  for(let z=-175;z<180;z+=12)box(.3,.02,4,0xffe9a0,v,.1,z)}
BR.forEach(z=>{box(40,.3,10,0x55555c,0,.1,z);[-5,5].forEach(o=>box(30,1,.4,0xff7a3d,0,.6,z+o))});
const L={'-1,-4':'Gandhi Ashram','-3,-1':'IIM Ahmedabad','-2,-1':'CG Road','-2,0':'Law Garden','-4,1':'SG Highway','1,-1':'Sidi Saiyyed Jali','1,0':'Bhadra Fort','2,0':'Manek Chowk','2,1':'Jama Masjid','3,0':'Kalupur Station','2,3':'Kankaria Lake','3,-4':'Airport'};
['Gandhi Bridge','Nehru Bridge','Sardar Bridge'].forEach((n,i)=>sign(n,0,8,BR[i]));
const tex=['#e8c9a0','#d98c6a','#c7d3c0','#f1e0c5','#8fb4d0'].map(c=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,64,64);g.fillStyle='#35425c';for(const x of[8,38])for(const y of[8,38])g.fillRect(x,y,18,20);const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return new THREE.MeshLambertMaterial({map:t})});
function round(r1,r2,h,c,x,y,z,n=16){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),M(c));m.position.set(x,y,z);scene.add(m)}
function tree(x,z){round(.3,.4,2.4,0x6b4a2b,x,1.2,z,6);round(0,2,3.4,0x3f7d3a,x,3.8,z,8)}
function landmark(n,x,z){const b=(w,h,d,c,a,y,e)=>box(w,h,d,c,x+a,y,z+e);
 if(n==='Kankaria Lake'){round(12,12,.3,0x3f8fb0,x,.4,z,32);round(2.5,2.5,1,0x6fa35a,x,.8,z)}
 else if(n==='Manek Chowk')for(let k=0;k<12;k++){const a=(k%4)*6-9,e=(k/4|0)*7-7;b(3,2,2.4,0x8b5a2b,a,1.2,e);b(3.6,.3,3,pick([0xe2493b,0xf2b134,0x2a9d8f]),a,3,e)}
 else if(n==='Sidi Saiyyed Jali'){b(20,9,5,0xd9a066,0,4.5,0);for(const a of[-6,0,6]){round(2.6,2.6,.3,0x4a2c1d,x+a,5,z+2.6);for(let k=-2;k<=2;k++){b(.18,5,.2,0xe8c08a,a+k,5,2.9);b(5,.18,.2,0xe8c08a,a,5+k,2.9)}}}
 else if(n==='Jama Masjid'){b(18,6,10,0xe0b47a,0,3,0);[-5,0,5].forEach(a=>round(.2,2.6,3,0xf0d9ac,x+a,7.5,z));[-11,11].forEach(a=>{round(.9,1.2,16,0xd9a066,x+a,8,z);round(0,1.4,2,0xf0d9ac,x+a,17,z)})}
 else if(n==='Bhadra Fort'){b(22,7,6,0xb5523b,0,3.5,0);b(5,4,.4,0x2e1a12,0,2,3.2);[-10,10].forEach(a=>round(3,3.4,11,0x9e4433,x+a,5.5,z));for(let a=-6;a<=6;a+=3)b(1.5,1.2,6,0xb5523b,a,7.6,0)}
 else if(n==='Kalupur Station'){b(24,7,9,0xa8432f,0,3.5,0);b(25,.8,10,0xf1e0c5,0,7.4,0);b(5,12,5,0xa8432f,0,6,0);for(let a=-9;a<=9;a+=3)b(1.4,3,.3,0x2e1a12,a,2,4.6)}
 else if(n==='Gandhi Ashram'){[-7,6].forEach(a=>{b(9,3.5,7,0xf4efe6,a,1.8,-3);round(0,7,3,0xb04a32,x+a,5,z-3,4)});for(let a=-10;a<=10;a+=5)tree(x+a,z+8)}
 else if(n==='Airport'){b(26,.4,8,0x444450,0,.4,6);b(16,5,8,0x8fb4d0,0,2.5,-6);b(12,1.6,1.8,0xffffff,0,2,6);b(2.4,.3,11,0xffffff,0,2,6);b(1.4,3,.3,0xd7263d,-5.5,3,6)}
 else if(n==='Law Garden'){for(let k=0;k<12;k++)tree(x+rnd(-11,11),z+rnd(-11,11))}
 else for(const a of[-7,7])for(const e of[-7,7]){const H=rnd(16,30);b(9,H,9,n==='IIM Ahmedabad'?0xb5523b:0x6fa8c9,a,H/2,e);b(9.5,.6,9.5,0xf1e0c5,a,H,e)}}
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){if(!i)continue;const x=i*40,z=j*40,n=L[i+','+j];
  if(n){places.push({n,x:x+(i>0?-20:20),z});sign(n,x,15,z);box(28,.3,28,0xb9a27e,x,.1,z);
    landmark(n,x,z);
    solids.push([x-11,x+11,z-11,z+11]);continue}
  for(const[a,b]of[[-7,-7],[7,-7],[-7,7],[7,7]]){const h=rnd(4,i>1?24:11);box(12,h,12,pick(tex),x+a,h/2,z+b);box(12.4,.5,12.4,0x7a4f3a,x+a,h,z+b)}
  solids.push([x-13,x+13,z-13,z+13]);tree(x+14,z+rnd(-12,12))}
const std={},P=(c,r=.5,m=0)=>std[c+'_'+r+'_'+m]||(std[c+'_'+r+'_'+m]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}));
function part(geo,mat,x,y,z,p){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);p.add(o);return o}
const ball=(r,mat,x,y,z,p,sx=1,sy=1,sz=1)=>{const o=part(new THREE.SphereGeometry(r,20,16),mat,x,y,z,p);o.scale.set(sx,sy,sz);return o};
const tube=(a,b,l,mat,x,y,z,p)=>part(new THREE.CylinderGeometry(a,b,l,14),mat,x,y,z,p);
function shell(pts,w,mat,p){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)sh.lineTo(pts[i][0],pts[i][1]);
 const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:3});g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);return part(g,mat,0,0,0,p)}
function wheel(x,z,r,p){const w=new THREE.Group(),spin=new THREE.Group();w.position.set(x,r,z);p.add(w);w.add(spin);
 tube(r,r,.3,P(0x151515,.9),0,0,0,spin).rotation.z=Math.PI/2;tube(r*.6,r*.6,.32,P(0xc9ced6,.25,.8),0,0,0,spin).rotation.z=Math.PI/2;box(.34,r*.9,.08,0x555a63,0,0,0,spin);return{w,spin,r,front:z>0}}
const TYPES=[['Rickshaw',0xf2c200,24,18],['Car',0xd7263d,36,22],['Bike',0x1b9aaa,32,28],['Dinosaur',0x4f7d3a,30,20]];
const glassMat=new THREE.MeshStandardMaterial({color:0x9fd0ee,roughness:.1,transparent:true,opacity:.32,depthWrite:false});
function vehicle(t,x,z,a){const g=new THREE.Group(),b=new THREE.Group(),[n,c,top,acc]=TYPES[t],paint=P(t===1?pick([0xd7263d,0x1d4ed8,0xf1f1f1,0x222222,0x0f766e]):c,.25,.5),glass=glassMat;g.add(b);let wh;
 if(t===1){shell([[-2.1,.45],[2.1,.45],[2.15,1],[1.2,1.2],[-1.8,1.25],[-2.15,1.05]],1.9,paint,b);shell([[-1.35,1.25],[1,1.22],[.3,1.95],[-.85,1.97]],1.65,glass,b);shell([[-.8,1.97],[.25,1.95],[.1,2.05],[-.7,2.07]],1.66,paint,b);
  for(const o of[-.65,.65]){box(.45,.18,.1,0xfff6c8,o,.95,2.25,b);box(.45,.18,.1,0xff2222,o,1,-2.27,b)}
  wh=[-1,1].flatMap(o=>[wheel(o,1.35,.45,g),wheel(o,-1.35,.45,g)])}
 else if(t===0){shell([[-1.5,.5],[1,.5],[1.75,.75],[1.55,1.25],[.8,1.2],[.6,.8],[-.6,.8],[-.7,1.4],[-1.5,1.4]],1.7,P(0x1f7a3a,.4,.3),b);shell([[-1.6,2.45],[1.05,2.45],[.8,2.7],[-1.35,2.75]],1.75,paint,b);
  for(const o of[-.85,.85]){tube(.05,.05,1.6,P(0x222222),o,1.75,.85,b);tube(.05,.05,1.2,P(0x222222),o,1.95,-1.4,b)}
  box(1.5,.6,.1,0x1c2a3a,0,1.7,-1.5,b);ball(.16,P(0xfff6c8,.2),0,1,1.8,b);
  wh=[wheel(0,1.35,.4,g),wheel(-.95,-1,.4,g),wheel(.95,-1,.4,g)]}
 else if(t===3){const m=P(0x4f7d3a,.8);ball(1.3,m,0,2.6,0,b,1,1,1.6);ball(.8,m,0,4,2.3,b,.9,.8,1.5);tube(.45,.7,1.8,m,0,3.3,1.7,b).rotation.x=.7;tube(.1,.8,3.6,m,0,2.6,-3,b).rotation.x=-1.4;for(const o of[-.8,.8]){tube(.35,.25,2.4,m,o,1.2,0,b);ball(.14,P(0xffd23f),o*.6,4.3,3,b)}wh=[]}
 else{ball(.45,paint,0,1.05,.35,b,.8,.75,1.5);box(.45,.2,1.1,0x151515,0,1.1,-.6,b);box(.4,.4,.9,0x555a63,0,.7,0,b);
  tube(.06,.06,1.2,P(0xc9ced6,.2,.9),0,1,1.05,b).rotation.x=-.5;box(1,.08,.08,0x222222,0,1.6,.75,b);ball(.15,P(0xfff6c8,.2),0,1.35,1,b);
  wh=[wheel(0,1.2,.5,g),wheel(0,-1.2,.5,g)]}
 g.position.set(x,0,z);g.rotation.y=a;scene.add(g);return{g,b,wh,t,n,top,acc,v:0,s:0,a}}
let car=null;
const parked=[vehicle(1,-102,28,Math.PI/2),vehicle(2,-92,16,0),vehicle(0,-112,16,0),vehicle(1,62,28,Math.PI/2),vehicle(2,-22,-60,0),vehicle(0,58,-12,0)];
const man=new THREE.Group(),skin=P(0xb9784f,.7),shirt=P(0x1d3f8f,.8),jeans=P(0x26334d,.9),hair=P(0x17100c,.6),white=P(0xf5f2ea,.3),lip=P(0x8e4a3f,.5);
tube(.34,.27,.72,shirt,0,1.32,0,man).scale.z=.65;ball(.34,shirt,0,1.66,0,man,1,.4,.65);ball(.27,jeans,0,.96,0,man,1,.6,.7);tube(.09,.1,.18,skin,0,1.84,0,man);
const head=new THREE.Group();head.position.set(0,2.1,0);man.add(head);ball(.25,skin,0,0,0,head,.92,1.12,.95);ball(.17,skin,0,-.12,.05,head,1,.8,1);
ball(.265,hair,0,.09,-.045,head,.97,.95,.98);ball(.17,hair,0,.22,.07,head,1.2,.55,1);
for(const o of[-1,1]){ball(.042,white,o*.085,.025,.213,head,1.2,.75,.6);ball(.021,P(0x2a1608,.2),o*.085,.025,.243,head);box(.11,.022,.03,0x17100c,o*.09,.085,.232,head);ball(.055,skin,o*.232,0,0,head,.5,1.1,.8)}
ball(.04,skin,0,-.045,.242,head,.8,1.3,1);ball(.055,lip,0,-.135,.205,head,1.3,.3,.6);ball(.12,hair,0,-.19,.105,head,1.1,.55,.9);
function limb(x,y,u,l,um,lm,end){const a=new THREE.Group(),k=new THREE.Group();a.position.set(x,y,0);man.add(a);tube(u,u*.85,.46,um,0,-.23,0,a);k.position.y=-.46;a.add(k);tube(u*.8,l,.44,lm,0,-.22,0,k);end(k);return{a,k}}
const legs=[-.15,.15].map(x=>limb(x,.95,.14,.09,jeans,jeans,k=>box(.19,.12,.36,0xf5f2ea,0,-.45,.07,k)));
const arms=[-.43,.43].map(x=>limb(x,1.66,.1,.055,shirt,skin,k=>ball(.075,skin,0,-.48,0,k,.8,1.2,1)));
man.position.set(-102,0,23);man.rotation.y=Math.PI/2;scene.add(man);
let gait=0,jy=0,vy=0;
function pose(t){
 if(car){const bike=car.t===2||car.t===3;man.visible=true;man.scale.set(.8,.8,.8);
  man.position.copy(car.g.position);man.rotation.y=car.a;const off=bike?-.45:.15;man.position.x+=Math.sin(car.a)*off;man.position.z+=Math.cos(car.a)*off;man.position.y=car.t===3?2.9:car.t===1?.15:.3;
  legs.forEach(l=>{l.a.rotation.x=-1.4;l.k.rotation.x=1.4});arms.forEach(l=>{l.a.rotation.x=-1.1;l.k.rotation.x=-.2});return}
 man.visible=true;man.scale.set(1,1,1);man.position.y=jy;const sw=Math.sin(gait)*t;
 legs.forEach((l,i)=>{const q=i?sw:-sw;l.a.rotation.x=jy?-.5:q;l.k.rotation.x=jy?1:Math.max(0,q)});arms.forEach((l,i)=>{l.a.rotation.x=i?-sw:sw;l.k.rotation.x=-.25-t*.5})}
const lane=()=>-180+40*(Math.random()*10|0);
const traffic=[...Array(26)].map((_,i)=>{const ax=i%2,l=lane(),dir=Math.random()<.5?1:-1,p=rnd(30,170)*(i%4<2?1:-1);
  const o=vehicle(i%3,0,0,ax?(dir>0?0:Math.PI):(dir>0?Math.PI/2:-Math.PI/2));Object.assign(o,{ax,l:l+dir*(ax?-2.5:2.5),p,dir});
  if(!ax){o.l=(BR.includes(l)?l:pick(BR))+dir*2.5}return o});
const cows=[...Array(14)].map(()=>{const g=new THREE.Group();box(1.3,1.2,2.4,0xf4efe6,0,1.3,0,g);box(.8,.8,.9,0xd8cbb5,0,2,1.4,g);[-.4,.4].forEach(a=>[-.8,.8].forEach(b=>box(.25,.8,.25,0x5a4636,a,.4,b,g)));
g.position.set(pick([-1,1])*(20+40*(Math.random()*4|0))+rnd(-3,3),0,rnd(-170,170));g.rotation.y=rnd(0,6);scene.add(g);return g});
const cops=[];
const beam=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,60,16,1,true),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.4,side:2}));scene.add(beam);
let cash=0,heat=0,hit=0,on=false,msg='',msgT=0,m=0,st=0,goal,left=0,hold=0,thief=null,nitro=100;
try{m=+localStorage.getItem('amd-m')||0}catch(e){}
const say=t=>{msg=t;msgT=4};
const at=n=>places.find(p=>p.n===n);
const kites=[];
const NAMES=['First fare','Night market delivery','Chor pakdo','Uttarayan kites','Ashram escape'];
function mark(p){goal=p;beam.position.set(p.x,30,p.z)}
function setup(){st=0;left=0;hold=0;if(thief){scene.remove(thief.g);thief=null}kites.splice(0).forEach(k=>scene.remove(k));
 if(m===0)mark(at('Kalupur Station'));
 else if(m===1)mark(at('Manek Chowk'));
 else if(m===2){thief=vehicle(1,-60,-20,0);thief.tx=-60;thief.tz=20}
 else if(m===3){for(let i=0;i<8;i++){const k=box(2,2,.2,pick([0xff3d7f,0x3dd6ff,0x7dff5a]),pick([-1,1])*(20+40*(Math.random()*4|0)),2.5,rnd(-170,170));k.rotation.z=Math.PI/4;kites.push(k)}left=150}
 else if(m===4){mark(at('Gandhi Ashram'));heat=3}
 else mark(pick(places))}
function win(r){cash+=r;m++;say('Mission passed! +₹'+r);try{localStorage.setItem('amd-m',m)}catch(e){}setup()}
function fail(t){say(t+' Try again.');setup()}
function mission(dt,p){
 if(left>0&&(left-=dt)<=0)return fail('Time up.');
 const near=goal&&Math.hypot(p.x-goal.x,p.z-goal.z)<7&&(!car||Math.abs(car.v)<7);
 if(m===0||m===1){if(near){if(!st){st=1;mark(at(m?'IIM Ahmedabad':'Sidi Saiyyed Jali'));left=m?45:35;say(m?'Deliver the fafda jalebi. No crashes!':'“Sidi Saiyyed jaldi, bhai!”')}else win(m?1500:800)}}
 else if(m===2){const t=thief.g.position,dx=thief.tx-t.x,dz=thief.tz-t.z,d=Math.hypot(dx,dz),s=17*dt;
  if(d<=s){t.set(thief.tx,0,thief.tz);const o=pick([[40,0],[-40,0],[0,40],[0,-40]].map(([a,b])=>[t.x+a,t.z+b]).filter(([a,b])=>a<=-20&&a>=-180&&Math.abs(b)<=180));[thief.tx,thief.tz]=o}
  else{t.x+=dx/d*s;t.z+=dz/d*s;thief.g.rotation.y=Math.atan2(dx,dz)}
  mark({n:'the thief',x:t.x,z:t.z});if(t.distanceTo(p)<12)hold+=dt;if(hold>6)win(2000)}
 else if(m===3){for(let i=kites.length;i--;){kites[i].rotation.y+=dt*3;const k=kites[i].position;if(Math.hypot(k.x-p.x,k.z-p.z)<4){scene.remove(kites[i]);kites.splice(i,1);cash+=100}}
  if(!kites.length)win(1500);else{const k=kites[0].position;mark({n:'kites ('+kites.length+' left)',x:k.x,z:k.z})}}
 else if(m===4){if(near&&!heat)win(5000)}
 else if(near){const f=500;cash+=f;say('Fare ₹'+f);mark(pick(places.filter(q=>q!==goal)))}}
const blocked=(x,z,r=1.2)=>Math.abs(x)>184||Math.abs(z)>184||(Math.abs(x)<14&&!bridge(z))||solids.some(s=>x>s[0]-r&&x<s[1]+r&&z>s[2]-r&&z<s[3]+r);
const K={},map={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
const toggle=()=>{if(car){if(Math.abs(car.v)>3)return say('Slow down before getting out');car.v=0;const p=car.g.position;man.position.copy(p);for(const s of[3,-3]){const x=p.x+Math.cos(car.a)*s,z=p.z-Math.sin(car.a)*s;if(!blocked(x,z,.5)){man.position.set(x,0,z);break}}man.rotation.y=car.a;man.visible=true;car=null}
  else{const v=[...parked,...traffic,...cops].find(v=>Math.hypot(v.g.position.x-man.position.x,v.g.position.z-man.position.z)<5);if(!v)return say('Walk up to a vehicle');const i=traffic.indexOf(v);if(i>=0){traffic.splice(i,1);parked.push(v);heat=Math.min(5,heat+1)}const j=cops.indexOf(v);if(j>=0){cops.splice(j,1);parked.push(v);heat=Math.min(5,heat+2)}car=v;jy=vy=0;say('You took the '+v.n)}};
const set=(k,v)=>{if(k==='e'){if(v&&on)toggle()}else K[k]=v};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();if(!e.repeat)set(map[k]||k,true)});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();set(map[k]||k,false)});
addEventListener('blur',()=>{for(const k in K)K[k]=false});
document.querySelectorAll('.pad button').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);set(b.dataset.k,true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(b.dataset.k,false)});
let J=0,au,osc,vol;
const stick=$('stick'),knob=stick.firstElementChild;
const move=e=>{const r=stick.getBoundingClientRect();J=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/45));knob.style.transform=`translateX(${J*40}px)`};
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))move(e)};
stick.onpointerup=stick.onpointercancel=()=>{J=0;knob.style.transform=''};
$('go').onclick=()=>{on=true;$('start').hidden=true;setup();
 try{au=new(window.AudioContext||window.webkitAudioContext)();osc=au.createOscillator();vol=au.createGain();osc.type='sawtooth';vol.gain.value=.015;osc.connect(vol).connect(au.destination);osc.start()}catch(e){}};
function crash(n,t){if(hit>0)return;hit=1.2;heat=Math.min(5,heat+n);say(t);if(m===1&&st)fail('The jalebi spilled.');if(car)car.v*=-.3}
function step(dt){
  hit-=dt;msgT-=dt;const turn=(K.a?1:0)-(K.d?1:0)||-J,gas=(K.w?1:0)-(K.s?1:0);
  let stride=0;
  if(car){const c=car,p=c.g.position,boost=K.n&&nitro>0&&gas>0;nitro=Math.max(0,Math.min(100,nitro+(boost?-35:8)*dt));
    let vx=Math.sin(c.a)*c.v+Math.cos(c.a)*c.s,vz=Math.cos(c.a)*c.v-Math.sin(c.a)*c.s;
    c.a+=turn*dt*(c.t===1?2:2.4)*Math.max(-1,Math.min(1,c.v/9))/(1+Math.abs(c.v)/60);
    c.v=vx*Math.sin(c.a)+vz*Math.cos(c.a);c.s=(vx*Math.cos(c.a)-vz*Math.sin(c.a))*Math.exp(-dt*(K[' ']?1.2:7));
    c.v+=gas*(gas<0&&c.v>0?40:c.acc*(boost?2:1))*dt;c.v*=Math.exp(-dt*(K[' ']?1.6:gas?.45:2.5));c.v=Math.max(-9,Math.min(c.top*(boost?1.4:1),c.v));
    vx=Math.sin(c.a)*c.v+Math.cos(c.a)*c.s;vz=Math.cos(c.a)*c.v-Math.sin(c.a)*c.s;const x=p.x+vx*dt,z=p.z+vz*dt;
    if(blocked(x,z)){if(Math.abs(c.v)>14)crash(1,'Crash!');c.v*=-.3;c.s*=-.3}else p.set(x,0,z);
    c.g.rotation.y=c.a;c.b.rotation.z=(c.t===2?-1:1)*turn*Math.min(1,Math.abs(c.v)/20)*(c.t===2?.3:.05);
    c.wh.forEach(w=>{w.spin.rotation.x+=c.v*dt/w.r;if(w.front)w.w.rotation.y=turn*.45})}
  else{man.rotation.y+=turn*dt*3.2;const sp=K.n?10:5,x=man.position.x+Math.sin(man.rotation.y)*gas*sp*dt,z=man.position.z+Math.cos(man.rotation.y)*gas*sp*dt;if(!blocked(x,z,.5))man.position.set(x,jy,z);
    if(K[' ']&&!jy)vy=7;if(vy||jy){vy-=20*dt;jy=Math.max(0,jy+vy*dt);if(!jy)vy=0}
    if(gas){gait+=dt*sp*1.7;stride=K.n?1:.6}}
  pose(stride);
  const me=(car?car.g:man).position;
  if(K.h)cows.forEach(w=>{const d=w.position.distanceTo(me);if(d<14){w.position.x+=(w.position.x-me.x)/d*dt*9;w.position.z+=(w.position.z-me.z)/d*dt*9}});
  traffic.forEach(o=>{const q=o.ax?new THREE.Vector3(o.l,0,o.p+o.dir*5):new THREE.Vector3(o.p+o.dir*5,0,o.l);
    if(q.distanceTo(me)>6)o.p+=o.dir*11*dt;if(Math.abs(o.p)>180)o.p=-180*o.dir;
    o.g.position.set(o.ax?o.l:o.p,0,o.ax?o.p:o.l);if(car&&o.g.position.distanceTo(me)<2.8&&Math.abs(car.v)>6)crash(1,'You hit traffic')});
  cows.forEach(w=>{if(car&&Math.abs(car.v)>4&&w.position.distanceTo(me)<2.6)crash(2,'You bumped a cow. Police are angry.')});
  while(cops.length<heat){const c=vehicle(1,0,0,0);box(1.4,.3,.5,0x2255ff,0,2.2,0,c.g);c.g.position.set(me.x>0?180:-180,0,pick(BR));cops.push(c)}
  cops.forEach((c,i)=>{const p=c.g.position,dx=me.x-p.x,dz=me.z-p.z,d=Math.hypot(dx,dz),s=(17+heat*2)*dt;
    const tries=[[dx/d,dz/d],[Math.sign(dx),0],[0,Math.sign(dz)],[0,i%2?1:-1]];
    for(const[a,b]of tries){if((a||b)&&!blocked(p.x+a*s,p.z+b*s,.6)){p.x+=a*s;p.z+=b*s;c.g.rotation.y=Math.atan2(a,b);break}}
    if(d<3.5&&(!car||Math.abs(car.v)<8)){cash=Math.max(0,cash-500);say('Challan! ₹500 fine');heat=0}
    if(d>110&&heat&&Math.random()<dt*.15){heat--;say('You lost one of them')}});
  while(cops.length>heat)scene.remove(cops.pop().g);
  mission(dt,me);
}
const mc=$('map').getContext('2d');
function draw(me){mc.clearRect(0,0,260,260);mc.save();mc.translate(130,130);mc.scale(1.3,1.3);mc.translate(-me.x,-me.z);
  mc.fillStyle='#3f8fb0';mc.fillRect(-14,-200,28,400);mc.fillStyle='#999';for(let v=-180;v<=180;v+=40){mc.fillRect(v-2,-180,4,360);mc.fillRect(-180,v-2,166,4);mc.fillRect(14,v-2,166,4)}BR.forEach(z=>mc.fillRect(-15,z-4,30,8));
  const dot=(p,c,r)=>{mc.fillStyle=c;mc.beginPath();mc.arc(p.x,p.z,r,0,7);mc.fill()};cops.forEach(c=>dot(c.g.position,'#36f',4));
  if(!goal){dot(me,'#fff',4);mc.restore();return}const dx=goal.x-me.x,dz=goal.z-me.z,d=Math.hypot(dx,dz),k=Math.min(1,85/d);dot({x:me.x+dx*k,z:me.z+dz*k},'#ffd23f',6);dot(me,'#fff',4);mc.restore()}
function resize(){R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
let last=0;const look=new THREE.Vector3();
function frame(t){requestAnimationFrame(frame);const dt=Math.min((t-last)/1000||0,.05);last=t;if(on)step(dt);
  const o=car?car.g:man,a=o.rotation.y,p=o.position;
  const f=cam.aspect<1?1.4:1,D=(car?13:6.5)*f;look.set(p.x-Math.sin(a)*D,(car?7:3.8)*f,p.z-Math.cos(a)*D);cam.position.lerp(look,Math.min(1,dt*5)||1);cam.lookAt(p.x,car?2:1.8,p.z);
  const night=(1-Math.cos(t/40000))/2;scene.background.setHex(0xf6a96b).lerp(new THREE.Color(0x141b3c),night);scene.fog.color.copy(scene.background);sun.intensity=.7-night*.6;
  if(osc){osc.frequency.value=45+Math.abs(car?car.v*4:0);vol.gain.value=car?.015:0}
  $('top').textContent=`₹${cash}   ${'★'.repeat(heat)}   ${car?car.n+' '+Math.abs(car.v*3|0)+' km/h  N₂O '+(nitro|0):'On foot'}`;
  $('job').textContent=(rush?`RUSH ${Math.ceil(rush.t)}s · Score ${rush.score} · x${rush.combo}`:NAMES[m]||'Free roam')+': '+(goal?goal.n:'')+(left>0?` (${Math.ceil(left)}s)`:'');$('note').textContent=msgT>0?msg:'';
  draw(p);R.render(scene,cam)}
requestAnimationFrame(frame);

// Zyrac, people, animals and dinosaurs
let hp=100,chips=0,rex=false,barkT=0;
function board(t,sub,x,z,ry){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#0d0d0d';g.fillRect(0,0,512,256);g.fillStyle='#ff6a00';g.fillRect(0,0,512,16);g.textAlign='center';g.font='bold 92px sans-serif';g.fillText(t,256,120);g.fillStyle='#fff';g.font='italic 32px serif';g.fillText(sub,256,185);g.font='24px sans-serif';g.fillText('Instagram: zyrac__',256,232);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(14,7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:2}));m.position.set(x,9,z);m.rotation.y=ry;scene.add(m);box(.4,6,.4,0x333333,x,3,z);return m}
[['ZYRAC','Your Best Digital Self',-102,14,0],['ZYRAC','Website chahiye? Zyrac hai na!',-60,66,0],['ZYRAC','Software firm, full swag',26,-20,Math.PI/2],['ZYRAC','Dukaan online lao, boss',100,26,0],['ZYRAC','App ka idea? Baat karo',-140,-54,0],['ZYRAC','Code humara, naam tumhara',60,106,0]].forEach(a=>board(...a));
const blimp=new THREE.Group();ball(5,P(0xff6a00,.4),0,0,0,blimp,1,1,2.4);box(.4,5,4,0x111111,0,0,-11,blimp);scene.add(blimp);
const ad=board('ZYRAC','Your Best Digital Self',0,0,Math.PI/2);ad.position.set(5.4,0,0);ad.scale.set(1.2,.8,1);blimp.add(ad);
const LINES=['Zyrac: Your Best Digital Self','Website slow? Zyrac ko bolo!','Dukaan chhoti, sapne bade. Online aao.','Built by Zyrac. Follow zyrac__'];
const spot=()=>[pick([-1,1])*(20+40*(Math.random()*4|0)),rnd(-170,170)];
const coins=[...Array(10)].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.25,20),P(0xff6a00,.3,.5));m.rotation.x=Math.PI/2;const[x,z]=spot();m.position.set(x,1.5,z);scene.add(m);return m});

function beast(kind,x,z){const g=new THREE.Group(),legs=[];const col={dog:0xb07a45,cat:0x555560,rex:0x4f7d3a}[kind],m=P(col,.8),k={dog:1,cat:.6,rex:3.4}[kind];
 if(kind==='rex'){ball(.55,m,0,1.3,0,g,1,1,1.6);ball(.35,m,0,2,.85,g,.9,1,1);ball(.36,m,0,2.25,1.25,g,.9,.8,1.5);box(.5,.08,.6,0x7a1f1f,0,2.08,1.4,g);
  tube(.05,.35,1.6,m,0,1.3,-1.35,g).rotation.x=-1.4;for(const o of[-.3,.3]){legs.push(box(.3,1.1,.4,col,o,.55,0,g));box(.12,.4,.12,col,o*1.3,1.3,.75,g);ball(.07,P(0xffd23f),o*.8,2.4,1.5,g)}}
 else{ball(.3,m,0,.65,0,g,1,1,1.9);ball(.27,m,0,.98,.62,g);for(const o of[-.14,.14]){box(.1,.22,.08,col,o,1.25,.62,g);ball(.035,P(0x111111),o*.7,1.02,.87,g);for(const e of[-.35,.35])legs.push(box(.12,.55,.12,col,o,.27,e,g))}tube(.04,.06,.6,m,0,.95,-.7,g).rotation.x=-.8}
 g.scale.set(k,k,k);g.position.set(x,0,z);scene.add(g);return{g,legs,kind,hx:x,hz:z,a:rnd(0,6),cool:0}}
const beasts=[...Array(8)].map(()=>beast('dog',...spot())).concat([...Array(8)].map(()=>beast('cat',...spot())),[[60,110],[100,-60],[-140,60]].map(p=>beast('rex',...p)));

const peds=[...Array(16)].map((_,i)=>{const p=man.clone();const v=pick([-1,1])*(20+40*(Math.random()*4|0));p.position.set(v+(i%2?5.5:-5.5),0,rnd(-170,170));p.scale.set(.95,.95,.95);scene.add(p);return{g:p,dir:i%2?1:-1,down:0}});
const legAt=legs.map(l=>man.children?man.children.indexOf(l.a):-1);

function hurt(n,t){hp-=n;say(t);if(hp<=0){hp=100;heat=0;cash=Math.max(0,cash-300);if(car){car.v=0;car=null}man.position.set(-102,0,23);say('Hospital bill ₹300. Back to start.')}}
function extras(dt){
 const me=(car?car.g:man).position,speed=car?Math.abs(car.v):0,onRex=car&&car.t===3,T=performance.now()/1000;
 hp=Math.min(100,hp+dt*2);barkT-=dt;
 blimp.position.set(Math.sin(T/25)*120,38,Math.cos(T/25)*120);blimp.rotation.y=T/25+Math.PI/2;
 coins.forEach(c=>{if(!c.visible)return;c.rotation.z+=dt*3;if(Math.hypot(c.position.x-me.x,c.position.z-me.z)<3){c.visible=false;chips++;cash+=200;say(LINES[chips%LINES.length]);
   if(chips===10&&!rex){rex=true;parked.push(vehicle(3,me.x+Math.sin(T)*4,me.z+Math.cos(T)*4,0));say('All Zyrac coins! Your dinosaur is here. Press In/Out near it.')}}});
 peds.forEach(o=>{const p=o.g.position;if(o.down>0){o.down-=dt;if(o.down<=0)o.g.rotation.x=0;return}
  const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<2&&speed>6){o.down=5;o.g.rotation.x=-1.5;crash(2,'You knocked someone down! Police!');return}
  const run=d<10&&speed>8;p.z+=o.dir*(run?7:2)*dt;if(Math.abs(p.z)>178){o.dir*=-1;p.z=Math.sign(p.z)*178}o.g.rotation.y=o.dir>0?0:Math.PI;
  legAt.forEach((n,i)=>{const l=o.g.children&&o.g.children[n];if(l)l.rotation.x=Math.sin(T*(run?14:6))*(i?.6:-.6)})});
 beasts.forEach(b=>{const p=b.g.position,dx=me.x-p.x,dz=me.z-p.z,d=Math.hypot(dx,dz);b.cool-=dt;let s=b.kind==='rex'?3:2,a=null;
  if(b.kind==='rex'&&d<28&&!onRex&&Math.hypot(me.x-b.hx,me.z-b.hz)<45){a=Math.atan2(dx,dz);s=12;if(d<5&&b.cool<=0){b.cool=2;hurt(30,'Dinosaur attack! Bhaago!');if(car)car.v*=-.6}}
  else if(b.kind==='dog'&&d<14&&d>2&&(!car||car.t===2)){a=Math.atan2(dx,dz);s=8;if(barkT<=0){barkT=6;say('Bhow bhow! A dog is chasing you.')}}
  else if(b.kind==='dog'&&d<=2&&!car&&b.cool<=0){b.cool=4;hurt(5,'Dog bite!')}
  else if(b.kind==='cat'&&d<8){a=Math.atan2(-dx,-dz);s=9}
  if(a===null){if(Math.random()<dt*.4)b.a=rnd(0,6);if(Math.hypot(p.x-b.hx,p.z-b.hz)>18)b.a=Math.atan2(b.hx-p.x,b.hz-p.z)}else b.a=a;
  const x=p.x+Math.sin(b.a)*s*dt,z=p.z+Math.cos(b.a)*s*dt;if(!blocked(x,z,.5))p.set(x,0,z);else b.a+=2;
  b.g.rotation.y=b.a;b.legs.forEach((l,i)=>l.rotation.x=Math.sin(T*s*2+i*2)*.5)});
 $('ex').textContent=`Health ${hp|0}   Zyrac coins ${chips}/10`;
}
const baseStep=step;step=function(dt){baseStep(dt);extras(dt)};

// drivers in every moving vehicle, and the don
function driver(v){const d=new THREE.Group(),sh=P(pick([0xffffff,0x2a9d8f,0xe2493b,0x444466]),.8);
 tube(.3,.25,.7,sh,0,1.3,0,d);ball(.25,skin,0,1.95,0,d);ball(.26,hair,0,2.05,-.04,d,1,.85,1);
 for(const o of[-1,1]){ball(.035,hair,o*.09,1.98,.23,d);tube(.07,.05,.65,sh,o*.33,1.35,.28,d).rotation.x=-1.1}
 d.scale.set(.8,.8,.8);d.position.set(0,v.t===2?.3:.2,v.t===2?-.35:v.t===0?.5:0);v.g.add(d);return d}
const don=vehicle(1,60,20,0);don.tx=60;don.tz=60;
const boss=new THREE.Group(),green=P(0x4c6b2f,.7),kurta=P(0x6e1230,.8),gold=P(0xffc53d,.3,.8);
ball(.55,kurta,0,2.3,-.1,boss,1,1.2,.8);ball(.34,green,0,3.15,0,boss);box(.4,.2,.75,green,0,3.05,.45,boss);box(.36,.05,.6,0xffffff,0,2.93,.5,boss);
for(const o of[-.17,.17]){ball(.11,P(0xffd23f),o,3.42,.12,boss);box(.05,.1,.05,0x111111,o,3.42,.23,boss)}
part(new THREE.TorusGeometry(.33,.05,8,24),gold,0,2.6,.3,boss);boss.position.set(0,-.2,-.6);don.g.add(boss);
let near=0,got=0;
const oldExtras=extras;extras=function(dt){oldExtras(dt);
 [...traffic,...cops,thief].forEach(v=>{if(v&&!v.d)v.d=driver(v)});
 parked.forEach(v=>{if(v.d){v.g.remove(v.d);v.d=null}});
 const p=don.g.position,me=(car?car.g:man).position,dx=don.tx-p.x,dz=don.tz-p.z,d=Math.hypot(dx,dz),sp=(got>0?10:15)*dt;
 if(d<=sp){p.set(don.tx,0,don.tz);[don.tx,don.tz]=pick([[40,0],[-40,0],[0,40],[0,-40]].map(([a,b])=>[p.x+a,p.z+b]).filter(([a,b])=>a>=20&&a<=180&&Math.abs(b)<=180))}
 else{p.set(p.x+dx/d*sp,0,p.z+dz/d*sp);don.g.rotation.y=Math.atan2(dx,dz)}
 got-=dt;const r=p.distanceTo(me);
 if(got<=0&&r<14){if(!near)say('Magan Magarmachh ne Zyrac ka laptop uthaya! Stay close!');near+=dt;
  if(near>6){near=0;got=60;cash+=3000;say('Zyrac laptop wapas! +₹3000. Magan: "Agli baar dekh lunga."')}
  if(r<3&&hit<=0){hit=1.5;hurt(10,'Magan ki gaadi ne takkar maari!')}}
 else if(r>30)near=0};

// impact physics
const MASS=[1,1.8,.45,4];
const loose=[],fly=(m,vx,vy,vz)=>Object.assign(m.userData||(m.userData={}),{vx,vy,vz,live:true});
const props=[...Array(70)].map((_,i)=>{const v=pick([-1,1])*(20+40*(Math.random()*4|0))+pick([-3.6,3.6]),m=i%2?tube(.5,.5,1.1,P(0x1d6fb8,.5),v,.55,rnd(-170,170),scene):box(1,1,1,0xb8813f,v,.5,rnd(-170,170));loose.push(m);return m});
const RAMPS=[[-60,70],[60,-40],[-140,-60],[102,20],[-102,-60]];
RAMPS.forEach(([x,z])=>{const along=x%40!==0&&Math.abs(x%40)!==20;const r=box(6,.3,6,0xff6a00,x,.7,z);r.rotation[along?'z':'x']=.22});
let air=0,rise=0,dmg=0,last_v=0,lastCar=null,smokeT=0;
const puffs=[...Array(12)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.45,8,8),new THREE.MeshBasicMaterial({color:0x444444,transparent:true,opacity:.5}));m.visible=false;scene.add(m);return m});
function physics(dt){
 if(car!==lastCar){lastCar=car;air=rise=0;dmg=car?car.dmg||0:0;last_v=0}
 const all=[...parked,...traffic,...cops,don,...(thief?[thief]:[])];
 traffic.forEach(o=>{if(o.kx||o.kz){o.g.position.x+=o.kx;o.g.position.z+=o.kz;const k=Math.exp(-dt*.8);o.kx*=k;o.kz*=k}});
 all.forEach(o=>{if(o===car||!o.px&&!o.pz)return;const p=o.g.position,x=p.x+o.px*dt,z=p.z+o.pz*dt;if(!blocked(x,z))p.set(x,0,z);else{o.px*=-.4;o.pz*=-.4}o.g.rotation.y+=o.spin*dt;if(o!==don)o.a=o.g.rotation.y;const k=Math.exp(-dt*2.5);o.px*=k;o.pz*=k;o.spin*=k});
 if(car){const p=car.g.position,m=MASS[car.t],vx=Math.sin(car.a)*car.v,vz=Math.cos(car.a)*car.v,speed=Math.abs(car.v);
  if(Math.abs(last_v)>14&&car.v*last_v<0)dmg+=Math.abs(last_v)*.7;
  all.forEach(o=>{if(o===car)return;const q=o.g.position,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1;if(d>3||air>1.5)return;
   const hitSpeed=(vx*dx+vz*dz)/d;p.x-=dx/d*(3-d)*.5;p.z-=dz/d*(3-d)*.5;if(hitSpeed<3)return;
   const M2=MASS[o.t],j=1.5*hitSpeed*m/(m+M2);
   if(traffic.includes(o)){o.kx=(o.kx||0)+dx/d*j*.25;o.kz=(o.kz||0)+dz/d*j*.25}
   o.px=dx/d*j;o.pz=dz/d*j;o.spin=rnd(-4,4)*j/15;car.v*=1-Math.min(.8,M2/(m+M2));dmg+=hitSpeed*M2/m*.5});
  loose.forEach(b=>{const q=b.position;if(Math.hypot(q.x-p.x,q.z-p.z)<2.2&&speed>4&&q.y<air+2&&!(b.userData&&b.userData.live)){fly(b,vx*1.1+rnd(-4,4),5+speed*.2,vz*1.1+rnd(-4,4));car.v*=1-.06/m}});
  if(!air&&!rise&&car.v>12&&RAMPS.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<3.5))rise=car.v*.34;
  if(air||rise){rise-=22*dt;air+=rise*dt;if(air<=0){if(rise<-13){dmg+=8;say('Kya landing thi!')}else say('Jhakaas jump! +₹100');cash+=100;air=rise=0}}
  p.y=air;
  const acc=(car.v-last_v)/Math.max(dt,.001);car.b.rotation.x+=(Math.max(-.08,Math.min(.08,-acc*.0035))-car.b.rotation.x)*Math.min(1,dt*8);
  car.b.position.y=air?0:Math.sin(performance.now()/45)*speed*.0015;
  dmg=Math.min(100,dmg);car.dmg=dmg;if(dmg>60)car.v=Math.min(car.v,dmg>=100?0:car.top*.55);
  if(dmg>=100&&speed<1&&msgT<=0)say('Engine dead. Get out and take another ride.');
  if(dmg>60&&(smokeT-=dt)<=0){smokeT=.12;const s=puffs.find(s=>!s.visible);if(s){s.visible=true;s.position.set(p.x,p.y+1.6,p.z);s.scale.set(1,1,1)}}
  last_v=car.v;$('ex').textContent+=`   Damage ${dmg|0}%`}
 puffs.forEach(s=>{if(s.visible){s.position.y+=dt*3;s.scale.x=s.scale.y=s.scale.z+=dt*1.5;if(s.scale.x>3)s.visible=false}});
 peds.forEach(o=>{if(car&&o.down>4.9&&!(o.g.userData&&o.g.userData.live))fly(o.g,Math.sin(car.a)*car.v*.7,6,Math.cos(car.a)*car.v*.7)});
 [...loose,...peds.map(o=>o.g)].forEach(b=>{const u=b.userData;if(!u||!u.live)return;const q=b.position,ground=loose.includes(b)?.5:0;u.vy-=22*dt;const x=q.x+u.vx*dt,z=q.z+u.vz*dt;if(blocked(x,z,.3)){u.vx*=-.5;u.vz*=-.5}else{q.x=x;q.z=z}q.y+=u.vy*dt;b.rotation.z+=u.vx*dt*.3;
  if(q.y<ground){q.y=ground;u.vy*=-.4;u.vx*=.6;u.vz*=.6;if(Math.abs(u.vy)<1.5){u.live=false;if(!ground)b.rotation.z=0}}});
}
const prevStep=step;step=function(dt){prevStep(dt);physics(dt)};

// road rules, fuel, solid bodies, phone performance
let fuel=100,clock=0;
const lamp=[0,1].map(()=>new THREE.MeshBasicMaterial({color:0x22dd55}));
for(const x of[-100,-60,60,100])for(const z of[-100,-20,60,140]){box(.3,5,.3,0x222222,x+6,2.5,z+6);box(.8,.8,.3,lamp[1],x+6,5.2,z+6);box(.3,.8,.8,lamp[0],x+6,4.2,z+6)}
const PUMPS=[[-106,62],[106,-62],[-66,-106]];
PUMPS.forEach(([x,z])=>{box(1,2.4,1,0x1faa59,x,1.2,z);box(6,.4,5,0xff6a00,x,4.6,z);box(.3,4.6,.3,0xdddddd,x+2.6,2.3,z);sign('PETROL',x,7,z)});
const roadStep=step;step=function(dt){
 clock+=dt;const green=Math.floor(clock/8)%2;lamp.forEach((m,i)=>m.color.setHex(i===green?0x22dd55:0xff3344));
 const before=traffic.map(o=>o.p),me=(car?car.g:man).position,old=car?car.v:0,h0=hit;
 if(car&&fuel<=0)K.w=false;
 roadStep(dt);
 traffic.forEach((o,i)=>{const p=o.g.position,fx=o.ax?0:o.dir,fz=o.ax?o.dir:0;
  const ahead=q=>{const dx=q.x-p.x,dz=q.z-p.z,f=dx*fx+dz*fz;return f>0&&f<7&&Math.abs(dx*fz-dz*fx)<2};
  const d=(((20-before[i])*o.dir)%40+40)%40,red=(o.ax?1:0)!==green&&d>6&&d<8;
  if(red||ahead(me)||peds.some(e=>ahead(e.g.position))||traffic.some(t=>t!==o&&t.ax===o.ax&&t.dir===o.dir&&ahead(t.g.position))){const back=before[i]-o.p;if(Math.abs(back)<2){o.p=before[i];p.x+=fx*back;p.z+=fz*back}}});
 if(car){
  if(car.t!==3){fuel=Math.max(0,fuel-Math.abs(car.v)*dt*.028);if(fuel<=0&&msgT<=0)say('Petrol khatam! Walk, or take another vehicle.')}
  if(PUMPS.some(([x,z])=>Math.hypot(x-me.x,z-me.z)<8)&&Math.abs(car.v)<3&&fuel<99&&cash>0){const f=Math.min(100-fuel,dt*30);fuel+=f;cash=Math.max(0,cash-Math.ceil(f*3));say('Refuelling…')}
 }else{
  [...parked,...traffic,...cops,don].forEach(v=>{const q=v.g.position,dx=man.position.x-q.x,dz=man.position.z-q.z,d=Math.hypot(dx,dz)||1;
   if(d<2.3&&jy<1.6){const x=q.x+dx/d*2.3,z=q.z+dz/d*2.3;if(!blocked(x,z,.4)){man.position.x=x;man.position.z=z}}});
  beasts.forEach(b=>{if(b.kind!=='rex')return;const q=b.g.position,dx=man.position.x-q.x,dz=man.position.z-q.z,d=Math.hypot(dx,dz)||1;if(d<4&&!blocked(q.x+dx/d*4,q.z+dz/d*4,.4)){man.position.x=q.x+dx/d*4;man.position.z=q.z+dz/d*4}})}
 if(hit>h0&&navigator.vibrate)navigator.vibrate(80);
 if(car!==fuelCar){if(fuelCar)fuelCar.fuel=fuel;fuelCar=car;if(car)fuel=car.fuel??100}
 if(car&&car.t!==3)$('ex').textContent+=`   Petrol ${fuel|0}%`;
};
let fuelCar=null;
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener&&document.addEventListener('visibilitychange',()=>{for(const k in K)K[k]=false;if(au)document.hidden?au.suspend():au.resume()});
let slow=0,prevT=0,low=false;
(function perf(t){requestAnimationFrame(perf);const d=t-prevT;prevT=t;if(low||!on||d>500)return;slow=d>40?slow+1:Math.max(0,slow-1);
 if(slow>90){low=true;R.setPixelRatio(1);cam.far=220;scene.fog.far=200;cam.updateProjectionMatrix()}})(0);
$('full').onclick=()=>{const e=document.documentElement;if(e.requestFullscreen)e.requestFullscreen().catch(()=>{});else say('Full screen is not available on this phone.')};

// main character: skeleton built in code for the unrigged GLB
let rig=null;
function makeRig(geo,mat){
 const CX=.11;geo.translate&&geo.translate(-CX,0,CX);const B=[],bone=(x,y,parent,px=0,py=0)=>{const b=new THREE.Bone();b.position.set(x-px,y-py,0);if(parent)parent.add(b);b.i=B.push(b)-1;return b};
 const hips=bone(0,.68),spine=bone(0,.82,hips,0,.68),chest=bone(0,.98,spine,0,.82),head=bone(0,1.24,chest,0,.98);
 const side=s=>{const ua=bone(s*.19,1.12,chest,0,.98),fa=bone(s*.26,.9,ua,s*.19,1.12),th=bone(s*.1,.66,hips,0,.68),sh=bone(s*.11,.37,th,s*.1,.66);return{ua,fa,th,sh}};
 const L=side(-1),R2=side(1),pos=geo.attributes.position,I=[],W=[],sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 for(let v=0;v<pos.count;v++){const x=pos.getX(v),y=pos.getY(v),ax=Math.abs(x),S=x<0?L:R2,w=new Map(),add=(b,k)=>{if(k>0)w.set(b.i,(w.get(b.i)||0)+k)};
  const hand=y<.74&&ax>.22&&(x<0||y>.59),arm=hand?1:(y>.72&&y<1.2?(y<.92?sm(.2,.245,ax):sm(.165,.225,ax)):0);
  const z=pos.getZ(v),gear=y<.56&&(z>.14||x>.255||x<-.36);
  if(gear){I.push(x<0?L.fa.i:hips.i,0,0,0);W.push(1,0,0,0);continue}
  if(arm>0){const low=sm(.95,.85,y);add(S.fa,arm*low);add(S.ua,arm*(1-low))}
  let rest=1-arm;
  if(rest>0){if(y<.74){if(x>.255&&y<.66)add(hips,rest);else{const leg=sm(.7,.52,y),knee=sm(.43,.31,y),left=y>.45?sm(.06,-.06,x):(x<0?1:0);
       for(const[q,k]of[[L,left],[R2,1-left]]){add(q.th,rest*leg*k*(1-knee));add(q.sh,rest*leg*k*knee)}add(hips,rest*(1-leg))}}
   else{const h=sm(1.19,1.28,y),c=sm(.92,1.04,y)*(1-h),sp=sm(.74,.86,y)*(1-h-c);add(head,rest*h);add(chest,rest*c);add(spine,rest*sp);add(hips,rest*Math.max(0,1-h-c-sp))}}
  const top=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((a,e)=>a+e[1],0)||1;
  for(let k=0;k<4;k++){I.push(top[k]?top[k][0]:0);W.push(top[k]?top[k][1]/sum:0)}}
 if(geo.index){const arms=[L.fa.i,L.ua.i,R2.fa.i,R2.ua.i],legsI=[L.th.i,L.sh.i,R2.th.i,R2.sh.i],src=geo.index.array,keep=[];
  for(let t=0;t<src.length;t+=3){const v=[src[t],src[t+1],src[t+2]],main=v.map(n=>I[n*4+W.slice(n*4,n*4+4).indexOf(Math.max(...W.slice(n*4,n*4+4)))]);
   const arm=main.some(b=>arms.includes(b)),leg=main.some(b=>legsI.includes(b)),low=pos.getY(v[0])<.76,hipGear=main.includes(hips.i)&&v.some(n=>pos.getX(n)>.255&&pos.getY(n)<.56);
   if(!(low&&((arm&&(leg||main.includes(hips.i)))||(hipGear&&leg))))keep.push(...v)}
  geo.setIndex(keep)}
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4));
 const mesh=new THREE.SkinnedMesh(geo,mat);mesh.add(hips);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(B));mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
 rig={mesh,hips,spine,chest,head,L,R:R2,phase:0,last:0};return mesh}
if(window.PLAYER_GLB&&THREE.GLTFLoader){
 const tex=new THREE.TextureLoader().load(window.PLAYER_TEX);tex.flipY=false;tex.anisotropy=4;
 const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.85,side:2,skinning:true});
 new THREE.GLTFLoader().parse(Uint8Array.from(atob(window.PLAYER_GLB),c=>c.charCodeAt(0)).buffer,'',g=>{let geo;g.scene.traverse(o=>{if(o.isMesh)geo=o.geometry});
  const mesh=makeRig(geo,mat);man.children.forEach(c=>c.visible=false);mesh.scale.set(1.5,1.5,1.5);man.add(mesh)},()=>say('Character model could not load.'))}
function animate(stride){
 const now=performance.now()/1000,dt=Math.min(.05,now-rig.last||.016);rig.last=now;
 const run=!car&&stride>.8,walk=!car&&stride>0&&!run,move=run||walk;
 if(move)rig.phase+=dt*(run?11.5:7.5);
 const p=rig.phase,breath=Math.sin(now*(run?5:1.7)),ease=Math.min(1,dt*14);
 const to=(b,x,z=0)=>{b.rotation.x+=(x-b.rotation.x)*ease;b.rotation.z+=(z-b.rotation.z)*ease};
 let bob=0;
 [[rig.L,0,-1],[rig.R,Math.PI,1]].forEach(([q,o,s])=>{const c=Math.sin(p+o),lift=Math.max(0,Math.cos(p+o));
  if(car){to(q.th,-1.4);to(q.sh,1.45);to(q.ua,-.75);to(q.fa,-.6)}
  else if(jy>0){to(q.th,s<0?-.9:-.3);to(q.sh,s<0?1.3:.7);to(q.ua,-.6,s*.35);to(q.fa,-.7)}
  else if(move){to(q.th,-c*(run?.85:.45)-(run?.15:0));to(q.sh,.08+lift*(run?1.7:.85));to(q.ua,c*(run?.85:.35),s*.05);to(q.fa,run?-1.35-c*.25:-.2-Math.max(0,-c)*.3)}
  else{to(q.th,0);to(q.sh,0);to(q.ua,breath*.025,s*(.02+breath*.015));to(q.fa,-.08-breath*.02)}});
 if(move)bob=Math.abs(Math.cos(p))*(run?.05:.022)-(run?.03:.012);
 if(typeof F!=='undefined'&&F){const hit=F.cool>.15;to(rig.L.ua,hit&&F.act==='j'?-1.6:-.7);to(rig.L.fa,hit&&F.act==='j'?-.1:-1.5);to(rig.R.ua,-.7);to(rig.R.fa,-1.5);if(hit&&F.act==='k'){to(rig.R.th,-1.5);to(rig.R.sh,.15)}}
 rig.hips.position.y=.68+bob;
 to(rig.spine,car?-.05:run?.22:walk?.05:0);rig.spine.rotation.y=move?Math.sin(p)*(run?.14:.07):0;
 const k=1+breath*(move?.015:.022);rig.chest.scale.set(1+(k-1)*.6,1,k);
 to(rig.head,run?-.14:move?0:Math.sin(now*.6)*.03);rig.head.rotation.y=move?-rig.spine.rotation.y*.7:Math.sin(now*.35)*.18}
const oldPose=pose;pose=function(t){oldPose(t);if(rig)animate(t)};

// visuals and game feel
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:200});sun.shadow.camera.updateProjectionMatrix();scene.add(sun.target);
function grain(base,dot,n,rep){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,128,128);g.fillStyle=dot;for(let i=0;i<n;i++)g.fillRect(Math.random()*128,Math.random()*128,2,2);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);return t}
const soil=grain('#a8977a','#8a7a60',900,60),tar=grain('#4a4a50','#6a6a70',700,6);
M(0x8d8578).map=soil;M(0x8d8578).color.setHex(0xffffff);M(0x3a3a40).map=tar;M(0x3a3a40).color.setHex(0xffffff);
M(0x3f8fb0).emissive&&M(0x3f8fb0).emissive.setHex(0x0b2c40);
tex.forEach(m=>{m.emissiveMap=m.map;m.emissive.setHex(0xffb04a);m.emissiveIntensity=0});
scene.traverse&&scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=o.position.y>.8}});
const sky=new THREE.Mesh(new THREE.SphereGeometry(450,24,16),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{n:{value:0}},
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float n;varying float h;void main(){float k=clamp(h*3.,0.,1.);vec3 d=mix(vec3(1.,.66,.42),vec3(.25,.48,.82),k),e=mix(vec3(.08,.1,.23),vec3(.01,.02,.07),k);gl_FragColor=vec4(mix(d,e,n),1.);}'}));scene.add(sky);
cam.far=600;
let shake=0,drift=0,missT=0,lamps=0;
const juiceStep=step;step=function(dt){
 const h0=hit;juiceStep(dt);missT-=dt;
 if(hit>h0)shake=.6;
 if(car){const p=car.g.position,v=Math.abs(car.v);
  if(Math.abs(car.s)>4&&v>12)drift+=Math.abs(car.s)*dt*6;else if(drift>15){cash+=drift|0;say('Drift! +₹'+(drift|0));drift=0}else drift=0;
  if(v>20&&missT<=0&&hit<=0&&traffic.some(o=>{const d=o.g.position.distanceTo(p);return d>3.2&&d<5})){missT=2.5;cash+=50;nitro=Math.min(100,nitro+20);say('Near miss! +₹50, nitro up')}}
};
const draw3=R.render.bind(R);R.render=function(s,c){
 const me=(car?car.g:man).position,n=(1-Math.cos(performance.now()/40000))/2;
 sky.position.copy(me);sky.material.uniforms.n.value=n;
 sun.position.set(me.x-30,50,me.z+20);sun.target.position.copy(me);
 tex.forEach(m=>m.emissiveIntensity=n*.8);
 const fov=62+(car?Math.min(18,Math.abs(car.v)*.45):0);c.fov+=(fov-c.fov)*.1;c.updateProjectionMatrix();
 if(shake>.02){c.position.x+=(Math.random()-.5)*shake;c.position.y+=(Math.random()-.5)*shake;shake*=.88}
 if(low&&sun.castShadow)sun.castShadow=false;
 draw3(s,c)};

// Zyrac hoardings over the roads
const ADS=[['ZYRAC','Your Best Digital Self'],['ZYRAC','Website chahiye? Zyrac hai na!'],['ZYRAC','Dukaan online lao, boss'],['ZYRAC','App ka idea? Baat karo']].map(([t,sub])=>{const c=document.createElement('canvas');c.width=512;c.height=192;const g=c.getContext('2d');g.fillStyle='#0d0d0d';g.fillRect(0,0,512,192);g.fillStyle='#ff6a00';g.fillRect(0,0,512,14);g.textAlign='center';g.font='bold 80px sans-serif';g.fillText(t,256,88);g.fillStyle='#fff';g.font='italic 30px serif';g.fillText(sub,256,135);g.font='22px sans-serif';g.fillText('Instagram: zyrac__',256,176);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})});
let n=0;
function gantry(x,z,alongX){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=alongX?Math.PI/2:0;scene.add(g);const mat=ADS[n++%4];
 for(const o of[-5.6,5.6])box(.3,9,.3,0x222222,o,4.5,0,g);
 for(const f of[0,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(11,4.1),mat);m.position.set(0,10.6,f?-.05:.05);m.rotation.y=f?Math.PI:0;g.add(m)}}
for(const v of[-140,-100,-60,60,100,140])for(const z of[-120,0,120]){gantry(v,z,false);if(z===0)gantry(v+(v<0?20:-20),-60,true)}
BR.forEach(z=>gantry(0,z,true));

// Patang Veer, an original hero swinging on kite string
const veer=new THREE.Group(),orange=P(0xff6a00,.5),black=P(0x111111,.6);
tube(.45,.35,1.3,black,0,0,0,veer);ball(.4,skin,0,1.1,0,veer);ball(.42,black,0,1.25,-.05,veer,1,.7,1);box(.75,.18,.1,0xff6a00,0,1.15,.36,veer);box(.5,.5,.1,0xff6a00,0,.2,.42,veer);
for(const o of[-.25,.25]){tube(.17,.14,1.2,orange,o,-1.2,0,veer);tube(.12,.1,1.2,orange,o*2.2,.9,0,veer).rotation.z=o*1.2}
const kite=box(1.6,1.6,.08,0x2ad4a0,0,.3,-.6,veer);kite.rotation.z=Math.PI/4;veer.scale.set(1.3,1.3,1.3);scene.add(veer);
const rope=tube(.05,.05,1,P(0xffffff),0,0,0,scene);

// Santa, his sleigh and falling gifts
const santa=new THREE.Group(),red=P(0xc8102e,.6),snow=P(0xffffff,.8),brown=P(0x8b5a2b,.8);
box(2.2,1,3.4,0xc8102e,0,0,0,santa);for(const o of[-1.2,1.2])box(.15,.15,4.2,0xffc53d,o,-.8,0,santa);
ball(.8,red,0,1.1,-.3,santa);ball(.45,skin,0,2.1,-.3,santa);ball(.4,snow,0,1.85,.05,santa,1,.9,.7);tube(0,.45,.8,red,0,2.75,-.35,santa);ball(.15,snow,0,3.2,-.35,santa);ball(.9,brown,0,1,-1.5,santa);
for(const z of[4,7])for(const x of[-1,1]){ball(.55,brown,x,0,z,santa,1,1,1.6);ball(.35,brown,x,.7,z+.9,santa);for(const o of[-.2,.2])box(.08,.7,.08,0xf1e0c5,x+o,1.2,z+.9,santa);for(const e of[-.5,.5])box(.15,.8,.15,0x5a3a1a,x,-.6,z+e,santa)}
santa.scale.set(1.3,1.3,1.3);scene.add(santa);
const gifts=[...Array(6)].map(()=>{const g=box(1.3,1.3,1.3,0xc8102e,0,0,0);box(1.36,1.36,.25,0xffc53d,0,0,0,g);g.visible=false;return g});
let giftT=6;
const festStep=step;step=function(dt){festStep(dt);
 const T=performance.now()/1000,me=(car?car.g:man).position;
 const a=T/18;santa.position.set(me.x+Math.sin(a*3)*35,24+Math.sin(T)*2,me.z+Math.cos(a*3)*35);santa.rotation.y=a*3+Math.PI/2;
 if((giftT-=dt)<=0){giftT=9;const g=gifts.find(g=>!g.visible);if(g&&!blocked(santa.position.x,santa.position.z)){g.visible=true;g.position.copy(santa.position);say('Santa dropped a gift! Catch it.')}}
 gifts.forEach(g=>{if(!g.visible)return;const q=g.position;q.y=Math.max(.8,q.y-dt*7);g.rotation.y+=dt;if(q.y<3&&Math.hypot(q.x-me.x,q.z-me.z)<3.5){g.visible=false;cash+=500;hp=100;say('Christmas gift! +₹500, full health')}});
 const sw=Math.sin(T*2)*.9,z=((T*14)%340)-170,L=13;
 const ax=-60,ay=29;veer.position.set(ax+Math.sin(sw)*L,ay-Math.cos(sw)*L,z);veer.rotation.z=sw;
 rope.position.set((ax+veer.position.x)/2,(ay+veer.position.y)/2,z);rope.rotation.z=sw;rope.scale.y=L;
};

// Zyrac Fight Night
const RZ=-400,DOOR={x:-100,z:40};
box(18,1,18,0x3a2a22,0,-.5,RZ);box(15,.05,15,0xd8c7a0,0,.03,RZ);
for(const h of[1,1.8,2.6])for(const s of[-1,1]){box(16,.12,.12,0xff6a00,0,h,RZ+s*8);box(.12,.12,16,0xff6a00,s*8,h,RZ)}
for(const x of[-8,8])for(const z of[-8,8])box(.4,3,.4,0x111111,x,1.5,RZ+z);
[[0,-12,0],[-12,0,Math.PI/2],[12,0,-Math.PI/2]].forEach(([x,z,r])=>board('ZYRAC','Fight Night sponsored by Zyrac',x,RZ+z,r));
board('FIGHT','Zyrac Fight Night, walk in',DOOR.x+8,DOOR.z,-Math.PI/2);
const mark2=new THREE.Mesh(new THREE.TorusGeometry(3,.25,8,32),new THREE.MeshBasicMaterial({color:0xff6a00}));mark2.rotation.x=Math.PI/2;mark2.position.set(DOOR.x,.3,DOOR.z);scene.add(mark2);
const foe=new THREE.Group(),vest=P(0x222222,.8);tube(.42,.32,.9,vest,0,1.45,0,foe);ball(.3,skin,0,2.25,0,foe);ball(.31,hair,0,2.36,-.05,foe,1,.7,1);for(const o of[-.11,.11])ball(.04,hair,o,2.28,.28,foe);
const fArms=[-.55,.55].map(x=>{const a=new THREE.Group();a.position.set(x,1.8,0);foe.add(a);tube(.13,.11,.9,skin,0,-.45,0,a);ball(.23,P(0xc8102e,.4),0,-.95,0,a);a.rotation.x=-1.2;return a});
const fLegs=[-.2,.2].map(x=>tube(.17,.13,1,P(0x26334d),x,.5,0,foe));foe.visible=false;scene.add(foe);
const FOES=['Chhota Bhola','Pappu Pehelwan','Ustad Toofan'];
let F=null,again=0;
const show=on=>{$('fight').style.display=on?'grid':'none';$('drive').style.display=on?'none':'grid';$('stick').style.opacity=1};
function enter(lv){car=null;jy=vy=0;F={lv,hp:100,st:100,foe:80+lv*40,cool:0,hit:0,act:'',wind:0,wait:1.2,vx:0,vz:0,ex:0,ez:0};
 man.position.set(0,0,RZ+4);man.rotation.y=Math.PI;foe.position.set(0,0,RZ-3);foe.visible=true;show(true);say('Round '+(lv+1)+': '+FOES[lv]+'. Fight!')}
function leave(t){F=null;foe.visible=false;again=5;show(false);man.position.set(DOOR.x,0,DOOR.z-7);man.rotation.x=man.rotation.y=0;say(t)}
const clamp=v=>Math.max(-7,Math.min(7,v));
function fight(dt){
 const p=man.position,q=foe.position;msgT-=dt;F.cool-=dt;F.hit-=dt;
 let dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1,fx=dx/d,fz=dz/d;man.rotation.y=Math.atan2(fx,fz);
 const block=K.l&&F.st>5,fwd=(K.w?1:0)-(K.s?1:0),side=(K.d?1:0)-(K.a?1:0)||J,sp=block?2:5;
 F.st=Math.min(100,F.st+(block?-8:18)*dt);
 if(F.cool<=0&&!block)for(const[k,dmg,cost,reach,push,cd]of[['j',7,8,2.3,5,.35],['k',14,20,2.8,9,.75]])if(K[k]&&F.st>=cost){K[k]=false;F.st-=cost;F.cool=cd;F.act=k;
   if(d<reach){const hard=1+Math.max(0,fwd)*.35;F.foe-=dmg*hard*(F.wind>0?1.5:1);F.ex+=fx*push*hard;F.ez+=fz*push*hard;shake=k==='k'?.5:.25;if(k==='k')F.wind=0}break}
 F.wait-=dt;
 if(F.wind>0){F.wind-=dt;if(F.wind<=0){F.wait=1-F.lv*.2+Math.random()*.5;if(d<2.7){const dmg=(9+F.lv*4)*(block?.2:1);F.hp-=dmg;F.vx-=fx*(block?2:8);F.vz-=fz*(block?2:8);shake=block?.15:.6}}}
 else if(d<2.4&&F.wait<=0)F.wind=.55-F.lv*.08;
 const move=d>2.2&&F.wind<=0?2.6+F.lv*.6:0;
 p.x+=(fx*fwd*sp-fz*side*sp+F.vx)*dt;p.z+=(fz*fwd*sp+fx*side*sp+F.vz)*dt;q.x+=(-fx*move+F.ex)*dt;q.z+=(-fz*move+F.ez)*dt;
 for(const[o,x,z]of[[p,'vx','vz'],[q,'ex','ez']]){const cx=clamp(o.x),cz=clamp(o.z-RZ);if(cx!==o.x){F[x]*=-.7;o.x=cx}if(cz!==o.z-RZ){F[z]*=-.7;o.z=RZ+cz}const f=Math.exp(-dt*5);F[x]*=f;F[z]*=f}
 dx=p.x-q.x;dz=p.z-q.z;d=Math.hypot(dx,dz)||1;if(d<1.3){p.x+=dx/d*(1.3-d)/2;q.x-=dx/d*(1.3-d)/2;p.z+=dz/d*(1.3-d)/2;q.z-=dz/d*(1.3-d)/2}
 foe.rotation.y=Math.atan2(dx,dz);foe.rotation.x=-Math.min(.35,Math.hypot(F.ex,F.ez)*.04);
 fArms[0].rotation.x=F.wind>0?.4:-1.2;fArms[1].rotation.x=F.wind>0&&F.wind<.15?-1.9:-1.2;
 const walking=fwd||side;if(walking)gait+=dt*9;pose(walking?.6:0);
 const punching=F.cool>0.15;man.rotation.x=punching&&F.act==='j'?.3:0;
 $('job').textContent=`${FOES[F.lv]} ${Math.max(0,F.foe|0)}`;$('ex').textContent=`You ${Math.max(0,F.hp|0)}   Stamina ${F.st|0}`;$('note').textContent=msgT>0?msg:'';
 if(F.foe<=0){const lv=F.lv;cash+=2000;if(lv<2)enter(lv+1);else leave('Zyrac Fight Night champion! Your Best Digital Self.')}
 else if(F.hp<=0)leave('Knocked out. Walk in again for a rematch.')}
const worldStep=step;step=function(dt){if(F)return fight(dt);man.rotation.x=0;worldStep(dt);again-=dt;const p=(car?car.g:man).position;
 if(again<=0&&!car&&Math.hypot(p.x-DOOR.x,p.z-DOOR.z)<3)enter(0)};

// town menu: office, stall, garage, garba, score card, friend race
let SV={lvl:1,coders:0,job:null,done:0,stall:0,best:0,garba:0,wins:0,paint:0,fit:0xffffff,horn:0};
try{Object.assign(SV,JSON.parse(localStorage.getItem('amd-sv')||'{}'));cash=+localStorage.getItem('amd-cash')||0}catch(e){}
const save=()=>{try{localStorage.setItem('amd-sv',JSON.stringify(SV));localStorage.setItem('amd-cash',cash)}catch(e){}};
let panel=null,timer=0,mini=null;
const JOBS=[['Dabeli shop website',40,2500],['Garba pass app',120,9000],['Textile ERP',300,28000]];
const pay=n=>{if(cash<n){say('Not enough cash');return false}cash-=n;return true};
const btn=(a,t,c='warning')=>`<button class="btn btn-${c} m-1" data-a="${a}">${t}</button>`;
function open(v){panel=v;clearInterval(timer);mini=null;for(const k in K)K[k]=false;$('panel').style.display=v?'block':'none';if(v)draw2();save()}
function draw2(){let h='';
 if(panel==='menu')h=['office','stall','garage','garba','score','friends'].map(k=>btn('go:'+k,k.toUpperCase())).join('');
 if(panel==='office'){const cap=SV.lvl*2;h=`<h5>Your Zyrac office, level ${SV.lvl}</h5><p>Coders ${SV.coders}/${cap}. Projects delivered ${SV.done}.</p>`+
  (SV.coders<cap?btn('hire','Hire coder ₹'+1500*(SV.coders+1)):'')+(SV.lvl<3?btn('up','Upgrade office ₹'+SV.lvl*8000):'')+
  (SV.job?`<p>${JOBS[SV.job.i][0]}: ${(100*SV.job.w/JOBS[SV.job.i][1])|0}%</p>`:JOBS.map((j,i)=>btn('job:'+i,j[0]+' ₹'+j[2],'info')).join(''))}
 if(panel==='stall'){h='<h5>Manek Chowk stall</h5>';
  if(!SV.stall)h+=btn('buy','Buy stall ₹3000');
  else if(!mini)h+=`<p>45 second shift. Tap items in order. Best ₹${SV.best}</p>`+btn('shift','Open shutter');
  else h+=`<p>Order: <b>${mini.order.join(' → ')}</b><br>Next: item ${mini.i+1}. Patience ${Math.ceil(mini.wait)}s. Time ${Math.ceil(mini.t)}s. Earned ₹${mini.earn}</p>`+['Dabeli','Pav bhaji','Kulfi'].map(x=>btn('serve:'+x,x)).join('')}
 if(panel==='garage')h='<h5>Garage and wardrobe (₹500 each)</h5><p>Paint your current vehicle</p>'+[0xff6a00,0x111111,0x1d4ed8,0x16a34a].map((c,i)=>btn('paint:'+c,['Zyrac orange','Black','Blue','Green'][i],'light')).join('')+'<p>Outfit tint</p>'+[[0xffffff,'Original'],[0xff9a55,'Orange'],[0x88aaff,'Blue']].map(([c,t])=>btn('fit:'+c,t,'info')).join('')+'<p>Horn</p>'+['Classic','Truck','Tune'].map((t,i)=>btn('horn:'+i,t)).join('');
 if(panel==='garba')h=mini?'<canvas id="gc" width="300" height="300" style="max-width:100%"></canvas><div>'+[0,1,2].map(i=>btn('tap:'+i,['◀ Taali','● Dandiya','Ghoomar ▶'][i])).join('')+'</div>':`<h5>Navratri garba</h5><p>Tap when the circle reaches the line. Best ${SV.garba}</p>`+btn('dance','Start');
 if(panel==='score'){const c=document.createElement('canvas');c.width=c.height=720;const g=c.getContext('2d');g.fillStyle='#0d0d0d';g.fillRect(0,0,720,720);g.fillStyle='#ff6a00';g.fillRect(0,0,720,18);g.textAlign='center';g.font='bold 84px sans-serif';g.fillText('ZYRAC',360,120);g.fillStyle='#fff';g.font='36px sans-serif';
  [`Amdavad Drive score card`,`Cash ₹${cash}`,`Fight Night wins ${SV.wins}`,`Projects delivered ${SV.done}`,`Stall best ₹${SV.best}`,`Garba best ${SV.garba}`,`Mera score beat karo!`,`Instagram: zyrac__`].forEach((t,i)=>g.fillText(t,360,200+i*64));
  h=`<p>Long-press the card to save it, or take a screenshot.</p><img alt="Score card" style="width:100%" src="${c.toDataURL()}">`}
 if(panel==='friends')h='<h5>Friend race: first to 5 checkpoints</h5>'+btn('host','Create room')+'<input id="rc" class="form-control my-2" placeholder="Room code" maxlength="5">'+btn('join','Join')+`<p>${net.msg}</p>`;
 $('panel').innerHTML=btn('go:menu','Menu','secondary')+btn('close','Close','secondary')+'<div>'+h+'</div>'}
function every(ms,f){clearInterval(timer);timer=setInterval(f,ms)}
const newOrder=()=>Object.assign(mini,{order:[...Array(2+(Math.random()*2|0))].map(()=>pick(['Dabeli','Pav bhaji','Kulfi'])),i:0,wait:9});
function tone(f,d){if(!au)return;const o=au.createOscillator(),v=au.createGain();v.gain.value=.06;o.frequency.value=f;o.connect(v).connect(au.destination);o.start();o.stop(au.currentTime+d)}
const ACT={go:v=>open(v),close:()=>open(null),
 hire:()=>{if(pay(1500*(SV.coders+1)))SV.coders++},up:()=>{if(pay(SV.lvl*8000))SV.lvl++},
 job:i=>{if(!SV.coders)return say('Hire a coder first');SV.job={i:+i,w:0}},
 buy:()=>{if(pay(3000))SV.stall=1},
 shift:()=>{mini={t:45,earn:0};newOrder();every(200,()=>{mini.t-=.2;mini.wait-=.2;if(mini.wait<=0)newOrder();if(mini.t<=0){SV.best=Math.max(SV.best,mini.earn);cash+=mini.earn;say('Shift over: ₹'+mini.earn);mini=null;clearInterval(timer);save()}draw2()})},
 serve:x=>{if(!mini)return;if(x!==mini.order[mini.i]){mini.wait-=2;return}if(++mini.i===mini.order.length){mini.earn+=mini.order.length*40+(mini.wait*10|0);newOrder()}},
 paint:c=>{if(!car)return say('Sit in a vehicle first');if(pay(500))car.b.children[0].material=P(+c,.25,.5)},
 fit:c=>{if(pay(500))SV.fit=+c},horn:i=>{if(pay(500))SV.horn=+i},
 dance:()=>{const t0=performance.now();mini={score:0,combo:0,notes:[...Array(40)].map((_,i)=>({at:2+i*.6,lane:Math.random()*3|0})),now:0};draw2();let beat=0;
  every(30,()=>{const m=mini,g=$('gc').getContext('2d');m.now=(performance.now()-t0)/1000;if(m.now>beat*.6){beat++;tone(beat%4?180:260,.08)}
   g.fillStyle='#14102a';g.fillRect(0,0,300,300);g.fillStyle='#ff6a00';g.fillRect(0,250,300,4);
   m.notes.forEach(n=>{if(!n.hit&&m.now-n.at>.25){n.hit=1;m.combo=0}const y=252-(n.at-m.now)*160;if(!n.hit&&y>-20){g.beginPath();g.arc(50+n.lane*100,y,18,0,7);g.fill()}});
   g.fillStyle='#fff';g.font='20px sans-serif';g.fillText(`Score ${m.score}  Combo ${m.combo}`,10,24);
   if(m.now>2+40*.6){SV.garba=Math.max(SV.garba,m.score);cash+=m.score/5|0;say('Garba score '+m.score);clearInterval(timer);mini=null;save();draw2()}})},
 tap:l=>{const m=mini;if(!m)return;const n=m.notes.find(n=>!n.hit&&n.lane===+l&&Math.abs(n.at-m.now)<.25);if(!n){m.combo=0;return}n.hit=1;m.combo++;m.score+=(Math.abs(n.at-m.now)<.12?100:50)+m.combo*5},
 host:()=>link(true),join:()=>link(false)};
$('panel').onpointerdown=e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;e.preventDefault();const[k,v]=a.split(':');ACT[k](v);if(k!=='tap'&&k!=='close'&&k!=='dance'&&panel)draw2();save()};
$('menuBtn').onclick=()=>{if(on&&!F)open(panel?null:'menu')};

// friend race over PeerJS
const net={msg:'',peer:null,conn:null,ghost:null,pts:[],me:0,them:0};
function info(t){net.msg=t;if(panel==='friends')draw2();say(t)}
function begin(pts){Object.assign(net,{pts,me:0,them:0});if(!net.ghost)net.ghost=vehicle(1,0,0,0);open(null);info('Race start! Follow the gold pillar.')}
function wire(c,host){net.conn=c;c.on('open',()=>{if(host){const pts=[...Array(5)].map(()=>[pick([-1,1])*(20+40*(Math.random()*4|0)),rnd(-150,150)]);c.send({pts});begin(pts)}});
 c.on('data',d=>{if(d.pts)return begin(d.pts);if(net.ghost&&Array.isArray(d.p)){net.ghost.g.position.set(+d.p[0]||0,0,+d.p[1]||0);net.ghost.g.rotation.y=+d.a||0;net.them=+d.n||0}});c.on('close',()=>{net.conn=null;net.pts=[];info('Friend left.')})}
function link(host){if(!window.Peer)return info('Friend rooms need your own hosting. They are blocked on this link.');
 const code=host?Math.random().toString(36).slice(2,7).padEnd(5,'x').toUpperCase():($('rc').value||'').trim().toUpperCase();if(net.peer)net.peer.destroy();
 net.peer=host?new Peer('amd-'+code):new Peer();net.peer.on('error',()=>info('Could not connect. Check the code.'));
 net.peer.on('open',()=>{if(host)info('Room code: '+code+'. Keep this tab open.');else wire(net.peer.connect('amd-'+code),false)});if(host)net.peer.on('connection',c=>{if(!net.conn)wire(c,true)})}

let sent=0,honk=0,seenCar=null;
const townStep=step;step=function(dt){
 if(panel&&!net.pts.length)return;
 townStep(dt);const me=(car?car.g:man).position;
 if(K.h&&(honk-=dt)<=0){honk=.6;[[440],[140,140],[520,660,780]][SV.horn].forEach((f,i)=>setTimeout(()=>tone(f,.15),i*170))}
 if(net.pts.length&&!F){const[x,z]=net.pts[net.me]||[0,0];mark({n:`race checkpoint ${net.me+1}/5, friend ${net.them}/5`,x,z});
  if(Math.hypot(me.x-x,me.z-z)<7)net.me++;
  const q=net.ghost.g.position,dx=me.x-q.x,dz=me.z-q.z,d=Math.hypot(dx,dz)||1;if(car&&d<3){car.v*=.9;if(!blocked(me.x+dx/d,me.z+dz/d))me.set(me.x+dx/d*(3-d),me.y,me.z+dz/d*(3-d))}
  if((sent+=dt)>.07&&net.conn&&net.conn.open){sent=0;net.conn.send({p:[me.x,me.z],a:car?car.a:man.rotation.y,n:net.me})}
  if(net.me>=5||net.them>=5){const won=net.me>=5;if(net.conn&&net.conn.open)net.conn.send({p:[me.x,me.z],a:0,n:net.me});if(won)cash+=3000;say(won?'You won the race! +₹3000':'Your friend won the race.');net.pts=[];setup()}}};
setInterval(()=>{if(!on)return;const j=SV.job;if(j){j.w+=SV.coders*(1+(SV.lvl-1)*.25);const[n,need,fee]=JOBS[j.i];if(j.w>=need){cash+=fee;SV.done++;SV.job=null;say(n+' delivered! +₹'+fee)}if(panel==='office')draw2()}
 if(man.traverse)man.traverse(o=>{if(o.isMesh&&o.material&&o.material.map)o.material.color.setHex(SV.fit)});save()},1000);
const oEnter=enter;enter=function(l){if(l>0){SV.wins++;save()}oEnter(l)};
const oLeave=leave;leave=function(t){if(t.includes('champion')){SV.wins++;save()}oLeave(t)};

// Zyrac office business sim: 1 game day = 6 seconds
const ROLE={design:['Designer',120],dev:['Developer',150],test:['Tester',100],sales:['Sales',110]};
const STAGES=['design','dev','test'];
const SEAT=[3,6,10],RENT=[100,300,700];
const O=SV.office||(SV.office={day:1,rep:20,morale:80,staff:Array(SV.coders||0).fill('dev'),proj:null,leads:[],over:false,log:[],earned:0,spent:0});
const count=r=>O.staff.filter(x=>x===r).length;
const note=t=>{O.log=[`Day ${O.day}: ${t}`,...O.log].slice(0,4)};
function lead(){const big=O.rep>=60?3:O.rep>=35?2:1,k=Math.random()*big|0;
 const[name,size]=[['Shop website',20],['Booking app',60],['Textile ERP',150]][k];
 const s=Math.round(size*rnd(.8,1.3));return{name:pick(['Maskati','Shah','Patel','Mehta','Khan'])+' '+name,size:s,fee:Math.round(s*rnd(360,440)*(1+O.rep/200)/100)*100,days:Math.ceil(s/3)+6}}
const newLeads=()=>{O.leads=[...Array(1+Math.min(2,count('sales')))].map(lead)};
if(!O.leads.length)newLeads();
function officeDay(){
 O.day++;const cost=O.staff.reduce((a,r)=>a+ROLE[r][1],0)+(O.staff.length?RENT[SV.lvl-1]:0);
 if(cash>=cost){cash-=cost;O.spent+=cost}else{cash=0;O.morale-=10;note('Salary late. Team is upset.')}
 O.morale+=O.over?-4:2;O.morale=Math.max(0,Math.min(100,O.morale));
 if(O.morale<25&&O.staff.length&&Math.random()<.25){const r=O.staff.pop();note(ROLE[r][0]+' resigned')}
 if(O.day%5===0)newLeads();
 const p=O.proj;if(!p)return;
 const r=STAGES[p.stage],power=count(r)*(.5+O.morale/100)*(O.over?1.4:1)*(1+(SV.lvl-1)*.15)*2;
 p.done+=power;
 if(r==='dev')p.bugs+=power*(O.over?.3:.15)*(count('design')?1:1.5);
 if(r==='test')p.bugs=Math.max(0,p.bugs-power*.8);
 p.left--;
 const need=p.size*[.25,.55,.2][p.stage];
 if(p.done>=need){p.done=0;if(p.stage<2){p.stage++;note(p.name+': '+ROLE[STAGES[p.stage]][0]+' stage')}else deliver(p)}
}
function deliver(p){
 const quality=Math.max(0,Math.round(100-p.bugs/p.size*300)),late=Math.max(0,-p.left);
 const total=Math.round(p.fee*(.4+.6*quality/100)*Math.max(.3,1-late*.08));
 const bal=Math.max(0,total-p.paid);cash+=bal;O.earned+=bal;SV.done++;
 O.rep=Math.max(0,Math.min(100,O.rep+(quality>=75&&!late?8:quality<50||late>4?-8:2)));O.proj=null;newLeads();
 note(`${p.name} delivered. Quality ${quality}%, ${late} days late, balance ₹${bal}`);say('Project delivered! +₹'+bal)
}
Object.assign(ACT,{
 hire:r=>{if(O.staff.length>=SEAT[SV.lvl-1])return say('No free desk. Upgrade the office.');if(pay(ROLE[r][1]*5))O.staff.push(r)},
 fire:r=>{const i=O.staff.lastIndexOf(r);if(i>=0){O.staff.splice(i,1);O.morale=Math.max(0,O.morale-8)}},
 take:i=>{const l=O.leads[+i];if(!l||O.proj)return;if(!count('dev'))return say('Hire a developer first');const adv=Math.round(l.fee*.3);cash+=adv;O.earned+=adv;O.proj={...l,left:l.days,stage:0,done:0,bugs:0,paid:adv};O.leads.splice(+i,1);if(!count('design')){O.proj.stage=1;O.proj.bugs=l.size*.05}if(!count('test'))note('No tester: bugs will ship')},
 over:()=>{O.over=!O.over},
 chai:()=>{if(pay(100*Math.max(1,O.staff.length)))O.morale=Math.min(100,O.morale+15)},
 ads:()=>{if(pay(2000)){O.rep=Math.min(100,O.rep+4);newLeads()}}});
const oDraw=draw2;draw2=function(){
 if(panel!=='office')return oDraw();
 const p=O.proj,bar=(v,c)=>`<div class="progress mb-1"><div class="progress-bar bg-${c}" style="width:${Math.max(0,Math.min(100,v))}%"></div></div>`;
 let h=`<h5>Zyrac office, level ${SV.lvl}</h5><p class="small mb-1">Day ${O.day} · Cash ₹${cash} · Desks ${O.staff.length}/${SEAT[SV.lvl-1]}<br>Daily cost ₹${O.staff.reduce((a,r)=>a+ROLE[r][1],0)+(O.staff.length?RENT[SV.lvl-1]:0)} · Earned ₹${O.earned} · Spent ₹${O.spent}</p>
 <small>Morale ${O.morale|0}</small>${bar(O.morale,'success')}<small>Reputation ${O.rep}</small>${bar(O.rep,'warning')}`;
 h+='<div>'+Object.keys(ROLE).map(r=>`<div class="d-flex justify-content-between align-items-center"><span>${ROLE[r][0]} × ${count(r)} <small>₹${ROLE[r][1]}/day</small></span><span>${btn('hire:'+r,'+ ₹'+ROLE[r][1]*5)}${btn('fire:'+r,'−','secondary')}</span></div>`).join('')+'</div>';
 h+=p?`<p class="mt-2 mb-1"><b>${p.name}</b><br>${ROLE[STAGES[p.stage]][0]} stage · ${p.left>=0?p.left+' days left':-p.left+' days late'} · bugs ${p.bugs|0}</p>${bar(100*p.done/(p.size*[.25,.55,.2][p.stage]),'info')}${count(STAGES[p.stage])?'':'<p class="text-danger">Stuck: hire a '+ROLE[STAGES[p.stage]][0]+'.</p>'}`
  :'<p class="mt-2 mb-1">Client leads (30% advance)</p>'+O.leads.map((l,i)=>btn('take:'+i,`${l.name}: ₹${l.fee}, ${l.days} days`,'info')).join('');
 h+='<div>'+btn('over','Overtime '+(O.over?'ON':'OFF'),O.over?'danger':'secondary')+btn('chai','Team chai','light')+btn('ads','Run ads ₹2000','light')+(SV.lvl<3?btn('up','Upgrade ₹'+SV.lvl*8000):'')+'</div><div class="small text-start">'+O.log.join('<br>')+'</div>';
 const s=$('panel').scrollTop;$('panel').innerHTML=btn('go:menu','Menu','secondary')+btn('close','Close','secondary')+'<div>'+h+'</div>';$('panel').scrollTop=s};
setInterval(()=>{if(!on||document.hidden)return;officeDay();save();if(panel==='office')draw2()},6000);

// Zyrac Patang Tower, walk-in office, people, negotiation, events, portfolio
const HQ={x:-40,z:40},ROOM=-600;
scene.children&&scene.children.slice().forEach(o=>{if(o.isMesh&&Math.abs(o.position.x-HQ.x)<14.6&&Math.abs(o.position.z-HQ.z)<14.6&&o.position.y>.3)scene.remove(o)});
tube(2,3,30,P(0xd8d2c4,.8),HQ.x,15,HQ.z,scene);const hqTop=new THREE.Group();hqTop.position.set(HQ.x,31,HQ.z);scene.add(hqTop);
tube(9,4,3,P(0xff6a00,.4),0,0,0,hqTop);tube(9,9,2.4,P(0x1c2a3a,.1,.6),0,2.7,0,hqTop);tube(4,9.4,2,P(0x111111,.5),0,4.9,0,hqTop);for(let i=0;i<12;i++)box(.3,2.4,.3,0xffffff,Math.cos(i/2)*9,2.7,Math.sin(i/2)*9,hqTop);
sign('ZYRAC PATANG TOWER',HQ.x,42,HQ.z);
const door=new THREE.Mesh(new THREE.TorusGeometry(2.5,.2,8,32),new THREE.MeshBasicMaterial({color:0xff6a00}));door.rotation.x=Math.PI/2;door.position.set(-60,.3,40);scene.add(door);sign('OFFICE ENTRY',-60,6,40);
box(22,1,18,0x6b5644,0,-.5,ROOM);for(const[w,d,x,z]of[[22,.4,0,-9],[.4,18,-11,0],[.4,18,11,0]])box(w,3,d,0xf1e9da,x,1.5,ROOM+z);
const brand=board('ZYRAC','Your Best Digital Self',0,ROOM-9,0);brand.position.set(-5,4,ROOM-8.7);brand.scale.set(.55,.55,1);
const wc=document.createElement('canvas');wc.width=512;wc.height=256;const wt=new THREE.CanvasTexture(wc),wall=new THREE.Mesh(new THREE.PlaneGeometry(8,4),new THREE.MeshBasicMaterial({map:wt}));wall.position.set(5,2.6,ROOM-8.7);scene.add(wall);
let inside=false,roomG=null,desks=[],again2=0;
function sync(){O.crew=O.crew||[];for(const r in ROLE){let have=O.crew.filter(c=>c.r===r).length;while(have<count(r)){O.crew.push({r,n:pick(['Aarav','Zoya','Kabir','Meera','Rehan','Diya','Sana','Neel']),s:+rnd(.8,1.2).toFixed(1),t:pick(['Jugaadu','Night owl','Chill']),sr:false});have++}while(have>count(r)){O.crew.splice(O.crew.map(c=>c.r).lastIndexOf(r),1);have--}}}
function furnish(){sync();if(roomG)scene.remove(roomG);roomG=new THREE.Group();scene.add(roomG);desks=[];
 O.crew.forEach((c,i)=>{const x=-8+(i%4)*5,z=ROOM-4+(i/4|0)*4;box(2.6,.15,1.3,[0x8b5a2b,0x444a55,0x111111][SV.lvl-1],x,1.1,z,roomG);for(const o of[-1.1,1.1])box(.15,1.1,1.1,0x333333,x+o,.55,z,roomG);
  for(let m=0;m<Math.min(SV.lvl,2);m++)box(.9,.6,.08,0x3dd6ff,x-.5+m,1.55,z-.2,roomG);const p=driver({g:roomG,t:1});p.position.set(x,.1,z+1);p.rotation.y=Math.PI;desks.push([x,z+.4])});
 if(SV.lvl>1){box(4,.8,1.6,0xc8102e,8,.4,ROOM+5,roomG);desks.push([8,ROOM+5])}if(SV.lvl>2)tube(.6,.4,2,P(0x3f7d3a),-9.5,1,ROOM+6,roomG);
 const g=wc.getContext('2d');g.fillStyle='#111';g.fillRect(0,0,512,256);g.fillStyle='#ff6a00';g.font='bold 30px sans-serif';g.fillText('Portfolio wall',16,38);g.fillStyle='#fff';g.font='22px sans-serif';(O.works||[]).slice(-6).forEach((w,i)=>g.fillText(`${'★'.repeat(w.s)} ${w.n}`,16,76+i*32));wt.needsUpdate=true}
function goIn(){inside=true;car=null;jy=vy=0;furnish();man.position.set(0,0,ROOM+7);man.rotation.y=Math.PI;say('Welcome to Zyrac. Walk out the front to leave.')}
function goOut(){inside=false;again2=4;man.position.set(-60,0,45);man.rotation.y=0}
const free=(x,z)=>Math.abs(x)<10.4&&z>ROOM-8.4&&!desks.some(([a,b])=>Math.abs(x-a)<1.8&&Math.abs(z-b)<1.1);
const hqStep=step;step=function(dt){hqTop.rotation.y+=dt*.15;again2-=dt;
 if(inside){msgT-=dt;const turn=(K.a?1:0)-(K.d?1:0)||-J,go=(K.w?1:0)-(K.s?1:0),p=man.position;man.rotation.y+=turn*dt*3;
  const x=p.x+Math.sin(man.rotation.y)*go*5*dt,z=p.z+Math.cos(man.rotation.y)*go*5*dt;if(free(x,p.z))p.x=x;if(free(p.x,z))p.z=z;if(go)gait+=dt*9;pose(go?.6:0);
  $('job').textContent='Zyrac office. Open ☰ Town → Office to manage.';$('note').textContent=msgT>0?msg:'';if(p.z>ROOM+9)goOut();return}
 hqStep(dt);const p=(car?car.g:man).position;if(!car&&!F&&again2<=0&&Math.hypot(p.x+60,p.z-40)<2.8)goIn()};

// real Zyrac work as project types
lead=function(){const[name,size]=pick([['business website',20],['menu + WhatsApp ordering',35],...(O.rep>=40?[['hotel management system',120]]:[])]);const s=Math.round(size*rnd(.8,1.3));
 return{name:pick(['Cafe','Bakery','Studio','Hotel'])+' '+name,size:s,fee:Math.round(s*rnd(360,440)*(1+O.rep/200)/100)*100,days:Math.ceil(s/3)+6}};
newLeads();
let quote=null;const take=ACT.take;
ACT.take=i=>{quote={i:+i,m:1,d:0}};
const chance=q=>Math.max(.05,Math.min(.95,.75-(q.m-1)*1.6+(O.rep-20)/200-q.d*.03));
ACT.price=v=>quote.m=+v;ACT.days=v=>quote.d=+v;
ACT.send=()=>{const l=O.leads[quote.i];if(!l||O.proj){quote=null;return}if(!count('dev'))return say('Hire a developer first');
 if(Math.random()<chance(quote)){l.fee=Math.round(l.fee*quote.m);l.days+=quote.d;take(quote.i);say('Client agreed!')}else{O.leads.splice(quote.i,1);say('Client walked away')}quote=null};
const sync2=f=>v=>{f(v);sync();if(inside)furnish()};['hire','fire','up'].forEach(k=>ACT[k]=sync2(ACT[k]));
ACT.train=i=>{const c=O.crew[+i];if(c&&c.s<2&&pay(1500))c.s=+(c.s+.2).toFixed(1)};
ACT.promo=i=>{const c=O.crew[+i];if(c&&!c.sr&&c.s>=1.4){c.sr=true;O.morale=Math.min(100,O.morale+10)}};

// Muaaz changes and emergencies
let ev=null;
function raise(title,time,choices){ev={title,left:time,choices};open('event')}
const EVENTS=()=>{const p=O.proj;return[
 ['Muaaz: “Bas ek chhota sa change…”',0,[['Charge 15% extra',()=>{p.size*=1.12;if(Math.random()<.7)p.fee=Math.round(p.fee*1.15);else O.rep=Math.max(0,O.rep-2)}],['Do it free',()=>{p.size*=1.12;O.rep=Math.min(100,O.rep+3);O.morale-=4}],['Say no',()=>{O.rep=Math.max(0,O.rep-5)}]]],
 ['Server crash!',8,[['Pay ₹800 for a fix',()=>{if(!pay(800))p.bugs+=8}],['Team fixes it (lose 2 days)',()=>{p.left-=2}]]],
 ['Power cut!',8,[['Rent a generator ₹500',()=>{if(!pay(500))p.left-=2}],['Wait it out',()=>{p.left-=2;O.morale+=3}]]],
 ['Client moved the deadline up!',8,[['Push overtime',()=>{p.left-=3;O.over=true}],['Negotiate (reputation risk)',()=>{if(Math.random()>.4+O.rep/200){p.left-=3;O.rep-=4}}]]]]};
ACT.ev=i=>{if(!ev)return;ev.choices[+i][1]();ev=null;open(null)};
const day=officeDay;officeDay=function(){if(ev)return;sync();const p=O.proj,d=p?p.done:0,st=p?p.stage:0,b=p?p.bugs:0;
 const extra=O.crew.filter(c=>c.sr).reduce((a,c)=>a+ROLE[c.r][1]*.5,0);cash=Math.max(0,cash-extra);O.spent+=extra;
 day();
 if(p&&O.proj===p&&p.stage===st&&p.done>d){const team=O.crew.filter(c=>c.r===STAGES[st]);if(team.length){const skill=team.reduce((a,c)=>a+c.s+(c.sr?.2:0)+(O.over&&c.t==='Night owl'?.2:0),0)/team.length;p.done=d+(p.done-d)*skill}
  if(p.bugs>b)p.bugs=b+(p.bugs-b)*(team.some(c=>c.t==='Jugaadu')?.7:1)}
 O.morale=Math.min(100,O.morale+O.crew.filter(c=>c.t==='Chill').length*.5);
 if(p&&!O.proj){const q=Math.max(0,100-p.bugs/p.size*300);(O.works=O.works||[]).push({n:p.name,s:Math.max(1,Math.ceil(q/20)-(p.left<0?1:0))});if(inside)furnish()}
 else if(O.proj&&Math.random()<.14)raise(...pick(EVENTS()))};
setInterval(()=>{if(ev&&ev.left>0&&--ev.left===0&&panel==='event'){ACT.ev(ev.choices.length-1);say('Too slow!')}else if(panel==='event')draw2()},1000);
const bizDraw=draw2;draw2=function(){
 if(panel==='event'){if(!ev)return;$('panel').innerHTML=`<h5>${ev.title}</h5><p>${ev.left?ev.left+' seconds to decide':''}</p>`+ev.choices.map((c,i)=>btn('ev:'+i,c[0])).join('');return}
 bizDraw();if(panel!=='office')return;sync();const e=$('panel'),s=e.scrollTop;let h='';
 if(quote&&O.leads[quote.i]){const l=O.leads[quote.i];h+=`<div class="border rounded p-2 mt-2"><b>Quote for ${l.name}</b><br>₹${Math.round(l.fee*quote.m)} in ${l.days+quote.d} days · ${Math.round(chance(quote)*100)}% chance<div>${[.85,1,1.2,1.4].map(m=>btn('price:'+m,'₹ ×'+m,'light')).join('')}</div><div>${[-3,0,4].map(d=>btn('days:'+d,(d>0?'+':'')+d+' days','light')).join('')}</div>${btn('send','Send quote')}</div>`}
 h+='<h6 class="mt-2">Team</h6>'+O.crew.map((c,i)=>`<div class="small">${c.sr?'Sr. ':''}<b>${c.n}</b>, ${ROLE[c.r][0]} · skill ${c.s} · ${c.t} ${c.s<2?btn('train:'+i,'Train ₹1500','light'):''}${!c.sr&&c.s>=1.4?btn('promo:'+i,'Promote','info'):''}</div>`).join('');
 h+='<h6 class="mt-2">Portfolio</h6><div class="small">'+((O.works||[]).slice(-8).map(w=>'★'.repeat(w.s)+' '+w.n).join('<br>')||'No deliveries yet')+'</div><a class="btn btn-warning mt-2" target="_blank" rel="noopener" href="https://instagram.com/zyrac__">Contact Zyrac: zyrac__</a>';
 e.insertAdjacentHTML&&e.insertAdjacentHTML('beforeend',h);e.scrollTop=s};
const open0=open;open=function(v){if(ev&&v!=='event')return say('Answer the alert first');open0(v)};

// in-game GPS: shortest road route, distance, turns
const RV=[...Array(10)].map((_,i)=>-180+40*i),nodes=[],adj=[],edges=[];
RV.forEach(x=>RV.forEach(z=>{nodes.push([x,z]);adj.push([])}));
const link2=(a,b)=>{const w=Math.hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1]);adj[a].push([b,w]);adj[b].push([a,w]);edges.push([a,b])};
for(let i=0;i<10;i++)for(let j=0;j<10;j++){const k=i*10+j;if(j<9)link2(k,k+1);if(i<9&&(i!==4||BR.includes(RV[j])))link2(k,k+10)}
function snap(x,z){let best;for(const[a,b]of edges){const[ax,az]=nodes[a],dx=nodes[b][0]-ax,dz=nodes[b][1]-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz);if(!best||d<best.d)best={a,b,p:[px,pz],d}}return best}
function route(from,to){const s=snap(from.x,from.z),e=snap(to.x,to.z),far=(p,n)=>Math.hypot(p[0]-nodes[n][0],p[1]-nodes[n][1]),dist=Array(100).fill(1e9),prev=Array(100).fill(-1),done=Array(100).fill(false);
 dist[s.a]=far(s.p,s.a);dist[s.b]=far(s.p,s.b);
 for(;;){let u=-1;for(let i=0;i<100;i++)if(!done[i]&&dist[i]<1e9&&(u<0||dist[i]<dist[u]))u=i;if(u<0)break;done[u]=true;for(const[v,w]of adj[u])if(dist[u]+w<dist[v]){dist[v]=dist[u]+w;prev[v]=u}}
 let pts;if((s.a===e.a&&s.b===e.b))pts=[s.p,e.p];else{const end=dist[e.a]+far(e.p,e.a)<dist[e.b]+far(e.p,e.b)?e.a:e.b;pts=[e.p];for(let n=end;n>=0;n=prev[n])pts.unshift(nodes[n]);pts.unshift(s.p)}
 pts=[[from.x,from.z],...pts,[to.x,to.z]].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.5);
 let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return{pts,len}}
function turnText(pts){let run=0;for(let i=1;i<pts.length-1;i++){const a=[pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]],b=[pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]];run+=Math.hypot(...a);const c=(a[0]*b[1]-a[1]*b[0])/(Math.hypot(...a)*Math.hypot(...b)||1);if(Math.abs(c)>.6&&run>6)return`In ${run|0} m turn ${c>0?'right':'left'}`}return'Go straight'}
let dest2=null,nav=null,navT=0;
const dots=[...Array(40)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.45,8,8),new THREE.MeshBasicMaterial({color:0x2b8cff}));m.visible=false;scene.add(m);return m});
const spots=()=>[...places,{n:'Zyrac Patang Tower',x:-60,z:40},{n:'Fight Night',x:DOOR.x,z:DOOR.z},...PUMPS.map(([x,z],i)=>({n:'Petrol pump '+(i+1),x,z}))];
const big=$('big').getContext('2d');
function paint(g,size){const k=size/400,X=v=>(v+200)*k;g.clearRect(0,0,size,size);g.fillStyle='#e9e5dc';g.fillRect(0,0,size,size);g.fillStyle='#9cc9e8';g.fillRect(X(-14),0,28*k,size);
 g.strokeStyle='#fff';g.lineWidth=7*k;for(const[a,b]of edges){g.beginPath();g.moveTo(X(nodes[a][0]),X(nodes[a][1]));g.lineTo(X(nodes[b][0]),X(nodes[b][1]));g.stroke()}
 if(nav){g.strokeStyle='#1a73e8';g.lineWidth=5*k;g.beginPath();nav.pts.forEach(([x,z],i)=>g[i?'lineTo':'moveTo'](X(x),X(z)));g.stroke()}
 g.font=`bold ${11*k}px sans-serif`;g.textAlign='center';for(const s of spots()){g.fillStyle=dest2&&s.n===dest2.n?'#d93025':'#444';g.beginPath();g.arc(X(s.x),X(s.z),4*k,0,7);g.fill();g.fillText(s.n,X(s.x),X(s.z)-6*k)}
 const me=(car?car.g:man).position;g.fillStyle='#1a73e8';g.beginPath();g.arc(X(me.x),X(me.z),7*k,0,7);g.fill()}
const showMap=v=>{$('gps').style.display=v?'flex':'none';for(const k in K)K[k]=false};
$('map').onclick=()=>{if(on&&!inside&&!F)showMap(true)};$('gpsX').onclick=()=>showMap(false);$('gpsStop').onclick=()=>{dest2=null};
$('big').onpointerdown=e=>{const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*400-200,z=(e.clientY-r.top)/r.height*400-200;
 const near=spots().sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];if(Math.hypot(near.x-x,near.z-z)<18)dest2=near;else{const s=snap(x,z);dest2={n:'Dropped pin',x:s.p[0],z:s.p[1]}}navT=0};
const mmap=$('map').getContext('2d');
const gpsStep=step;step=function(dt){gpsStep(dt);
 const me=(car?car.g:man).position,to=dest2||goal;$('map').style.pointerEvents='auto';
 if(inside||F||!to){nav=null;dots.forEach(d=>d.visible=false);$('nav').textContent='';return}
 if((navT-=dt)<=0){navT=.4;nav=route(me,to);
  let i=0,left=6;for(let s=1;s<nav.pts.length&&i<40;s++){const[ax,az]=nav.pts[s-1],[bx,bz]=nav.pts[s],L=Math.hypot(bx-ax,bz-az);for(;left<L&&i<40;left+=6){dots[i].position.set(ax+(bx-ax)*left/L,.5,az+(bz-az)*left/L);dots[i++].visible=true}left-=L}
  while(i<40)dots[i++].visible=false;
  const v=car?Math.max(8,Math.abs(car.v)):5;$('nav').textContent=`➤ ${to.n}: ${nav.len|0} m · ${Math.ceil(nav.len/v)} s · ${turnText(nav.pts)}`;
  if($('gps').style.display==='flex')paint(big,800)}
 if(dest2&&Math.hypot(me.x-dest2.x,me.z-dest2.z)<7){say('You have arrived at '+dest2.n);dest2=null}};
const oldDraw=draw;draw=function(me){oldDraw(me);if(!nav)return;mmap.save();mmap.translate(130,130);mmap.scale(1.3,1.3);mmap.translate(-me.x,-me.z);mmap.strokeStyle='#2b8cff';mmap.lineWidth=4;mmap.beginPath();nav.pts.forEach(([x,z],i)=>mmap[i?'lineTo':'moveTo'](x,z));mmap.stroke();mmap.restore()};

// Zyrac: maintenance contracts, profit chart, milestones
const GOALS=[['First delivery',()=>SV.done>=1,2000],['Team of 5',()=>O.staff.length>=5,3000],['Reputation 60',()=>O.rep>=60,5000],['3 AMC clients',()=>(O.amc||[]).length>=3,8000],['10 deliveries',()=>SV.done>=10,15000]];
const bday=officeDay;officeDay=function(){const before=cash,n=(O.works||[]).length;bday();if(ev&&O.day===O.last)return;O.last=O.day;O.amc=O.amc||[];O.got=O.got||[];
 const w=(O.works||[])[n];if(w&&w.s>=4&&O.amc.length<5){O.amc.push({n:w.n,fee:120+w.s*30,left:30});note(w.n+' signed a 30 day AMC')}
 const support=count('dev')+count('test');O.amc=O.amc.filter(c=>{if(support){cash+=c.fee;O.earned+=c.fee;return --c.left>0}note(c.n+' cancelled: no support staff');return false});
 O.chart=[...(O.chart||[]),cash-before].slice(-14);
 GOALS.forEach(([t,ok,r],i)=>{if(!O.got[i]&&ok()){O.got[i]=1;cash+=r;say(`Milestone: ${t}! +₹${r}`)}})};
const zDraw=draw2;draw2=function(){zDraw();if(panel!=='office')return;const e=$('panel'),c=O.chart||[],max=Math.max(1,...c.map(Math.abs));
 e.insertAdjacentHTML&&e.insertAdjacentHTML('beforeend',`<h6 class="mt-3">Cash change, last ${c.length} days</h6><div class="d-flex align-items-end gap-1" style="height:60px">${c.map(v=>`<div title="₹${v|0}" class="flex-fill bg-${v<0?'danger':'success'}" style="height:${Math.max(3,Math.abs(v)/max*100)}%"></div>`).join('')}</div>
 <h6 class="mt-2">AMC clients (${(O.amc||[]).length}/5)</h6><div class="small">${(O.amc||[]).map(a=>`${a.n}: ₹${a.fee}/day, ${a.left} days`).join('<br>')||'Deliver a 4 star project with a developer or tester on staff'}</div>
 <h6 class="mt-2">Milestones</h6><div class="small">${GOALS.map((g,i)=>`${(O.got||[])[i]?'✅':'⬜'} ${g[0]} (₹${g[2]})`).join('<br>')}</div>`)};

// Zyrac Rush, levels, challenges, reward popups
let rush=null,lastCash=cash,lastMsg='';
SV.xp=SV.xp||0;SV.rush=SV.rush||0;SV.ch=SV.ch||{near:0,drift:0,jump:0};
const CH=[['near','Near miss',3],['drift','Drift!',3],['jump','Jhakaas jump',2]];
const level=()=>Math.floor(Math.sqrt(SV.xp/150))+1;
function pop(t,big){const d=document.createElement('div');d.className='pop'+(big?' big':'');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1200)}
function target(){const me=(car?car.g:man).position;let x,z,i=0;do{x=pick([-1,1])*(20+40*(Math.random()*4|0));z=rnd(-170,170)}while((Math.abs(Math.hypot(x-me.x,z-me.z)-70)>30)&&++i<60);mark({n:'Rush drop',x,z})}
function startRush(){open(null);if(F)leave('');inside&&goOut();if(!car){car=parked[0];man.position.copy(car.g.position)}car.g.position.set(-100,0,20);car.a=0;car.v=car.s=car.dmg=0;dmg=0;fuel=100;heat=0;dest2=null;rush={t:45,score:0,combo:0,keep:0};target();pop('GO!',true)}
function endRush(){const s=rush.score,best=s>SV.rush;SV.rush=Math.max(SV.rush,s);cash+=s/5|0;rush=null;setup();save();rushEnd={s,best};open('rush')}
let rushEnd=null;
const mis=mission;mission=function(dt,p){if(!rush)return mis(dt,p);
 rush.t-=dt;rush.keep-=dt;if(rush.keep<=0)rush.combo=0;
 if(Math.hypot(p.x-goal.x,p.z-goal.z)<7){rush.combo++;rush.keep=12;const gain=100*Math.min(8,rush.combo);rush.score+=gain;rush.t=Math.min(60,rush.t+6);pop(`+${gain}  x${rush.combo}`,true);tone(440+rush.combo*80,.15);target()}
 if(rush.t<=0)endRush()};
const funStep=step;step=function(dt){funStep(dt);
 if(rush){fuel=100;}
 if(cash>lastCash){const d=cash-lastCash;SV.xp+=d/10;pop('+₹'+(d|0));tone(880,.1);
   if(level()>(SV.lv||1)){SV.lv=level();cash+=SV.lv*500;pop('LEVEL '+SV.lv+'!',true);say(`Level ${SV.lv} reward: ₹${SV.lv*500}`)}}
 lastCash=cash;
 if(msg!==lastMsg){lastMsg=msg;for(const[k,start,need]of CH)if(msg.startsWith(start)){if(rush){rush.score+=50;rush.keep+=2}if(++SV.ch[k]===need){cash+=1500;pop('Challenge done +₹1500',true)}}}};
const funDraw=draw2;draw2=function(){
 if(panel==='rush'){$('panel').innerHTML=rushEnd?`<h5>Time up</h5><p class="score">${rushEnd.s}</p><p>${rushEnd.best?'New best!':'Best '+SV.rush}</p>${btn('rush','Play again')}${btn('share','Challenge a friend','light')}${btn('close','Close','secondary')}`:'';return}
 funDraw();if(panel!=='menu')return;const e=$('panel');e.insertAdjacentHTML&&e.insertAdjacentHTML('beforeend',`<h6 class="mt-3">Level ${level()} · Rush best ${SV.rush}</h6><div class="small">${CH.map(([k,n,need])=>`${SV.ch[k]>=need?'✅':'⬜'} ${n.replace('!','').replace('Jhakaas','Ramp')} ${Math.min(need,SV.ch[k])}/${need}`).join('<br>')}</div>`)};
ACT.rush=()=>startRush();
ACT.share=()=>{const t=`Amdavad Drive Rush me mera score ${rushEnd.s}. Beat karke dikhao! Zyrac @zyrac__`;navigator.clipboard?navigator.clipboard.writeText(t).then(()=>say('Challenge copied. Paste it to a friend.'),()=>say(t)):say(t)};
$('rushBtn').onclick=()=>{if(!on)$('go').onclick();startRush()};
