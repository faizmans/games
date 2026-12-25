// Demo sync: each class has one Supabase account and one row holding its data.
(async()=>{
if(!SUPABASE_URL||!SUPABASE_KEY||!window.supabase)return;
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY),get=k=>localStorage.getItem(k),put=(k,v)=>localStorage.setItem(k,v);
// The client never types the class email: a one-time setup link (#setup=...) connects the device.
let {data:{session}}=await sb.auth.getSession();
const code=location.hash.startsWith('#setup=')&&location.hash.slice(7);
if(code){
  history.replaceState(null,'',location.pathname+location.search);
  try{
    const [email,password]=JSON.parse(decodeURIComponent(atob(code)));
    const r=await sb.auth.signInWithPassword({email,password});
    if(r.error)throw r.error;
    // Never carry one class's data into another class
    if(get('hajri-uid')&&get('hajri-uid')!==r.data.session.user.id)localStorage.removeItem('hajri-v1');
    localStorage.removeItem('hajri-at');put('hajri-uid',r.data.session.user.id);location.reload();return;
  }catch(e){console.error(e);alert('This setup link did not work. Ask for a new one.')}
}
if(!session){
  const note=document.createElement('p');note.textContent='This device is not connected yet. Open your setup link once. Until then, data stays on this device only.';
  note.style.cssText='max-width:380px;margin:0 auto 12px;padding:12px 16px;border-radius:16px;background:#fff3cd;color:#5c4400;font-size:14px;text-align:center';
  document.querySelector('#view').before(note);return;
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
await sync();setInterval(()=>{if(!document.hidden)sync()},4000);
})();
