import {Garden149,Burst149} from './Garden149'
import {GardenIcon,GardenPreview} from './Garden121';
import {review120} from '../utils/release120'
import React,{useEffect,useState,useMemo} from 'react';
import {supabaseBrowser} from '../lib/supabase-browser';
import type {Vault} from '../lib/vault';
import type {CreatorUser} from '../data/seedData';
import {slots,order,type Piece,readPack,checkRubii} from '../utils/vaultPack';
import {blank95,fonts95,palette95,style95} from '../utils/workspace95';
import {tests100,origin100,public100,columns100,type Release} from '../utils/community100';
import {downloadRubiiStylePackJson as download} from '../utils/rubiiStylePack';
import {VaultPreview} from './VaultPreview';
import '../styles/community100.css';

type Props={garden142?:boolean;uid:string|null;vault:Vault;users:Record<string,CreatorUser>;go:(s:string)=>void;path:string[]};
const link=(id:string)=>'#/community/post/'+id;
const profile=(id:string)=>'#/community/creator/'+id;
function message(e:unknown){
 const m=(e as Error)?.message||'';
 if(/remix closed/.test(m))return 'ต้นทางปิดสิทธิ์หรือสายเครดิตครบ 10 รุ่นแล้ว';
 if(/23505|duplicate key/.test(m))return 'ส่งรายการนี้แล้ว';
 if(/profile required/.test(m))return 'ตั้งชื่อในโปรไฟล์ก่อนเผยแพร่';
 if(/juju_|schema cache/.test(m))return 'ยังเชื่อมคลังชุมชนไม่ได้ ตรวจการติดตั้ง creator-v100.sql';
 return m||'ยังเชื่อมต่อไม่ได้ ลองอีกครั้ง';
}
export function Community100({garden142,uid,vault,users,go,path}:Props){
 const db=supabaseBrowser(),mode=path[1],id=path[2];
 const [list,rows]=useState<Release[]>([]),[post,open]=useState<Release>(),[item,piece]=useState<Piece>();
 const [q,search]=useState(''),[cat,filter]=useState(''),[only,license]=useState(false),[page,turn]=useState(0);
 const [small,resize]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:700px)').matches)
 const size=garden142?(small?4:3):12
 const [total,count]=useState(0)
 const [burst,effect]=useState<{kind:'save'|'bloom',key:number}>()
 useEffect(()=>{
  if(!garden142)return
  const mq=window.matchMedia('(max-width:700px)')
  function update(){resize(mq.matches);turn(0)}
  mq.addEventListener('change',update)
  return ()=>mq.removeEventListener('change',update)
 },[garden142])
 function saveWithPetals(value:Piece){
  vault.save(value)
  effect({kind:'save',key:Date.now()})
 }
 const [failure142,fail142]=useState(false);
 const [msg,tell]=useState(''),[busy,wait]=useState(false),[loading,load]=useState(true),[seq,reload]=useState(0);
 const [chainOpen,available]=useState(false);
 const [edit,form]=useState<'remix'|'version'|''>('');
 const user=mode==='creator'?users[id]:undefined;
 useEffect(()=>{
  let stop=false;
  async function run(){
   fail142(false);tell('');
   tell('');if(!db)throw Error('ยังไม่เชื่อมต่อ Supabase');
   load(true);
   let query=db.from('juju_releases').select(columns100,garden142?{count:'exact'}:{});
   if(mode==='post'){
    const r=await db.from('juju_releases').select(columns100+',pack').eq('id',id).maybeSingle();
    if(r.error)throw r.error;
    if(!r.data)throw Error('ไม่พบงานนี้ หรือเจ้าของซ่อนไว้');
    const data=r.data as unknown as Release&Piece;
    const pack=readPack(data.pack);checkRubii(pack);
    if(stop)return;
    let rights=data.visible&&data.remix&&data.credits.length<10;
    if(rights&&data.credits.length){
     const parents=await db.from('juju_releases').select('id').in('id',data.credits.map(c=>c.id)).eq('visible',true).eq('remix',true);
     rights=!parents.error&&parents.data?.length===data.credits.length;
    }
    if(stop)return;
    available(rights);open(data);piece({slot:data.slot,pack});
    query=query.eq('work_id',data.work_id).order('rev',{ascending:false});
   }else{
    if(mode==='creator')query=query.eq('author_id',id);
    else query=query.eq('visible',true);
    if(q.trim())query=query.ilike('title','%'+q.trim().replace(/[%_]/g,'')+'%');
    if(cat)query=query.eq('slot',cat);
    if(only)query=query.eq('remix',true);
    query=query.order('created_at',{ascending:false}).order('id');
   }
   const r=await query.range(page*size,page*size+size);
   if(r.error)throw r.error;
   if(stop)return
   const data=r.data as unknown as Release[]
   if(garden142){
    const n=r.count??page*size+data.length
    if(page&&page*size>=n){turn(Math.max(0,Math.ceil(n/size)-1));return}
    count(n)
    const ids=Array.from(new Set(data.flatMap(row=>row.credits.map(c=>c.id))))
    const allowed=new Set<string>()
    if(ids.length){
     const result=await db.from('juju_releases').select('id').in('id',ids).eq('visible',true).eq('remix',true)
     result.data?.forEach(row=>allowed.add(row.id))
    }
    if(stop)return
    for(const row of data)row.remix=row.remix&&row.credits.length<10&&row.credits.every(c=>allowed.has(c.id))
   }
   rows(data);
  }
  const timer=setTimeout(()=>{if(mode==='publish'){load(false);return}
    run().catch(e=>{if(!stop){fail142(true);tell(message(e));rows([]);open(undefined);piece(undefined)}}).finally(()=>{if(!stop)load(false)})
  },q?280:0);
  return ()=>{stop=true;clearTimeout(timer)};
 },[seq,q,cat,only,page,mode,id,uid,size,garden142]);
 async function act(fn:()=>Promise<void>){wait(true);tell('');try{await fn()}catch(e){tell(message(e))}finally{wait(false)}}
 function manage(patch:Partial<Release>){
  if(!db||!post)return;
  act(async()=>{
   const r=await db.from('juju_releases').update(patch).eq('id',post.id).eq('author_id',uid).select('id').single();
   if(r.error)throw r.error;
   tell('อัปเดตสิทธิ์รุ่นนี้แล้ว');reload(seq+1);
  })
 }
 function report(){
  if(!uid)return go('#/login');
  const reason=window.prompt('อธิบายปัญหาให้ผู้ดูแล ไม่เกิน 500 ตัวอักษร')?.trim();
  if(!reason||!post||!db)return;
  if(reason.length>500)return tell('ข้อความเกิน 500 ตัวอักษร');
  act(async()=>{const r=await db.from('juju_reports100').insert({release_id:post.id,reporter:uid,reason});if(r.error)throw r.error;tell('ส่งรายงานให้ผู้ดูแลแล้ว')})
 }
 const local=vault.pieces[id];
 const saved=vault.pieces[path[3]];
 const draft=saved&&origin100(saved)===id&&saved.slot===post?.slot?saved:undefined;
 const cards=loading?<p>กำลังเปิดสวนผลงาน…</p>:<section className="shelf100">{list.slice(0,12).map(r=><article key={r.id} className="glass ccard">
 <GardenPreview entry={r} category={slots[r.slot]}/>
 <section className="cbody">
 <a className="ctitle" href={link(r.id)}>✦ {r.title}</a>
 {r.guide&&<p className="cdesc">{r.guide.slice(0,150)}</p>}
 <div className="code-spec-row"><span className="code-spec-pill">🗓 {new Date(r.created_at).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'})}</span></div>
 <div className="helps"><span className="help">🌱 {r.visible?r.remix?'Remix ได้':'ใช้ส่วนตัว':'ซ่อนอยู่'}</span><span className="help">v{r.rev} · {r.credits.length?'ต่อยอดจาก '+r.credits[0].name:'ต้นฉบับ'}</span>
 {r.testing!=='draft'&&<span className="help">📱 ทดสอบบน{tests100[r.testing]}</span>}</div>
 <a className="card-open-btn tap" href={link(r.id)}>📖 ดูโค้ด &amp; ดาวน์โหลด →</a>
 <div className="cfoot">
 <a className="author" href={profile(r.author_id)}>{users[r.author_id]?.avatar?<img src={users[r.author_id].avatar} loading="lazy" alt="" width="28" height="28"/>:'🌷'}<span>{r.author_name}</span></a>
 <button className="icon-btn sm" type="button" disabled={busy} aria-label="เก็บเข้าตู้" onClick={()=>act(async()=>{
 const db=supabaseBrowser();if(!db)throw Error('กรุณาลองอีกครั้ง');
 const {data,error}=await db.from('juju_releases').select('pack').eq('id',r.id).maybeSingle();
 if(error||!data)throw Error('เปิดผลงานไม่ได้');
 const pack=readPack(data.pack);checkRubii(pack);saveWithPetals({slot:r.slot,pack});tell('เก็บในตู้แล้ว')
 })}>🧺</button>
 <button className="icon-btn sm" type="button" aria-label="คัดลอกลิงก์" onClick={async e=>{const btn=e.currentTarget;const url=new URL(link(r.id),location.href).href;try{await navigator.clipboard.writeText(url);btn.textContent='✓';setTimeout(()=>btn.textContent='🔗',1700)}catch{window.prompt('คัดลอกลิงก์ผลงาน',url)}}}>🔗</button>
 </div></section>
 </article>)}</section>;
 if(garden142){
  const choose=(v:string)=>{filter(v);turn(0)}
  const clear=()=>{choose('');license(false);search('')}
  return <Garden149 users={users} uid={uid} items={list.slice(0,size)} pages={Math.ceil(total/size)} page={page} turn={turn}
    cat={cat} choose={choose} loading={loading} reset={clear} search={q} change={v=>{search(v);turn(0)}}
    error={failure142} retry={()=>reload(seq+1)}
    detail={entry=><Community100 key={entry.id} uid={uid} vault={vault} users={users} go={go} path={['community','post',entry.id]}/>}
    tabs={[
      ['ทั้งหมด','01-menu/garden',!cat&&!only,clear],
      ['สถานะ','03-studio/status',cat==='status',()=>choose('status')],
      ['บทพูด','03-studio/dialogue',cat==='dialog',()=>choose('dialog')],
      ['ท้ายฉาก','03-studio/footer',cat==='footer',()=>choose('footer')],
      ['Remix','04-actions/redo',only,()=>{license(!only);turn(0)}]
    ]}
    />
 }
 return <section className="hub100">
 {burst&&<Burst149 key={burst.key} kind={burst.kind}/>}
 {mode==='post'&&loading&&<p role="status">กำลังเปิดผลงาน…</p>}
 <header className="glass"><small>IMMAJUJU　✧　CREATOR HUB</small>
 <h1 className="cute"><GardenIcon/>{mode==='creator'?(user?.name||list[0]?.author_name||'พื้นที่ครีเอเตอร์'):mode==='publish'?'เตรียมเผยแพร่':'สวนผลงาน'}</h1>
 {user&&<p>{user.bio}</p>}
 <div><a href="#/community">สำรวจผลงาน</a>{uid?<a href={profile(uid)}>พื้นที่ของฉัน</a>:<a href="#/login">เข้าสู่ระบบ</a>}
 <a href="#/vault">เลือกงานจากตู้</a>{user&&<a href={'#/u/'+id}>โปรไฟล์และช่องทางติดต่อ</a>}</div></header>
 {msg&&<p role="status">{msg}</p>}
 {mode==='publish'?local&&!origin100(local)?<Publish100 base={local} uid={uid} go={go} saveWithPetals={saveWithPetals}/>:<p>เลือกต้นฉบับจากตู้ หรือเปิดผลงานต้นทางเพื่อ Remix</p>:
 mode==='post'?post&&item&&<>
 <article className="glass">
 <small>{slots[item.slot]} · v{post.rev} · {post.visible?'สาธารณะ':'ซ่อนอยู่'} · {chainOpen?'อนุญาต Remix':'ใช้ส่วนตัวเท่านั้น'}</small>
 <h2>{post.title}</h2><a href={profile(post.author_id)}>โดย {post.author_name}</a>
 <VaultPreview pack={item.pack}/><GardenPreview entry={post} pack={item.pack}/>
 <p>{post.guide||'นำเข้า JSON แล้วตรวจพรอมต์ใน Rubii'}</p>
 <small>ผู้สร้างระบุผลทดสอบ · {tests100[post.testing]}</small>
 {!!post.credits.length&&<section><h3>สายเครดิตจากต้นฉบับ</h3>{post.credits.map((c,i)=><div key={c.id}><a href={profile(c.author)}>{i+1}. {c.name}</a><a href={link(c.id)}>ดูรุ่น v{c.rev} ↗</a></div>)}</section>}
 <details><summary>ตรวจพรอมต์และตัวอย่าง</summary><pre>{item.pack.prompt+'\n'+item.pack.sample}</pre></details>
 <div><button onClick={()=>download(item.pack,post.title)}>ดาวน์โหลด JSON</button>
 <button onClick={()=>act(async()=>{saveWithPetals(item);tell('เก็บในตู้พร้อมเครดิตแล้ว')})}>เก็บเข้าตู้</button>
 {chainOpen&&<button className="jelly" onClick={()=>{form('remix');effect({kind:'bloom',key:Date.now()})}}>{draft?'🎨 แต่งสำเนาในตู้ต่อ':'🎨 Remix'}</button>}
 <button onClick={()=>act(async()=>{await navigator.clipboard.writeText(new URL(link(post.id),location.href).href);tell('คัดลอกลิงก์แล้ว')})}>คัดลอกลิงก์</button>
 {uid!==post.author_id&&<button disabled={busy} onClick={report}>รายงานปัญหา</button>}</div>
 {uid===post.author_id&&<fieldset disabled={busy}><legend>จัดการรุ่นนี้</legend>
 <button onClick={()=>manage({remix:!post.remix})}>{post.remix?'ปิด Remix':'เปิด Remix'}</button>
 <button onClick={()=>manage({visible:!post.visible})}>{post.visible?'ซ่อนรุ่นนี้':'แสดงสาธารณะ'}</button>
 <button onClick={()=>form('version')}>ใช้รุ่นนี้สร้างรุ่นใหม่</button>
 <small>รุ่นเก่ายังอยู่ การซ่อนหรือปิด Remix มีผลกับการเผยแพร่ต่อจากรุ่นนี้ในอนาคต</small></fieldset>}
 </article>
 {edit&&(edit==='version'||chainOpen)&&<Publish100 key={edit} uid={uid} base={edit==='remix'&&draft?draft:item} from={post} revision={edit==='version'} go={go} saveWithPetals={saveWithPetals}/>}
 <h3>ประวัติการเผยแพร่</h3></>:
 <div className="filters100">
 <input type="search" aria-label="ค้นหาชื่อผลงาน" placeholder="ค้นหาชื่อผลงาน" value={q} onChange={e=>{search(e.target.value);turn(0)}}/>
 <select aria-label="ประเภท" value={cat} onChange={e=>{filter(e.target.value);turn(0)}}><option value="">ทุกหมวด</option>{order.map(k=><option key={k} value={k}>{slots[k]}</option>)}</select>
 <label><input type="checkbox" checked={only} onChange={()=>{license(!only);turn(0)}}/> เปิดให้ Remix</label></div>}
 {cards}
 {!loading&&!msg&&!list.length&&!['post','publish'].includes(mode)&&<p>ยังไม่มีผลงานที่ตรงกัน ลองเลือกจากตู้เพื่อเริ่มเผยแพร่</p>}
 <div>{page>0&&<button onClick={()=>turn(page-1)}>ก่อนหน้า</button>}{list.length>12&&<button onClick={()=>turn(page+1)}>ถัดไป</button>}</div>
 </section>
}

function Publish100({uid,base,from,revision,go,saveWithPetals}:{uid:string|null;base:Piece;from?:Release;revision?:boolean;go:Props['go'];saveWithPetals:(value:Piece)=>void}){
 const [name,title]=useState(((from&&!revision&&!base.pack.name.startsWith('Remix · ')?'Remix · ':'')+base.pack.name).slice(0,90));
 const [guide,note]=useState(revision?from?.guide||'':'');
 const [testing,test]=useState('draft'),[remix,allow]=useState(false),[ok,confirm]=useState(false);
 const [look,style]=useState(blank95),[prompt,write]=useState(base.pack.prompt),[sample,demo]=useState(base.pack.sample);
 const [msg,tell]=useState(''),[busy,wait]=useState(false);
 const colors=useMemo(()=>palette95([base]),[base]);
 const result=useMemo(()=>{try{
  const piece=style95(base,'current',look);
  return {pack:public100({...piece,pack:{...piece.pack,name:name.trim(),prompt,sample}}),error:''};
 }catch(e){return {pack:undefined,error:message(e)}}},[base,look,name,prompt,sample]);
 const {pack,error}=result;
 const review=pack?review120({...base,pack}):null;
 const ref=React.useRef<HTMLElement>(null);
 useEffect(()=>{if(from)ref.current?.scrollIntoView({block:'start'})},[]);
 useEffect(()=>{confirm(false);tell('')},[pack,guide,testing,remix]);
 async function publish(){
  const db=supabaseBrowser();
  if(!db||!uid||!pack||!ok||busy||review?.errors.length)return;
  wait(true);tell('');
  try{
   const r=await db.rpc('juju_publish100',{p_pack:pack,p_title:name.trim(),p_guide:guide.trim(),p_testing:testing,p_slot:base.slot,p_remix:remix,p_source:revision?from?.source_id:from?.id||null,p_previous:revision?from?.id:null});
   if(r.error)throw r.error;
   go(link(r.data));
  }catch(e){tell(message(e))}finally{wait(false)}
 }
 return <article ref={ref} className="glass compose100">
 <h2>{revision?'เผยแพร่เป็นรุ่นใหม่':from?'แต่งสำเนา · เครดิต '+from.author_name:'เผยแพร่ต้นฉบับ'}</h2>
 <section>{pack?<VaultPreview pack={pack}/>:<p role="alert">{error}</p>}</section>
 {review&&<div className="stats118">ตรวจไฟล์ · {Math.ceil(review.bytes/1000)} KB / 600 KB{[...review.errors,...review.notes].map(x=><p key={x}>{x}</p>)}</div>}
 <fieldset disabled={busy}>
 <label>ชื่อผลงาน<input maxLength={90} value={name} onChange={e=>title(e.target.value)}/></label>
 <details><summary>ปรับสี ฟอนต์ และการเคลื่อนไหว</summary>
 <select aria-label="ฟอนต์" value={look.font} onChange={e=>style({...look,font:e.target.value})}><option value="">ฟอนต์ต้นฉบับ</option>{fonts95.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select>
 <label><input type="checkbox" checked={look.still} onChange={()=>style({...look,still:!look.still})}/> หยุดแอนิเมชัน CSS</label>
 {colors.map(([k,n])=><label key={k}><input type="color" value={look.colors[k]||k} onChange={e=>style({...look,colors:{...look.colors,[k]:e.target.value}})}/> {k} · {n} จุด</label>)}
 <button onClick={()=>style(blank95())}>คืนธีมต้นฉบับ</button></details>
 <label>คู่มือและสิ่งที่เปลี่ยน<textarea rows={3} maxLength={1200} value={guide} onChange={e=>note(e.target.value)}/></label>
 <label>ผลทดสอบที่คุณยืนยันเอง<select value={testing} onChange={e=>test(e.target.value)}>{Object.entries(tests100).map(([k,t])=><option key={k} value={k}>{t}</option>)}</select></label>
 <label>พรอมต์สาธารณะ<textarea rows={4} value={prompt} onChange={e=>write(e.target.value)}/></label>
 <label>ตัวอย่างสาธารณะ<textarea rows={3} value={sample} onChange={e=>demo(e.target.value)}/></label>
 <button onClick={()=>{write('');demo('')}}>ล้างพรอมต์และตัวอย่างจากสำเนา</button>
 <details><summary>ตรวจ CSS แท็ก Regex และลิงก์ที่จะเผยแพร่</summary><pre>{JSON.stringify({css:pack?.css,tags:pack?.tags,regex:pack?.regex_rules},null,2)}</pre></details>
 <small>ทุกคนดาวน์โหลดไฟล์ได้ ตรวจชื่อจริง ข้อมูลในบทพูด และ URL ทั้งหมดก่อนโพสต์ การปิด Remix จำกัดการเผยแพร่ต่อผ่าน Creator Hub</small>
 <label><input type="checkbox" checked={remix} onChange={()=>allow(!remix)}/> อนุญาต Remix พร้อมสายเครดิต</label>
 <label><input type="checkbox" checked={ok} onChange={()=>confirm(!ok)}/> ตรวจข้อมูลแล้วและมีสิทธิ์เผยแพร่เนื้อหานี้</label>
 <div>{from&&pack&&<button onClick={()=>{try{saveWithPetals({slot:base.slot,pack});tell('เก็บสำเนาในตู้แล้ว')}catch(e){tell(message(e))}}}>เก็บสำเนาส่วนตัว</button>}
 {uid?<button className="jelly" disabled={!ok||!pack||busy||name.length>90||!!review?.errors.length} onClick={publish}>{busy?'กำลังเผยแพร่…':'ยืนยันเผยแพร่สาธารณะ'}</button>:<a href="#/login">เข้าสู่ระบบเพื่อเผยแพร่</a>}</div>
 <small role="status">{msg}</small>
 </fieldset></article>
}
