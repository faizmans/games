const T=THREE,C=CANNON,$=id=>document.getElementById(id),R=Math.random,mobile=matchMedia('(pointer:coarse)').matches;
const P=(x,y)=>[(x-320)*.8,(y-205)*.8],pts=s=>s.split(' ').map(a=>P(...a.split(',').map(Number)));
const bound=pts('115,60 195,12 250,10 295,60 370,45 505,48 525,22 600,35 600,300 505,310 450,362 200,374 15,388 18,228 60,175 118,85');
const roads=[['Kalupur Rd',17,'460,0 500,60 540,140 560,190 563,300 545,409'],['Relief Rd',14,'0,228 40,205 130,185 220,195 330,220 400,232 480,218 600,218'],['Tankshal Rd',11,'335,120 300,165 250,230 170,310 100,385'],['Kalupur Tower Rd',11,'335,120 400,90 500,45'],['Gandhi Rd',13,'0,390 100,383 250,368 405,362 450,355'],['Panchpatti Rd',9,'175,0 245,30 295,90 335,120'],['Jayanti Dalal Rd',10,'22,228 20,388'],['Nawa Darwaja Rd',8,'325,222 320,300 312,400'],['Reid Rd',10,'450,355 500,305 560,250'],['Revdi Bazar Rd',9,'490,218 488,300 478,409'],['Kalupur Kothi Rang Rd',8,'455,50 462,220'],['Moti Baluchwad Pol',5,'335,120 318,90 345,45 365,10'],['Pole lane',5,'130,90 200,110 245,150 250,230'],['Pol lane',5,'130,185 140,260 215,265 320,280 410,285']].map(r=>({n:r[0],w:r[1],p:pts(r[2])}));
const marks=[['Swaminarayan Mandir',150,110,155,150],['Kalupur Tower',306,108,320,140],['Tankshal Market',218,328,195,310],['Panchkuva Darwaza',412,362,385,361],['Railway Station',628,290,570,285],['Sunshine Dormitory',95,162,95,187],['Hotel Gitanjali',258,176,258,203],['Hotel Sagar Inn',395,207,395,232]].map(m=>({n:m[0],p:P(m[1],m[2]),go:P(m[3],m[4])}));

const ren=new T.WebGLRenderer({canvas:$('c'),antialias:!mobile});ren.setPixelRatio(Math.min(devicePixelRatio,mobile?1.15:1.5));
ren.toneMapping=T.ACESFilmicToneMapping;ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=!mobile;ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.5,700);scene.fog=new T.Fog(0,80,420);
function size(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}onresize=size;size();
const hemi=new T.HemisphereLight(0xffffff,0x554433,.7),sun=new T.DirectionalLight(0xffffff,1);scene.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?1024:2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:250});sun.shadow.bias=-.001;

const world=new C.World();world.gravity.set(0,-24,0);world.broadphase=new C.SAPBroadphase(world);world.allowSleep=true;
world.defaultContactMaterial.friction=.3;world.defaultContactMaterial.restitution=.15;
const gp=new C.Body({mass:0,shape:new C.Plane()});gp.quaternion.setFromEuler(-Math.PI/2,0,0);gp.aabbNeedsUpdate=true;world.addBody(gp);
const mats={},M=(c,o)=>mats[c+JSON.stringify(o||0)]||(mats[c+JSON.stringify(o||0)]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o)));
const BG=new T.BoxGeometry(1,1,1);
function box(w,h,d,c,x,y,z,par=scene,ry=0){const m=new T.Mesh(BG,c.isMaterial?c:M(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;par.add(m);return m}
function cyl(r1,r2,h,c,x,y,z,par=scene,n=12){const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),c.isMaterial?c:M(c));m.position.set(x,y,z);m.castShadow=true;par.add(m);return m}
function solid(w,h,d,x,y,z,ry=0){const b=new C.Body({mass:0,shape:new C.Box(new C.Vec3(w/2,h/2,d/2))});b.position.set(x,y,z);b.quaternion.setFromEuler(0,ry,0);b.aabbNeedsUpdate=true;world.addBody(b)}
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function sign(text,x,y,z,w=10,par=scene){const s=new T.Sprite(new T.SpriteMaterial({map:tex(512,96,g=>{g.fillStyle='#1b1230';g.fillRect(0,0,512,96);g.fillStyle='#ffcf5c';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText(text,256,62,500)})}));s.position.set(x,y,z);s.scale.set(w,w*.19,1);par.add(s);return s}
