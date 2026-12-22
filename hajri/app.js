const KEY='hajri-v1',$=s=>document.querySelector(s);
const today=()=>new Date().toLocaleDateString('en-CA'),money=n=>'₹'+Number(n).toLocaleString('en-IN');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const seed={upi:'yourname@bank',payee:'Your Tuition Class',students:['Aarav Patel','Diya Shah','Kabir Mehta','Isha Desai','Vivaan Joshi','Anaya Trivedi'].map((name,i)=>({id:i+1,name,phone:''})),attendance:{},fees:[]};
seed.batches=[{id:1,name:'Std 9 Maths',time:'16:00'},{id:2,name:'Std 10 Science',time:'18:00'}];seed.students.forEach((s,i)=>s.batch=i<3?1:2);
seed.students.forEach(s=>seed.fees.push({id:s.id,sid:s.id,amt:1500,due:today(),status:'due',utr:''}));
let db=seed;try{db=JSON.parse(localStorage.getItem(KEY))||seed}catch{}
db.batches??=[];db.pins??={owner:'1111',teacher:'2222'};
if(!db.teachers){db.teachers=[{id:1,name:'Teacher',pin:db.pins.teacher||'2222'}];db.batches.forEach(b=>b.teacher=1);delete db.pins.teacher;try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}}
let tid=+sessionStorage.getItem('hajri-tid'),role=sessionStorage.getItem('hajri-role');if(role==='teacher'&&!db.teachers.some(t=>t.id===tid))role=null;
let page=role==='teacher'?'attendance':role?'home':'login',paying=null;
let batch=null;
const batchName=id=>db.batches.find(b=>b.id===id)?.name||'No batch';
const mine=()=>owner()?db.batches:db.batches.filter(b=>b.teacher===tid);
const visible=()=>owner()?db.students:db.students.filter(s=>mine().some(b=>b.id===s.batch));
const can=sid=>visible().some(s=>s.id===sid);
const teacherOptions=sel=>[{id:0,name:'No teacher'},...db.teachers].map(t=>`<option value="${t.id}" ${t.id===(sel||0)?'selected':''}>${esc(t.name)}</option>`).join('');
const pinOk=(p,id)=>/^[0-9]{4,8}$/.test(p)&&!db.teachers.some(t=>t.pin===p&&t.id!==id);
const groups=()=>[...mine(),...(owner()&&db.students.some(s=>!s.batch)?[{id:0,name:'No batch'}]:[])];
const inBatch=()=>visible().filter(s=>(s.batch||0)===batch);
const options=sel=>[{id:0,name:'No batch'},...db.batches].map(b=>`<option value="${b.id}" ${b.id===(sel||0)?'selected':''}>${esc(b.name)}</option>`).join('');
const owner=()=>role==='owner',initials=n=>esc(n.split(' ').map(w=>w[0]).join('').slice(0,2));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{toast('Could not save on this device')}};
const who=id=>db.students.find(s=>s.id===id);
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),2200)}
const tabs={owner:['home','attendance','fees','students','batches','settings'],teacher:['attendance','fees','students']};
const list=a=>`<div class="list">${a.join('')||'<div class="row"><p>Nothing here yet.</p></div>'}</div>`;
const row=(title,sub,end='')=>`<div class="row"><div>${title}<small>${sub}</small></div><div>${end}</div></div>`;
const btn=(a,id,t,c='')=>`<button class="${c}" data-a="${a}" data-id="${id}">${t}</button>`;
const marks=()=>db.attendance[today()]||{};
const remind=f=>{const s=who(f.sid),p=s.phone.replace(/\D/g,'');return `https://wa.me/${p.length===10?'91'+p:p}?text=${encodeURIComponent(`Fee of ${money(f.amt)} for ${s.name} is due on ${f.due}. Please pay by UPI to ${db.upi}.`)}`};
let noShare=false;
const upiQR=amt=>{const q=qrcode(0,'M');q.addData(`upi://pay?pa=${encodeURIComponent(db.upi).replace('%40','@')}&pn=${encodeURIComponent(db.payee)}&am=${amt}&cu=INR`);q.make();return q};
function qrImage(name,amt){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=720;c.height=960;x.fillStyle='#fff';x.fillRect(0,0,720,960);x.textAlign='center';
 const text=(t,y,size,color='#0c1030')=>{x.fillStyle=color;x.font=`700 ${size}px system-ui,sans-serif`;x.fillText(t,360,y,660)};
 text(db.payee,80,40);text(money(amt),170,80);text('Fee for '+name,225,32,'#626783');
 const q=upiQR(amt),n=q.getModuleCount(),z=Math.floor(560/n),o=(720-n*z)/2;x.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(o+k*z,270+r*z,z,z);
 text('UPI ID: '+db.upi,890,34);text('Scan or copy the ID to pay',935,26,'#626783');
 const b=atob(c.toDataURL('image/png').split(',')[1]);return new File([Uint8Array.from(b,ch=>ch.charCodeAt(0))],'fee-qr.png',{type:'image/png'})}
function sendQR(sid,amt){if(db.upi==='yourname@bank')return toast('Owner: set your UPI ID in Settings first');
 const s=who(sid),text=`Fee reminder: ${money(amt)} for ${s.name}. UPI ID: ${db.upi} (${db.payee}). Scan the QR or pay to this ID, then send us the 12-digit UTR.`;
 let file;try{file=qrImage(s.name,amt)}catch{return toast('QR did not load. Check your internet')}
 log(`Opened QR message of ${money(amt)} for ${s.name}`);
 if(!noShare&&navigator.canShare?.({files:[file]}))return navigator.share({files:[file],text}).catch(e=>{if(e.name!=='AbortError'){noShare=true;toast('Sharing failed. Tap Send QR again')}});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();
 const p=s.phone.replace(/\D/g,'');window.open(`https://wa.me/${p.length===10?'91'+p:p}?text=${encodeURIComponent(text)}`,'_blank','noopener');toast('QR saved. Attach it in the chat')}
const feeRow=f=>row(esc(who(f.sid).name),`${money(f.amt)}, due ${f.due}${f.utr?', UTR '+esc(f.utr):''}`,
 f.status==='paid'?'<span class="stamp">Paid</span>':f.status==='check'?(owner()?btn('approve',f.id,'Approve','go')+' '+btn('reject',f.id,'Reject'):'Waiting for owner'):`${btn('send',f.id,'Send QR','go')} ${btn('pay',f.id,'Show QR')} ${owner()?btn('approve',f.id,'Cash received'):''}`);
const when=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
function log(text,actor){db.log??=[];db.log.unshift({t:Date.now(),who:actor||(owner()?'Owner':db.teachers.find(t=>t.id===tid)?.name||'Unknown'),text});db.log.length=Math.min(db.log.length,2000);save()}
const logRow=l=>`<div class="row entry"><div>${esc(l.text)}<small>${esc(l.who)}, ${when(l.t)}</small></div></div>`;
const feeName=f=>`${money(f.amt)} for ${who(f.sid).name}`;
const views={
login(){return `<section class="login"><h1>Hajri</h1><p>Attendance and fees for your class.</p><form data-f="login"><label><input type="radio" name="role" value="owner" checked><span>Owner</span></label><label><input type="radio" name="role" value="teacher"><span>Teacher</span></label><input name="pin" type="password" inputmode="numeric" required placeholder="PIN" aria-label="PIN"><button class="go">Log in</button></form></section>`},
home(){const t=today(),add=a=>a.reduce((x,f)=>x+f.amt,0),open=db.fees.filter(f=>f.status!=='paid'),paid=db.fees.filter(f=>f.status==='paid'),total=add(db.fees),got=total?add(paid)/total:0,late=open.filter(f=>f.due<t),check=db.fees.filter(f=>f.status==='check'),
 pct=ids=>{let p=0,n=0;Object.values(db.attendance).forEach(m=>ids.forEach(i=>{if(m[i]){n++;if(m[i]==='P')p++}}));return n?Math.round(p/n*100):null},show=v=>v===null?'–':v+'%',
 bar=(name,note,v)=>`<div class="row"><div>${name}<small>${note}</small></div><b>${show(v===null?null:v)}</b><div class="meter" style="--p:${(v||0)/100}"><i></i></div></div>`,
 ids=l=>l.map(s=>s.id),inB=b=>db.students.filter(s=>s.batch===b.id),days=Object.keys(db.attendance).sort().slice(-7),
 watch=db.students.map(s=>{const a=pct([s.id]),d=add(late.filter(f=>f.sid===s.id));return {s,why:[a!==null&&a<75?`Attendance ${a}%`:'',d?`${money(d)} overdue`:''].filter(Boolean).join(', ')}}).filter(x=>x.why);
 return `<section class="hero" style="--p:${got}"><div class="liquid"></div><div><p>Still to collect</p><strong data-n="${add(open)}">${money(add(open))}</strong></div><p>${money(add(paid))} collected of ${money(total)}</p></section>
<div class="kpis">${[['Students',db.students.length],['Attendance',show(pct(ids(db.students)))],['Collected this month',money(add(paid.filter(f=>f.paidAt?.startsWith(t.slice(0,7)))))],['Overdue',money(add(late))],['To approve',check.length],['Teachers',db.teachers.length]].map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>
${check.length?'<h2>Waiting for your approval</h2>'+list(check.map(feeRow)):''}
<h2>Daily attendance</h2><div class="chart">${days.map(d=>{const m=Object.values(db.attendance[d]),v=Math.round(m.filter(x=>x==='P').length/m.length*100);return `<div><b>${v}%</b><i style="height:${v}px"></i><small>${d.slice(8)}/${d.slice(5,7)}</small></div>`}).join('')||'<p>Save attendance to see the trend.</p>'}</div>
<h2>Batch attendance</h2>${list(db.batches.map(b=>bar(esc(b.name),`${inB(b).length} students, ${money(add(open.filter(f=>inB(b).some(s=>s.id===f.sid))))} pending`,pct(ids(inB(b))))))}
<h2>Teachers</h2>${list(db.teachers.map(x=>{const st=db.students.filter(s=>db.batches.some(b=>b.id===s.batch&&b.teacher===x.id)),last=(db.log||[]).find(l=>l.who===x.name);return bar(esc(x.name),`${st.length} students, last active ${last?when(last.t):'never'}`,pct(ids(st)))}))}
<h2>Needs attention</h2>${list(watch.map(x=>row(esc(x.s.name),x.why)))}
<h2>Recent activity</h2>${list((db.log||[]).slice(0,5).map(logRow))}<p><br>${btn('tab','logs','Open audit log','go')}</p>`},
logs(){return `<h1>Audit log</h1><input class="search" type="search" placeholder="Search by person or action" aria-label="Search log"><p><br>${btn('csv',0,'Download CSV')}</p><br>${list((db.log||[]).map(logRow))}`},
attendance(){const g=groups();if(!g.length)return '<h1>Attendance</h1><p>No batch is assigned to you yet. Ask the owner.</p>';
 if(!g.some(b=>b.id===batch)){batch=g[0]?.id??0;draft=null}
 const m=draft??={...marks()},st=inBatch(),off=st.filter(s=>m[s.id]==='A').length,saved=st.length&&st.every(s=>marks()[s.id]);
 return `<h1 id="count">${st.length-off} of ${st.length} present</h1><div class="chips">${g.map(b=>`<button data-a="batch" data-id="${b.id}" aria-pressed="${b.id===batch}">${esc(b.name)}</button>`).join('')}</div><p>${saved?'Saved for today. Tap to change.':'Not saved yet today.'}</p><div class="meter" style="--p:${st.length?1-off/st.length:0}"><i></i></div><div class="tiles">${st.map(s=>{const a=m[s.id]==='A',n=esc(s.name),i=initials(s.name);return `<button class="tile ${a?'off':''}" data-a="mark" data-id="${s.id}" aria-pressed="${a}" aria-label="${n}, mark absent"><span class="face"><i>${i}</i><span>${n}<br><small>Present</small></span></span><span class="face"><i>${i}</i><span>${n}<br><small>Absent</small></span></span></button>`}).join('')||'<p>No students in this batch.</p>'}</div>${st.length?btn('saveAtt',0,'Save attendance','go save'):''}`},
batches(){return `<h1>Batches</h1><form data-f="batch"><input name="name" required placeholder="Batch name"><input name="time" type="time" required aria-label="Start time"><select name="teacher" aria-label="Teacher">${teacherOptions()}</select><button class="go">Add batch</button></form><br>${list(db.batches.map(b=>row(esc(b.name),`${b.time}, ${db.students.filter(s=>s.batch===b.id).length} students`,`<select data-a="teach" data-id="${b.id}" aria-label="Teacher for ${esc(b.name)}">${teacherOptions(b.teacher)}</select> ${btn('delBatch',b.id,'Delete')}`)))}<h2>Teachers</h2>${list(db.teachers.map(t=>row(esc(t.name),esc(db.batches.filter(b=>b.teacher===t.id).map(b=>b.name).join(', ')||'No batches'),btn('pin',t.id,'Reset PIN')+' '+btn('delTeacher',t.id,'Delete'))))}<form data-f="teacher"><input name="name" required placeholder="Teacher name"><input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" required placeholder="PIN, 4 to 8 digits"><button class="go">Add teacher</button></form>`},
fees(){return `<h1>Fees</h1>${list(db.fees.filter(f=>can(f.sid)).map(feeRow))}${owner()?`<form data-f="fee"><input name="amt" type="number" min="1" required placeholder="Amount per student"><select name="batch" aria-label="Who pays"><option value="all">All students</option>${db.batches.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select><input name="due" type="date" required value="${today()}"><button class="go">Create fees</button></form>`:""}`},
students(){const cards=visible().map(s=>{const open=db.fees.filter(f=>f.sid===s.id&&f.status==='due'),sum=open.reduce((a,f)=>a+f.amt,0),waiting=db.fees.some(f=>f.sid===s.id&&f.status==='check'),days=Object.values(db.attendance).filter(m=>m[s.id]),came=days.filter(m=>m[s.id]==='P').length,low=days.length&&came/days.length<.75;
 return {sum,html:`<article data-name="${esc((s.name+' '+batchName(s.batch)).toLowerCase())}" data-due="${sum?1:''}" data-low="${low?1:''}" data-nophone="${s.phone?'':1}">
<div class="who"><i>${initials(s.name)}</i><div><b>${esc(s.name)}</b><small class="${low?'owes':''}">${days.length?`Present ${came} of ${days.length} days`:'No attendance yet'}</small></div></div>
<dl><dt>Batch</dt><dd>${owner()?`<select data-a="assign" data-id="${s.id}" aria-label="Batch for ${esc(s.name)}">${options(s.batch)}</select>`:esc(batchName(s.batch))}</dd><dt>Phone</dt><dd><span>${esc(s.phone||'Not added')}</span>${owner()?btn('phone',s.id,s.phone?'Edit':'Add'):''}</dd></dl>
<footer><div><strong class="${sum?'owes':''}">${sum?money(sum):waiting?'Waiting':'Clear'}</strong><small>${sum?'Fees due':waiting?'Payment approval':'No fees due'}</small></div>${sum?btn('sendAll',s.id,'Send QR','go'):''}</footer></article>`}}).sort((a,b)=>b.sum-a.sum);
 const count=k=>cards.filter(c=>c.html.includes(`data-${k}="1"`)).length;
 return `<h1>Students</h1>${owner()?'<details><summary>Add a student</summary><form data-f="student"><input name="name" required placeholder="Student name"><input name="phone" type="tel" placeholder="Parent phone"><select name="batch" aria-label="Batch">'+options()+'</select><button class="go">Add student</button></form></details>':''}<input class="search" type="search" placeholder="Search by name or batch" aria-label="Search students"><div class="chips">${[['','All',cards.length],['due','Fees due',count('due')],['low','Low attendance',count('low')],['nophone','No phone',count('nophone')]].map(([k,t,n])=>`<button data-a="filter" data-id="${k}" aria-pressed="${k===filter}">${t} ${n}</button>`).join('')}</div><div class="cards">${cards.map(c=>c.html).join('')}</div>`},
settings(){return `<h1>Settings</h1><h2>UPI details</h2><form data-f="upi"><input name="upi" required value="${esc(db.upi)}" aria-label="UPI ID"><input name="payee" required value="${esc(db.payee)}" aria-label="Payee name"><button class="go">Save details</button></form><h2>Change owner PIN</h2><form data-f="pins"><input name="owner" type="password" inputmode="numeric" pattern="[0-9]{4,8}" required placeholder="New owner PIN"><button class="go">Change PIN</button></form>`},
pay(){const f=db.fees.find(f=>f.id===paying),q=upiQR(f.amt);
 return `<h1>Collect ${money(f.amt)}</h1><p>Ask the parent to scan this, or share the UPI ID.</p><div id="qr">${q.createImgTag(6,0,'UPI QR code')}</div>${list([row(esc(db.upi),esc(db.payee),btn('copy',0,'Copy ID'))])}<form data-f="utr"><input name="utr" inputmode="numeric" pattern="[0-9]{12}" required placeholder="12-digit UTR number"><button class="go">Save UTR</button></form>${f.status==='due'?btn('send',f.id,'Send QR on WhatsApp','go wide'):''}`}};
let draft=null;
const icon={home:'M3 11l9-7 9 7v9h-6v-6H9v6H3z',attendance:'M4 5h16v15H4zM8 14l3 3 5-6M8 3v4M16 3v4',fees:'M7 5h10M7 10h10M7 5c8 0 8 9 0 9l8 6',students:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4c4 1 4 6 0 7M19 15c2 1 3 3 3 6',batches:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',settings:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'};
function burst(){const e=document.createElement('div');e.className='burst';e.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6"/></svg>';document.body.append(e);setTimeout(()=>e.remove(),1350)}
function countUp(){const e=$('[data-n]');if(!e)return;const n=+e.dataset.n,t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/1100);e.textContent=money(Math.round(n*(1-(1-k)**4)));k<1&&requestAnimationFrame(step)};requestAnimationFrame(step)}
let navRole;
function renderNav(){const n=$('#nav');if(navRole!==role){navRole=role;n.innerHTML=role?tabs[role].map(t=>`<button data-a="tab" data-id="${t}"><svg viewBox="0 0 24 24"><path d="${icon[t]}"/></svg>${t==='home'?'Dashboard':t[0].toUpperCase()+t.slice(1)}</button>`).join(''):''}
 const cur=page==='pay'?'fees':page==='logs'?'home':page;n.querySelectorAll('button').forEach(b=>b.dataset.id===cur?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
function render(move){document.body.dataset.role=role||'';const v=$('#view');v.classList.remove('enter');v.innerHTML=views[page]();renderNav();if(page==='students')sift();
 if(move){scrollTo(0,0);[...v.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,4)));void v.offsetWidth;v.classList.add('enter');countUp()}}
$('#out').onclick=()=>{log('Logged out');sessionStorage.removeItem('hajri-role');role=null;page='login';draft=null;render(1)};
document.onchange=e=>{if(!owner())return;if(e.target.dataset.a==='teach'){db.batches.find(b=>b.id===+e.target.dataset.id).teacher=+e.target.value;log(`Assigned ${db.teachers.find(t=>t.id===+e.target.value)?.name||'no teacher'} to ${batchName(+e.target.dataset.id)}`);save();render();return toast('Teacher assigned')}if(e.target.dataset.a!=='assign')return;who(+e.target.dataset.id).batch=+e.target.value;draft=null;save();log(`Moved ${who(+e.target.dataset.id).name} to ${batchName(+e.target.value)}`);toast('Batch updated')};
let filter='';
function sift(){const q=($('.search')?.value||'').toLowerCase();document.querySelectorAll('article,.entry').forEach(a=>a.hidden=!(a.dataset.name||a.textContent.toLowerCase()).includes(q)||!!(filter&&!a.dataset[filter]))}
document.oninput=e=>{if(e.target.matches('.search'))sift()};
document.onclick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,id=+b.dataset.id,f=db.fees.find(f=>f.id===id);
 if((a==='pay'&&!(f&&can(f.sid)))||(a==='mark'&&!can(id)))return;
 if(a==='tab'){if(!owner()&&!tabs.teacher.includes(b.dataset.id))return;page=b.dataset.id;draft=null;return render(1)}
 if(a==='pay'){paying=id;page='pay';return render(1)}
 if((a==='approve'||a==='reject'||a==='phone'||a==='pin'||a==='delTeacher')&&!owner())return;
 if(a==='phone'){const p=prompt('Parent phone',who(id).phone);if(p===null)return;who(id).phone=p.trim();log(`Changed phone for ${who(id).name}`)}
 if(a==='batch'){batch=id;draft=null;return render(1)}
 if(a==='delBatch'){if(!owner()||!confirm('Delete this batch? Students will move to No batch.'))return;log(`Deleted batch ${batchName(id)}`);db.batches=db.batches.filter(b=>b.id!==id);db.students.forEach(s=>{if(s.batch===id)s.batch=0});toast('Batch deleted')}
 if(a==='pin'){const p=prompt('New PIN, 4 to 8 digits');if(p===null)return;if(!pinOk(p,id))return toast('Use 4 to 8 digits, not already taken');db.teachers.find(t=>t.id===id).pin=p;log(`Reset PIN for ${db.teachers.find(t=>t.id===id).name}`),toast('PIN changed')}
 if(a==='delTeacher'){if(!confirm('Delete this teacher? Their batches will have no teacher.'))return;log(`Deleted teacher ${db.teachers.find(t=>t.id===id)?.name}`);db.teachers=db.teachers.filter(t=>t.id!==id);db.batches.forEach(b=>{if(b.teacher===id)b.teacher=0});toast('Teacher deleted')}
 if(a==='filter'){filter=b.dataset.id;document.querySelectorAll('[data-a=filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));return sift()}
 if(a==='send')return f&&can(f.sid)&&f.status==='due'&&sendQR(f.sid,f.amt);
 if(a==='sendAll')return can(id)&&sendQR(id,db.fees.filter(x=>x.sid===id&&x.status==='due').reduce((t,x)=>t+x.amt,0));
 if(a==='csv'){if(!owner())return;const q=x=>'"'+String(x).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+[['Time','Who','Action'],...(db.log||[]).map(l=>[new Date(l.t).toISOString(),l.who,l.text])].map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));link.download='audit-log.csv';return link.click()}
 if(a==='copy')return navigator.clipboard?.writeText(db.upi).then(()=>toast('UPI ID copied'),()=>toast('Copy failed'));
 if(a==='mark'){draft[id]=draft[id]==='A'?'P':'A';const off=draft[id]==='A';b.classList.toggle('off',off);b.setAttribute('aria-pressed',off);$('.meter').style.setProperty('--p',inBatch().filter(s=>draft[s.id]!=='A').length/inBatch().length);$('#count').textContent=`${inBatch().filter(s=>draft[s.id]!=='A').length} of ${inBatch().length} present`;return navigator.vibrate?.(10)}
 if(a==='saveAtt'){db.attendance[today()]={...marks(),...Object.fromEntries(inBatch().map(s=>[s.id,draft[s.id]||'P']))};burst();log(`Saved attendance, ${batch?batchName(batch):'No batch'}: ${inBatch().filter(s=>draft[s.id]==='A').length} absent of ${inBatch().length}`),toast('Attendance saved')}
 if(a==='approve'){f.status='paid';burst();f.paidAt=today(),log(`Marked paid: ${feeName(f)}`),toast('Marked as paid')}
 if(a==='reject'){f.status='due';f.utr='';log(`Rejected payment: ${feeName(f)}`),toast('Payment rejected')}
 save();render()};
document.onsubmit=e=>{e.preventDefault();const k=e.target.dataset.f,v=Object.fromEntries(new FormData(e.target)),next=a=>Math.max(0,...a.map(x=>x.id))+1;
 if(k==='login'){const t=db.teachers.find(t=>t.pin===v.pin);if(v.role==='owner'?v.pin!==db.pins.owner:!t)return log(`Wrong PIN on ${v.role} login`,'Unknown'),toast('Wrong PIN');tid=t?.id||0;sessionStorage.setItem('hajri-tid',tid);batch=null;draft=null;role=v.role;sessionStorage.setItem('hajri-role',role);log('Logged in');page=tabs[role][0];return render(1)}
 if(k==='teacher'){const name=v.name.trim();if(!name||!pinOk(v.pin))return toast('Use a name and a PIN no one else has');db.teachers.push({id:Math.max(0,...db.teachers.map(t=>t.id),...db.batches.map(b=>b.teacher||0))+1,name,pin:v.pin});log(`Added teacher ${name}`),toast('Teacher added')}
 if(k==='pins'){db.pins={owner:v.owner};log('Changed owner PIN');toast('PIN changed')}
 if(k==='utr'&&!can(db.fees.find(f=>f.id===paying)?.sid))return;
 if((k==='teacher'||k==='pins'||k==='upi'||k==='batch'||k==='student'||k==='fee')&&!owner())return;
 if(k==='batch'){const name=v.name.trim();if(!name||db.batches.some(b=>b.name.toLowerCase()===name.toLowerCase()))return toast('Use a new batch name');db.batches.push({id:next(db.batches),name,time:v.time,teacher:+v.teacher});log(`Added batch ${name}`),toast('Batch added')}
 if(k==='student'){db.students.push({id:next(db.students),...v,batch:+v.batch});draft=null;log(`Added student ${v.name}`),toast('Student added')}
 if(k==='fee'){const add=db.students.filter(s=>(v.batch==='all'||s.batch===+v.batch)&&!db.fees.some(f=>f.sid===s.id&&f.due===v.due&&f.amt===+v.amt));add.forEach(s=>db.fees.push({id:next(db.fees),sid:s.id,amt:+v.amt,due:v.due,status:'due',utr:''}));add.length&&log(`Created ${add.length} fees of ${money(v.amt)}, due ${v.due}`),toast(add.length?`${add.length} fees created`:'No new fees to create')}
 if(k==='upi'){Object.assign(db,v);log(`Changed UPI details to ${v.upi}, ${v.payee}`),toast('Details saved')}
 if(k==='utr'){if(db.fees.some(f=>f.utr===v.utr))return toast('This UTR is already used');Object.assign(db.fees.find(f=>f.id===paying),{utr:v.utr,status:'check'});log(`Saved UTR ${v.utr}: ${feeName(db.fees.find(f=>f.id===paying))}`);page='fees';toast(owner()?'Ready to approve':'Sent to owner')}
 save();render(1)};
render();
