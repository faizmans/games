function control(){const o=drive,b=o.body,v=o.v,f=b.quaternion.vmult(new C.Vec3(0,0,1)),sp=b.velocity.dot(f),thr=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)||(Math.abs(joy.y)>.2?joy.y:0),st=(keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0)||-joy.x,boost=keys.shift?1.5:1,drift=keys[' '];
const braking=thr*sp<-1,run=!braking&&Math.abs(sp)<o.max*(boost>1?1.35:1)*(thr<0?.35:1);
for(let i=0;i<4;i++){v.applyEngineForce(i>1&&run?-thr*o.force*boost:0,i);v.setBrake(braking?5:drift&&i>1?1.5:thr?0:.7,i);v.wheelInfos[i].frictionSlip=i>1&&drift?1:3}
o.steer=st*.55/(1+Math.abs(sp)/13);v.setSteeringValue(o.steer,0);v.setSteeringValue(o.steer,1);o.g.tail.material.emissive.set(braking?0xff0000:0x550000);
const h=Math.atan2(f.x,f.z),up=b.quaternion.vmult(new C.Vec3(0,1,0));if(o.type!='car'){b.angularVelocity.x=b.angularVelocity.z=0;b.quaternion.setFromEuler(0,h,0)}else if(up.y<.4){b.quaternion.setFromEuler(0,h,0);b.position.y+=1}
if(Math.abs(sp)>1)camYaw+=Math.atan2(Math.sin(h-camYaw),Math.cos(h-camYaw))*.05;return sp}
let shake=0;cars.forEach(o=>o.body.addEventListener('collide',e=>{const i=Math.abs(e.contact.getImpactVelocityAlongNormal());if(o===drive&&i>4)shake=Math.min(1,i/20)}));
let last=performance.now(),acc=0,t=0,sp=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.max(.001,Math.min(.1,(now-last)/1000));last=now;t+=dt;acc+=dt;
for(let k=0,N=Math.max(1,Math.ceil(dt*60-.2));k<N;k++){if(drive)sp=control();else{let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)||joy.x,y=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)||joy.y,s=keys.shift?16:9.5,c=Math.cos(camYaw),n=Math.sin(camYaw);pb.velocity.x=(n*y-c*x)*s;pb.velocity.z=(c*y+n*x)*s}world.step(dt/N)}
const p=pos(),spd=Math.hypot(pb.velocity.x,pb.velocity.z);
for(const o of cars){o.g.position.copy(o.body.position);o.g.quaternion.copy(o.body.quaternion);const f=o.body.quaternion.vmult(new C.Vec3(0,0,1));o.spin+=o.body.velocity.dot(f)*dt/.35;for(const[w,front]of o.wheels){w.rotation.x=o.spin;w.rotation.y=front?o.steer||0:0}if(o.type=='scoot'&&o===drive)o.g.rotateZ(-(o.steer||0)*Math.min(1,Math.abs(sp)/8))}
props.forEach(([m,b])=>{m.position.copy(b.position);m.quaternion.copy(b.quaternion)});
avatar.visible=!drive||drive.type=='scoot';
if(drive){avatar.position.set(p.x,p.y-.4,p.z);avatar.quaternion.copy(drive.g.quaternion);
}
else{avatar.position.set(p.x,p.y-.4+(spd>1?Math.abs(Math.sin(t*10))*.04:0),p.z);const ry=avatar.rotation.y,aim=spd>1?Math.atan2(pb.velocity.x,pb.velocity.z):ry;avatar.rotation.set(0,ry+Math.atan2(Math.sin(aim-ry),Math.cos(aim-ry))*Math.min(1,14*dt),0);
}
life(t);extras(dt,p);crime(dt,p);
(avatar.legs||[]).forEach((l,i)=>l.rotation.x=i==2&&punchT>0?-1.6:!drive&&spd>1?Math.sin(t*10+i*Math.PI)*.7:0);
npcs.forEach((q,i)=>{if(!q.follow)return;const g=q.g.position,dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz);if(d>30)g.set(p.x-2,0,p.z);else if(d>3){g.x+=dx/d*6*dt;g.z+=dz/d*6*dt}});
train.position.z=(t*22%620)-380;
const dist=drive?9:6;shake*=.9;const cp=new T.Vector3(p.x-Math.sin(camYaw)*dist,p.y+(drive?4:3.2),p.z-Math.cos(camYaw)*dist),hit=new C.RaycastResult();world.raycastClosest(new C.Vec3(p.x,p.y+1,p.z),new C.Vec3(cp.x,cp.y,cp.z),{skipBackfaces:true},hit);const blocked=hit.hasHit&&hit.body.type===C.Body.STATIC;if(blocked)cp.lerp(new T.Vector3(p.x,p.y+1,p.z),1-Math.max(.4,hit.distance/Math.hypot(cp.x-p.x,cp.y-p.y-1,cp.z-p.z)-.08));if(blocked)cp.y+=2.5;cam.position.lerp(cp,1-Math.exp(-(blocked?20:12)*dt));cam.position.x+=(R()-.5)*shake;cam.position.y+=(R()-.5)*shake;cam.lookAt(p.x,p.y+1,p.z);
sun.position.set(p.x+50,42,p.z+30);sun.target.position.set(p.x,0,p.z);dome.position.copy(cam.position);
if(drive){const f=new T.Vector3(0,0,1).applyQuaternion(drive.g.quaternion);lamp.position.copy(drive.g.position).addScaledVector(f,2);lamp.target.position.copy(lamp.position).addScaledVector(f,10)}lamp.visible=!!drive;
msgT-=dt;$('info').innerHTML=`<b>${near(p.x,p.z).n}</b><br>${drive?Math.round(Math.abs(sp)*3.6)+' km/h':'On foot'}<br>₹${save.money||0}${job?' · '+(job.stage?'Drop at ':'Pick up at ')+stops[job.i][0]+(job.stage?' · '+Math.max(0,job.t|0)+'s':''):''}${msgT>0?'<br>'+msg.replace(/</g,''):''}`;
drawMap($('radar').getContext('2d'),1.8,p.x,p.z,220);ren.render(scene,cam)}
requestAnimationFrame(loop);
