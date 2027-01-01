import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CharacterComponent,CHARACTER_VIEWBOX} from '../src/components/Character';
import {creatures,outfits,sizes,MascotSchema,type Mascot} from '../src/components/character/Mascot';
import {motionAt} from '../src/templates/motion';
import {brandPresets} from '../src/lib/colors';

type Library={items:Mascot[];preferred:string;revision?:number};
type Client={auth:{getSession:()=>Promise<{data:{session:{access_token:string}|null}}>}};
async function api(client:Client,route:string,payload?:unknown){
 const {data}=await client.auth.getSession();
 if(!data.session)throw Error('Silakan masuk kembali.');
 const res=await fetch('/api/mascots/'+route,{
   method:payload?'POST':'GET',cache:'no-store',redirect:'error',
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},
   body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(route==='generate'?205000:18000)
 });
 const value=await res.json().catch(()=>null);
 if(!res.ok||!value)throw Error(value?.error||'Layanan maskot belum tersedia.');
 return value;
}
export async function loadLibrary(client:Client,user:any):Promise<Library>{
 const data=await api(client,'library');
 if(data.revision===0)return {...library(user),revision:0};
 if(!Number.isInteger(data.revision)||!Array.isArray(data.items))throw Error('Koleksi tidak dapat dimuat.');
 return {revision:data.revision,preferred:data.preferred,items:data.items.map((m:unknown)=>MascotSchema.parse(m))};
}
export function library(user:any):Library{
 const data=user?.user_metadata?.mascotStudio;
 const items:Mascot[]=[];
 if(Array.isArray(data?.items)){
   for(const value of data.items){
    const parsed=MascotSchema.safeParse(value);
    if(parsed.success)items.push(parsed.data);
   }
 }
 return {items,preferred:items.some(m=>m.name===data?.preferred)?data.preferred:''};
}
const detailNames:Record<string,string>={headphones:'Headphone',crown:'Mahkota',leaves:'Daun',scarf:'Syal',glasses:'Kacamata',bow:'Dasi kupu-kupu',star:'Bintang',horns:'Tanduk',wings:'Sayap',flowers:'Bunga'};
const colors:Record<string,string>={jingga:'#FF9249',toska:'#22C6AB',biru:'#53A0FF',ungu:'#AC93FF',merah:'#FC645F',kuning:'#F7CB46',hijau:'#82CE73',pink:'#FA8AB7',putih:'#F1F5F9',hitam:'#374151',cokelat:'#C7885F'};
const names=['Kiko','Piko','Mika','Lumi','Kumo','Momo','Nori','Bimo','Taro','Pipi','Nala','Yuki','Zuzu','Oli'];
const initial:Mascot={v:1,name:'Kiko',kind:'fox',gear:'scarf',shape:'round',color:colors.jingga,accent:colors.toska};
const sample=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];
function generate(input:string,items:Mascot[]):Mascot{
 const text=input.toLowerCase().replace(/oranye|oren|orange/g,'jingga').replace('berkacamata','kacamata').replace('kupu kupu','kupu-kupu');
 function pick<T extends string>(choices:Record<T,string>){
   const keys=Object.keys(choices) as T[];
   return keys.find(k=>text.includes(choices[k].toLowerCase()))??sample(keys);
 }
 const shades=Object.keys(colors).filter(k=>text.includes(k)).sort((a,b)=>text.indexOf(a)-text.indexOf(b));
 const color=colors[shades[0]]||sample(Object.values(colors));
 const accent=colors[shades[1]]||sample(Object.values(colors).filter(c=>c!==color));
 return {v:1,name:sample(names.filter(n=>!items.some(it=>it.name===n)))||'Baru',kind:pick(creatures),shape:pick(sizes),gear:pick(outfits),color,accent};
}
const poses={
 talk:['Bicara','neutral','talk'],think:['Berpikir','thinking','think'],point:['Menunjuk','pointing','point'],celebrate:['Gembira','happy','celebrate']
} as const;
const theme=Object.fromEntries(Object.entries(brandPresets.default).map(([k,v])=>['--brand-'+k,v]));
function Actor({mascot,pose='talk',live=false}:{mascot:Mascot;pose?:keyof typeof poses;live?:boolean}){
 const [frame,set]=useState(20);
 useEffect(()=>{
  if(!live||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const start=performance.now();
  let id=0;
  function tick(){set(Math.floor((performance.now()-start)*.03));id=requestAnimationFrame(tick)}
  id=requestAnimationFrame(tick);
  return ()=>cancelAnimationFrame(id);
 },[live]);
 const [,expression,action]=poses[pose];
 const t=frame/30;
 return <svg viewBox={CHARACTER_VIEWBOX} role="img" aria-label={mascot.name} style={{...theme,width:'100%',height:'100%',overflow:'visible'}}>
  <CharacterComponent mascot={mascot} character={{position:'center',expression,action,scale:1}} frame={frame} fps={30} isTalking={live&&pose!=='think'} motion={live?motionAt({pack:'Animate Skills',style:'cut-paper'},t,8,Math.floor(t)):undefined}/>
 </svg>;
}
type Props={initialLibrary:Library;client:Client;schedule:()=>void};
function Studio({initialLibrary,client,schedule}:Props){
 const [lib,setLib]=useState(initialLibrary);
 const [m,set]=useState(lib.items.find(it=>it.name===lib.preferred)??lib.items[0]??initial);
 const [editing,edit]=useState(lib.items.length?m.name:'');
 const [prompt,describe]=useState(m.v===2?m.idea:'');
 const [generating,working]=useState(false);
 const [pose,act]=useState<keyof typeof poses>('talk');
 const [busy,wait]=useState(false);
 const [status,notify]=useState('');
 const [preferred,prefer]=useState(!lib.preferred||lib.preferred===m.name);
 const change=(diff:Partial<Mascot>)=>{set({...m,...diff} as Mascot);notify('')};
 async function design(){
  if(!prompt.trim()||busy)return;
  wait(true);working(true);notify('AI sedang menggambar maskot. Biarkan halaman ini terbuka.');
  try{
   const item=MascotSchema.parse(await api(client,'generate',{idea:prompt.trim()}));
   if(item.v!==2)throw Error('Bentuk belum terbaca.');
   const base=item.name.slice(0,24);
   let i=2;
   while(lib.items.some(x=>x.name.toLowerCase()===item.name.toLowerCase()))item.name=base+' '+i++;
   load(item,true);
   notify('Desain siap. Coba gerakannya, lalu simpan jika sudah cocok.');
  }catch(e){notify(e instanceof Error?e.message:'Desain belum tersedia. Coba lagi.')}
  finally{wait(false);working(false)}
 }
 function load(item:Mascot,isNew=false){
  if(!isNew)describe(item.v===2?item.idea:'');
  set(item);edit(isNew?'':item.name);prefer(isNew?!lib.preferred:item.name===lib.preferred);notify('');
 }
 async function save(remove=false){
  if(busy)return;
  const name=m.name.trim();
  if(!remove){
    if(!name)return notify('Beri nama maskot terlebih dahulu.');
    if(lib.items.some(x=>x.name!==editing&&x.name.toLowerCase()===name.toLowerCase()))return notify('Nama sudah digunakan. Pilih nama lain.');
    if(!editing&&lib.items.length>=10)return notify('Koleksi penuh. Edit atau hapus salah satu dari 10 maskot.');
  }
  if(remove&&!confirm('Hapus '+editing+' dari koleksi? Jadwal yang sudah dibuat tetap memakai desain sebelumnya.'))return;
  const next={...m,name};
  const items=remove?lib.items.filter(x=>x.name!==editing):editing?lib.items.map(x=>x.name===editing?next:x):[...lib.items,next];
  const updated={revision:lib.revision??0,items,preferred:!remove&&preferred?name:lib.preferred===editing?'':lib.preferred};
  wait(true);
  try{
   const saved=await api(client,'library',updated);
   setLib({...updated,revision:saved.revision});
   const active=remove?(items[0]??initial):next;
   set(active);describe(active.v===2?active.idea:'');edit(items.length?active.name:'');prefer(!items.length||updated.preferred===active.name);
   notify(remove?'Maskot dihapus.':'Maskot tersimpan. Pilih di Jadwal Video.');
  }catch(e){notify('Gagal menyimpan. '+String((e as Error).message))}
  finally{wait(false)}
 }
 const choice=(label:string,key:'kind'|'gear'|'shape',list:Record<string,string>)=>
  <label>{label}<select value={m[key]} onChange={e=>change({[key]:e.target.value})}>{Object.entries(list).map(([v,text])=><option key={v} value={v}>{text}</option>)}</select></label>;
 return <section className="ms">
  <div className="ms-layout">
   <div className="ms-card">
    <div className="ms-stage"><span>PRATINJAU</span><div className="ms-actor"><Actor mascot={m} pose={pose} live/></div></div>
    <div className="ms-poses">{(Object.keys(poses) as (keyof typeof poses)[]).map(k=><button key={k} aria-pressed={k===pose} onClick={()=>act(k)}>{poses[k][0]}</button>)}</div>
   </div>
   <fieldset className="ms-card ms-edit" disabled={busy}>
    <h2>{editing?'Edit maskot':'Buat maskot'}</h2>
    <label>Ide bebas<textarea id="ms-prompt" rows={3} value={prompt} maxLength={500} placeholder="Misalnya, nanas kuning dengan daun hijau dan headphone biru besar" onChange={e=>describe(e.target.value)}/></label>
    <p>Tulis satu kata atau ceritakan bentuk, warna, dan ciri khasnya. AI akan membuat karakter vektor yang bisa berbicara.</p>
    <div className="ms-actions">
      <button className="ms-generate" disabled={!prompt.trim()} onClick={design}>{generating?'Menggambar…':'✦ Buat dari ide dengan AI'}</button>
      <button onClick={()=>load(generate('',lib.items),true)}>Acak bawaan</button>
    </div>
    <p role="status">{status}</p>
    <div className="ms-grid">
     <label>Nama<input maxLength={32} value={m.name} onChange={e=>change({name:e.target.value})}/></label>
     {m.v===2?<label>Karakter<span className="ms-color">Kreasi AI</span></label>:choice('Karakter','kind',creatures)}
     {choice('Bentuk tubuh','shape',sizes)}
     {m.v===1&&choice('Aksesori','gear',outfits)}
     {(['color','accent'] as const).map(k=><label key={k}>{k==='color'?'Warna utama':'Warna aksen'}<span className="ms-color"><input type="color" value={m[k]} onChange={e=>change({[k]:e.target.value})}/>{m[k].toUpperCase()}</span></label>)}
    </div>
    {m.v===2&&<details><summary>Sesuaikan detail gambar</summary>
      <p>Aktifkan atau lepas aksesori, lalu pilih warnanya.</p>
      <div className="ms-grid">{Object.entries(detailNames).map(([key,label])=>{
        const k=key as keyof NonNullable<typeof m.details>;
        const value=m.details?.[k];
        return <div key={k} className="ms-detail">
          <label className="ms-check"><input type="checkbox" checked={!!value} onChange={e=>{
            const details={...m.details};
            if(e.target.checked)details[k]='accent';else delete details[k];
            change({details});
          }}/>{label}</label>
          {value&&<input aria-label={label} type="color" value={value==='accent'?m.accent:value} onChange={e=>change({details:{...m.details,[k]:e.target.value}})}/>}
        </div>;
      })}</div>
      <p>Warna lapisan gambar</p>
      <div className="ms-actions">{m.layers.map(([fill,d],i)=><label key={i}>Lapis {i+1}
        <input type="color" value={fill==='color'?m.color:fill==='accent'?m.accent:fill} onChange={e=>{const layers=[...m.layers];layers[i]=[e.target.value,d];change({layers})}}/></label>)}</div>
    </details>}
    <label className="ms-check"><input type="checkbox" checked={preferred} onChange={e=>prefer(e.target.checked)}/> Pakai secara default untuk jadwal baru</label>
    <div className="ms-actions"><button className="ms-primary" onClick={()=>save()}>{busy&&!generating?'Menyimpan…':editing?'Simpan perubahan':'Simpan maskot'}</button>
     {editing&&<><button onClick={()=>load({...m,name:''},true)}>Salin</button><button className="ms-delete" onClick={()=>save(true)}>Hapus</button></>}
    </div>
   </fieldset>
  </div>
  <div className="ms-card ms-library">
   <div className="ms-actions"><h2>Koleksi saya · {lib.items.length}/10</h2><button disabled={busy} onClick={schedule}>Jadwal Video →</button></div>
   {!lib.items.length?<p>Simpan desain pertama Anda untuk menggunakannya dalam video.</p>:
    <div className="ms-list">{lib.items.map(item=><button disabled={busy} aria-pressed={editing===item.name} key={item.name} onClick={()=>load(item)}><span><Actor mascot={item}/></span><strong>{item.name}</strong>{lib.preferred===item.name&&<small>Default</small>}</button>)}</div>}
  </div>
 </section>;
}
export function studio(el:HTMLElement,props:Props){
 const root=createRoot(el);
 root.render(<Studio {...props}/>);
 return ()=>root.unmount();
}
