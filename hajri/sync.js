// Demo sync: each class has one Supabase account and one row holding its data.
(async()=>{
if(!SUPABASE_URL||!SUPABASE_KEY||!window.supabase)return;
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY),get=k=>localStorage.getItem(k),put=(k,v)=>localStorage.setItem(k,v);
// Opening page: each device signs in once with the class account created in Supabase.
const {data:{session}}=await sb.auth.getSession();
if(!session){
  const gate=document.createElement('div');gate.id='gate';
  gate.innerHTML=`<form><div class="mark">H</div><h1>Welcome to Hajri</h1><p>Sign in with your class account. You only do this once on this device.</p>
  <label>Class email<input name="email" type="email" autocomplete="username" required></label>
  <label>Password<input name="password" type="password" data-masked="1" autocomplete="current-password" required></label>
  <label class="see"><input type="checkbox"> Show password</label><small role="alert"></small><button class="go">Sign in</button><p class="help">No account or forgot the password? Contact your Hajri provider.</p></form>`;
  document.body.append(gate);document.body.style.overflow='hidden';
  const f=gate.querySelector('form'),msg=f.querySelector('small'),btn=f.querySelector('.go');
  f.querySelector('[type=checkbox]').onchange=e=>f.password.type=e.target.checked?'text':'password';
  f.onsubmit=async e=>{e.preventDefault();e.stopPropagation();btn.disabled=true;btn.textContent='Signing in...';msg.textContent='';
    const r=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value}).catch(error=>({error}));
    if(r.error){msg.textContent=/invalid/i.test(r.error.message)?'Wrong email or password':'Could not sign in. Check your internet and try again';btn.disabled=false;btn.textContent='Sign in';return}
    // Never carry one class's data into another class
    if(get('hajri-uid')&&get('hajri-uid')!==r.data.session.user.id)localStorage.removeItem('hajri-v1');
    localStorage.removeItem('hajri-at');put('hajri-uid',r.data.session.user.id);location.reload()};
  return;
}
put('hajri-uid',session.user.id);
const uid=session.user.id,table=()=>sb.from('app_state');let busy=false;
const mark=(at,local)=>{put('hajri-at',at);put('hajri-synced',local)};
async function sync(){
  if(busy||dirty()||document.activeElement?.matches('input,select'))return;busy=true;
  try{
    // Check the timestamp first and download the data only when it has changed.
    let {data:row,error}=await table().select('updated_at').eq('owner',uid).maybeSingle();
    if(error)throw error;
    if(row&&row.updated_at!==get('hajri-at')){({data:row,error}=await table().select('data,updated_at').eq('owner',uid).maybeSingle());if(error)throw error}
    const local=get('hajri-v1'),at=get('hajri-at');
    if(row&&row.updated_at!==at){
      if(at&&local!==get('hajri-synced'))alert('Another device saved first. Loading its data; please repeat your last change.');
      const next=JSON.stringify(row.data);put('hajri-v1',next);mark(row.updated_at,next);sessionStorage.setItem('hajri-keep','1');location.reload();return;
    }
    if(!row||local!==get('hajri-synced')){
      const values={data:JSON.parse(local),updated_at:new Date().toISOString()};
      const q=row?table().update(values).eq('owner',uid).eq('updated_at',at):table().insert(values);
      const r=await q.select('updated_at').maybeSingle();
      if(r.error)throw r.error;
      if(r.data)mark(r.data.updated_at,local);
    }
  }catch(e){console.error(e);toast('Sync failed. Will retry')}finally{busy=false}
}
// On a newly connected device, nothing can be typed until the class data has arrived
if(!get('hajri-at')){
  const cover=document.createElement('div');cover.id='loading';cover.setAttribute('role','status');cover.textContent='Loading your class data...';document.body.append(cover);
  document.activeElement?.blur();
  while(!get('hajri-at')){await sync();if(!get('hajri-at')){cover.textContent='Waiting for internet. Retrying...';await new Promise(r=>setTimeout(r,3000))}}
  cover.remove();
}
await sync();
// Signing the device out is allowed only when everything has been saved online.
const out=document.createElement('button');out.id='leave';out.type='button';out.textContent='Sign out of class account';document.querySelector('#view').after(out);
out.onclick=async()=>{await sync();if(get('hajri-v1')!==get('hajri-synced'))return toast('Not saved online yet. Check your internet');
  if(!confirm('Sign this device out of the class account?'))return;
  await sb.auth.signOut();['hajri-v1','hajri-at','hajri-synced','hajri-uid'].forEach(k=>localStorage.removeItem(k));location.reload()};
setInterval(()=>{if(!document.hidden)sync()},4000);
})();
