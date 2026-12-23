// Demo sync: each class has one Supabase account and one row holding its data.
(async()=>{
if(!SUPABASE_URL||!SUPABASE_KEY||!window.supabase)return;
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY),get=k=>localStorage.getItem(k),put=(k,v)=>localStorage.setItem(k,v);
let {data:{session}}=await sb.auth.getSession();
while(!session){
  const email=prompt('Connect this device. Class account email:');if(!email)return toast('Not connected: data stays on this device');
  const password=prompt('Class account password:');if(password===null)return;
  const r=await sb.auth.signInWithPassword({email:email.trim(),password});
  if(r.error)alert(r.error.message);else{session=r.data.session;localStorage.removeItem('hajri-at')}
}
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
      const next=JSON.stringify(row.data);put('hajri-v1',next);mark(row.updated_at,next);location.reload();return;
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
