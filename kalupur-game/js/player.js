// player and people
function human(shirt){const g=new T.Group(),skin=0xb9784a;const torso=new T.Mesh(new T.LatheGeometry([[0,0],[.19,0],[.17,.18],[.23,.42],[.23,.53],[.09,.62],[0,.63]].map(a=>new T.Vector2(...a)),16),M(shirt));torso.position.y=.9;torso.scale.z=.65;torso.castShadow=true;g.add(torso);
const limb=(x,y,r,len,c,end,arm)=>{const l=new T.Group();l.position.set(x,y,0);ball(r,c,0,0,0,l);cyl(r,r*.7,len,c,0,-len/2,0,l);if(arm){cyl(r*.65,r*.5,len*.45,skin,0,-len*.8,0,l);ball(.055,skin,0,-len-.04,0,l,1,1.3,.8)}else ball(.09,end,0,-len,.06,l,.9,.65,1.6);g.add(l);return l};
g.legs=[limb(-.11,.93,.1,.85,0x2b3450,0x1a1412),limb(.11,.93,.1,.85,0x2b3450,0x1a1412),limb(.27,1.43,.075,.6,shirt,0,1),limb(-.27,1.43,.075,.6,shirt,0,1)];
cyl(.065,.07,.12,skin,0,1.56,0,g);ball(.15,skin,0,1.71,0,g,.95,1.15,1);ball(.16,0x17100c,0,1.77,-.025,g,1,.85,1.02);ball(.03,skin,0,1.69,.15,g,.8,1.2,1);for(const a of[-.055,.055])ball(.018,0x111111,a,1.73,.14,g);scene.add(g);return g}
let save={name:'Amdavadi',handle:'@kalupur',bio:'',spawn:1,cat:'#e88a2d',bond:0,fr:{}};try{Object.assign(save,JSON.parse(localStorage.getItem('kal')||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem('kal',JSON.stringify(save))}catch(e){}};
let avatar=human(0xff7a1a);
const pb=new C.Body({mass:60,shape:new C.Sphere(.4),fixedRotation:true});pb.updateMassProperties();pb.allowSleep=false;world.addBody(pb);
const pmat=new C.Material(),smat=new C.Material();world.bodies.forEach(b=>{if(!b.mass)b.material=smat});pb.material=pmat;world.addContactMaterial(new C.ContactMaterial(pmat,smat,{friction:0,restitution:0}));
function tp([x,z]){if(drive){exit()}pb.position.set(x,1,z);pb.velocity.set(0,0,0)}
