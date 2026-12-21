import {useRoomReady} from './useRoomReady'
import React,{useEffect,useState,useMemo,useRef} from 'react';
import {createPortal} from 'react-dom';
import type {Vault} from '../lib/vault';
import {combine,type Outfit} from '../utils/vaultPack';
import {clean95,fonts95,next95,palette95,snapshot95,style95,type Look95} from '../utils/workspace95';
import {settings} from '../utils/masterPrompt';
import {scene93} from '../utils/scene93';
import {downloadRubiiStylePackJson} from '../utils/rubiiStylePack';
import {VaultPreview} from './VaultPreview';
import {MasterPrompt} from './MasterPrompt';
import {Character79} from './Character79';
import {Assets80} from './Assets80';
import '../styles/vanity152.css'
import {validImage} from '../utils/assets80'
import type {Piece} from '../utils/vaultPack'

const drawers=[
 ['status','กล่องสถานะ','header'],['dialog','บทพูด','dialog'],['sound','เสียง','sound'],
 ['event','เหตุการณ์','events'],['footer','กล่องท้ายฉาก','design'],['summary','บันทึก','memory']
] as const
const artwork=(id:string)=>'/juju-v1511/'+id+'.webp'
const group=(p:Piece)=>p.slot==='dialog'&&/^Sound FX/i.test(p.pack.intro)?'sound':p.slot
const demo=[
 ['18:45','ฝนยังตกอยู่เลย','งั้นอยู่ต่ออีกนิดนะ','มีจดหมายซ่อนอยู่ในหนังสือ',76],
 ['18:50','ลองเปิดอ่านดูไหม','อ่านด้วยกันสิ','ในซองมีที่คั่นหนังสือ',81],
 ['18:55','จำดอกไม้นี้ได้ไหม','ไฮเดรนเยียของเราไง','พบกลีบดอกไม้ในหน้าสุดท้าย',88],
 ['19:00','ฝนหยุดแล้วนะ','กลับด้วยกันนะ','บันทึกคืนฝนตก',95]
] as const
function MirrorStory({round,face}:{round:number;face:string}){
 const [time,line,reply,note,level]=demo[(round-1)%demo.length]
 return <div className="story152" key={round} aria-label="ฉากตัวอย่าง ไม่รวมในไฟล์ส่งออก">
  <b>{time}　•　ห้องสมุดชั้น 3</b>
  <div><img src={face} alt=""/><span>{line}</span></div>
  <span>{reply}</span>
  <small><img src={artwork('design')} alt=""/>{note}</small>
  <strong>♥ <span><i style={{width:level+'%'}}/></span>{level}%</strong>
 </div>
}
function Mascots(){
 return <div className="friends152" aria-hidden="true">
  <div className="ju152"><i/><i/></div>
  <div className="kid152"><i/><i/><i/></div>
 </div>
}
const blank=():Outfit=>({name:'',items:[],rounds:4});
const tabs=['ชิ้นงาน','ธีม','ตัวละคร','พรอมต์','ประวัติ'];
export function Workspace95({scope,vault,go,launch=[]}:{launch?:string[];scope:string;vault:Vault;go:(s:string)=>void}){
 const ready152=useRoomReady("/juju-v152/room.webp")
 const {pieces,outfits}=vault;
 const [panel,openPanel]=useState(false)
 const [burst,celebrate]=useState(0)
 const [large,expand]=useState(false)
 const [short,setShort]=useState(()=>matchMedia('(max-height:570px)').matches)
 useEffect(()=>{
  const m=matchMedia('(max-height:570px)')
  const update=()=>setShort(m.matches)
  m.addEventListener('change',update)
  return ()=>m.removeEventListener('change',update)
 },[])

 useEffect(()=>{
  function back(e:KeyboardEvent){if(e.key==='Escape')expand(false)}
  window.addEventListener('keydown',back)
  return ()=>window.removeEventListener('keydown',back)
 },[])
 const key='immajuju.desk95.'+scope;
 const [draft,set]=useState<Outfit>(blank),[id,select]=useState(''),[base,baseline]=useState('');
 const [tab,page]=useState(0),[msg,tell]=useState(''),[search,find]=useState(''),[filter,only]=useState('');
 const [round,turn]=useState(1),[mini,fold]=useState(false),[dirty,mark]=useState(false);
 const [resume,offer]=useState(()=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}});
 const [events,enable]=useState(false);
 const [peek,view]=useState("");
 const root=useRef<HTMLDivElement>(null);
 const look=clean95(draft.look),s=settings(draft.master);
 useEffect(()=>{
  const v=window.visualViewport,old=document.body.style.overflow;
  const resize=()=>{if(root.current){root.current.dataset.keyboard=String((v?.height||innerHeight)<innerHeight*0.78);root.current.style.height=(v?.height||innerHeight)+'px';root.current.style.top=(v?.offsetTop||0)+'px'}};
  document.body.style.overflow='hidden';resize();v?.addEventListener('resize',resize);v?.addEventListener('scroll',resize);
  return ()=>{document.body.style.overflow=old;v?.removeEventListener('resize',resize);v?.removeEventListener('scroll',resize)};
 },[]);
 useEffect(()=>{
  if(!dirty)return;
  try{localStorage.setItem(key,JSON.stringify({id,base,draft:snapshot95(draft)}))}
  catch{tell('พื้นที่เต็ม · ร่างยังไม่บันทึก')}
 },[draft,id,base,dirty,key]);
 function clear(){offer(null);try{localStorage.removeItem(key)}catch{}}
 function patch(x:Partial<Outfit>){view("");set({...draft,...x});mark(true);tell('');offer(null)}
 function theme(x:Partial<Look95>){patch({look:{...look,...x}})}
 function load(k:string){
  if((dirty||resume)&&!confirm('ทิ้งการแก้ไขที่ยังไม่บันทึกแล้วเปิดชุดอื่น?'))return;
  enable(false);view("");clear();mark(false);select(k);baseline(k?JSON.stringify(outfits[k]):'');set(outfits[k]||blank());turn(1);tell('');page(0);openPanel(false);only('');find('');
 }
 // A treasure opens as an unsaved selection. Never silently overwrite a previous draft.
 const initialized=useRef(false)
 useEffect(()=>{
  if(initialized.current||!launch.length)return
  const [kind,key150,add]=launch
  const original=kind==='outfit'?outfits[key150]:undefined
  const piece=kind==='piece'?key150:add
  if(kind==='outfit'&&!original||piece&&!pieces[piece])return
  initialized.current=true
  if(kind==='draft'&&!resume?.draft){tell('ยังไม่มีร่างบนเครื่องนี้ · เริ่มจัดชุดใหม่ได้เลย');return}
  if(kind==='draft'&&resume?.draft){
   select(resume.id);baseline(resume.base);set(resume.draft);mark(true);offer(null)
   return
  }
  if(kind!=='piece'&&kind!=='outfit')return
  if(resume?.draft&&!confirm('มีงานร่างอยู่ เปิดรายการใหม่แทนร่างเดิมไหม?'))return
  const initial=original||blank()
  const items=piece&&!initial.items.includes(piece)?[...initial.items,piece]:initial.items
  select(original?key150:'');baseline(original?JSON.stringify(original):'')
  set({...initial,items});mark(items!==initial.items)
  if(items!==initial.items)offer(null)
  tell(piece?'เลือกชิ้นงานแล้ว · ตรวจพรีวิวก่อนบันทึก':'เปิดชุดแล้ว')
 },[pieces,outfits,launch,resume])
 const selected=draft.items.map(k=>pieces[k]).filter(Boolean);
 const colors=useMemo(()=>palette95(selected),[draft.items,pieces]);
 const result=useMemo(()=>{
  try{
   const list=draft.items.map(k=>{if(!pieces[k])throw Error('ไม่พบชิ้นงาน ลองซิงก์หรือถอดชิ้นที่หาย');return style95(pieces[k],k,draft.look)});
   const z=combine(draft.name.trim()||'ตัวอย่าง',list,draft.rounds,settings(draft.master));
   return {...z,preview:{...z.pack,sample:scene93(z.blocks,Math.min(round,draft.rounds),draft.rounds,events).sample}};
  }catch(e){return {error:(e as Error).message,pack:undefined,preview:undefined,report:undefined,changes:undefined}}
 },[draft,pieces,round,events]);
 function store(copy=false){
  try{
   if(!draft.name.trim())throw Error('ตั้งชื่อบอทก่อน');
   if(selected.length!==draft.items.length)throw Error('ชิ้นงานยังไม่ครบ รอซิงก์หรือนำรายการที่หายออกก่อนบันทึก');
   const conflict=id&&base!==JSON.stringify(outfits[id]);
   const fork=copy||!!conflict;
   let name=draft.name.trim(),n=1;
   while(Object.entries(outfits).some(([k,o])=>(fork||k!==id)&&o.name===name))name=draft.name.trim()+' · '+(++n);
   const data=next95({...draft,name},fork?undefined:outfits[id]);
   const k=vault.save(data,fork||!id?undefined:id,fork||!id?undefined:base);
   select(k);baseline(JSON.stringify(data));set(data);mark(false);clear();
   celebrate(v=>v+1);tell(conflict?'พบรุ่นใหม่ เก็บงานนี้แยกเป็น '+name:'บันทึก '+name+' แล้ว');
  }catch(e){tell((e as Error).message)}
 }
 function toggle(k:string){
  const items=draft.items,first=!items.some(x=>pieces[x]?.slot==='summary');
  const n=pieces[k]?.pack.intro.match(/^Memory Studio · ([1-8])$/);
  patch({items:items.includes(k)?items.filter(x=>x!==k):[...items,k],rounds:!id&&first&&n?+n[1]:draft.rounds});
 }
 const current=outfits[id];
 const single=tab===0&&peek?pieces[peek]?.pack:undefined;
 const onList=Object.entries(pieces).filter(([k,p])=>(!filter||filter===group(p))&&p.pack.name.toLowerCase().includes(search.trim().toLowerCase()));
 const chosen=drawers.find(([kind])=>kind===filter)
 const face=s.assets?.find(a=>a.on&&a.group==='ตัวละคร'&&validImage(a.url))?.url||'/juju-v152/example.webp'
 const now=Math.min(round,draft.rounds)
 const folded=mini&&!short&&!large
 const home=tab===0&&!panel
 function drawer(i:number,kind=''){
  page(i);view('');only(kind);find('');openPanel(Boolean(kind))
 }
 function fly(el:HTMLElement,icon:string){
  const target=root.current?.querySelector('.glass152')
  if(!target||!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('calm')||look.still)return
  const from=el.getBoundingClientRect(),to=target.getBoundingClientRect()
  if(!to.width)return
  const img=document.createElement('img')
  img.src=artwork(icon);img.className='flying152';img.alt=''
  const x=from.left+from.width/2,y=from.top+from.height/2
  img.style.left=x+'px';img.style.top=y+'px'
  root.current?.append(img)
  const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y
  const anim=img.animate([{transform:'scale(.72) rotate(-10deg)'},{transform:'translate('+dx*.5+'px,'+(dy*.6-20)+'px) scale(1.12) rotate(10deg)',offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(.5)',opacity:1,offset:.82},{transform:'translate('+dx+'px,'+dy+'px) scale(.25)',opacity:0}],{duration:560,easing:'ease-in-out'})
  anim.onfinish=anim.oncancel=()=>img.remove()
 }
 return createPortal(<div className="desk95 vanity152" ref={root} role="dialog" aria-modal="true" aria-label="โต๊ะประจำบอท" data-large={large} data-mini={folded} data-edit={!home} data-still={look.still}>
 <header><button onClick={()=>go('#/vault')}>‹ ตู้ของฉัน</button><h1>ห้องตัวละคร</h1>
 <button className="ruby152" onClick={()=>store()}>บันทึก</button></header>
 <div className="name152">
 <img src={face} alt="" referrerPolicy="no-referrer"/>
 <input aria-label="ชื่อบอทหรือชุด" value={draft.name} maxLength={80} placeholder="ตั้งชื่อบอทหรือชุด" onChange={e=>patch({name:e.target.value})}/>
 <label title="เลือกชุดที่บันทึกไว้">▾<select aria-label="เปิดบอท" value={id} onChange={e=>load(e.target.value)}><option value="">บอทใหม่</option>{Object.entries(outfits).map(([k,o])=><option key={k} value={k}>{o.name}</option>)}</select></label>
 <button onClick={()=>{load('');root.current?.querySelector<HTMLInputElement>('.name152 input')?.focus()}} aria-label="สร้างบอทใหม่" >＋</button></div>
 <aside className="mirror152" data-ready={ready152} data-working={Boolean(single||draft.items.length)} aria-label="กระจกพรีวิว">
 {!folded&&<>
 <div className="room152"/><div className="lights152" aria-hidden="true"/>
 <div className="glass152">
 {single?<VaultPreview pack={single} glass/>:!draft.items.length?<MirrorStory round={now} face={face}/>:result.preview?result.preview.sample.trim()?<VaultPreview glass key={now} pack={result.preview} allowEvents={events} stagger={!look.still&&!document.body.classList.contains('calm')}/>:<div className="w95empty">ยังไม่มีการ์ดในรอบนี้</div>:<div className="w95empty">{result.error}</div>}
 </div>
 {!large&&<Mascots/>}
 <button aria-label={large?'ย่อกระจก':'ขยายกระจก'} className="zoom152" onClick={()=>expand(!large)}>{large?'↙':'⤢'}</button>
 </>}
 <div className="turn152">
 {!large&&!short&&<button aria-label={folded?'เปิดกระจก':'พับกระจก'} onClick={()=>fold(!mini)}>{folded?'เปิดกระจก':'⌃'}</button>}
 {single?<button onClick={()=>view('')}>กลับไปดูทั้งชุด</button>:<>
 <button aria-label="รอบก่อนหน้า" onClick={()=>turn(now===1?draft.rounds:now-1)}>‹</button>
 <select aria-label="รอบพรีวิว" value={now} onChange={e=>turn(+e.target.value)}>{Array.from({length:draft.rounds},(_,i)=><option key={i} value={i+1}>รอบ {i+1} / {draft.rounds}</option>)}</select>
 <button aria-label="รอบถัดไป" onClick={()=>turn(now%draft.rounds+1)}>›</button></>}
 </div>
 </aside>
 <section className="drawers152" hidden={large}>
 <nav aria-label="ลิ้นชักเครื่องแป้ง">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>drawer(i)}>{t}</button>)}</nav>
 <div className={'w95edit '+(home?'home152':'edit152')} key={tab+(home?'-home':'-list')}>
 {resume?.draft&&<div className="w95row resume152"><button onClick={()=>{turn(1);select(resume.id);baseline(resume.base);set(resume.draft);mark(true);offer(null)}}>เปิดร่างล่าสุด · {resume.draft.name||'บอทใหม่'}</button><button onClick={clear}>ลบร่าง</button></div>}
 {home&&<div className="stickers152">{drawers.map(([kind,title,icon])=>{
  const count=selected.filter(p=>group(p)===kind).length
  return <button key={kind} onClick={e=>{fly(e.currentTarget,icon);fold(false);drawer(0,kind)}}>
   <img src={artwork(icon)} alt=""/><span>{title}</span>{count>0&&<b aria-label={'เลือกแล้ว '+count+' ชิ้น'}>✓{count>1?count:''}</b>}
  </button>
 })}</div>}
 {tab===0&&panel&&<>
 <div className="w95row bar152"><button onClick={()=>drawer(0)}>‹ กลับ</button><b>{chosen?.[1]||'ทั้งหมด'}</b>
 <button onClick={()=>go(chosen?'#/sticker-box/'+chosen[2]:'#/sticker-box')}>＋ สร้างใหม่</button></div>
 <div className="tray141">
 {!!Object.keys(pieces).length&&<>
 <div className="w95row"><input type="search" placeholder="ค้นในตู้" value={search} onChange={e=>find(e.target.value)}/>
 <select aria-label="กรองชิ้นงาน" value={filter} onChange={e=>only(e.target.value)}><option value="">ทุกหมวด</option>{drawers.map(([k,t])=><option key={k} value={k}>{t}</option>)}</select></div>
 {onList.map(([k,p])=><div className="w95row" key={k}><button className="w95item" aria-pressed={draft.items.includes(k)} onClick={e=>{if(!draft.items.includes(k)){fly(e.currentTarget,drawers.find(([v])=>v===group(p))![2]);fold(false)}toggle(k)}}>{draft.items.includes(k)?'✓':'＋'} {p.pack.name}<small>{drawers.find(([v])=>v===group(p))?.[1]}</small></button><button aria-pressed={peek===k} onClick={()=>{fold(false);view(peek===k?'':k)}}>ดูชิ้นนี้</button></div>)}
 {!onList.length&&<small>ไม่มีชิ้นงานที่ตรงกัน</small>}
 </>}
 {!Object.keys(pieces).length&&<div className="empty141"><img src="/juju-v138/06-mascots/empty.webp" alt=""/>ตู้ยังว่างอยู่เลย<br/>สร้างชิ้นแรกที่ตู้สติ๊กเกอร์ได้เลยนะ</div>}
 </div>
 <div className="trayTitle141"><span>ชิ้นงานในตู้ · {Object.keys(pieces).length}</span>
 <button onClick={()=>go('#/sticker-box')}>ไปตู้สติ๊กเกอร์ ›</button></div>
 {selected.some(x=>x.slot==='event')&&<label><input type="checkbox" checked={events} onChange={()=>{view('');enable(!events)}}/> จำลองเหตุการณ์ที่ผ่าน · อาจโหลดภาพ</label>}
 <div className="file141">
 <div className="card141">
 
 <div className="w95row"><b>บนโต๊ะ {draft.items.length} ชิ้น</b>
 <label>รอบสรุป <select value={draft.rounds} onChange={e=>{turn(1);patch({rounds:+e.target.value})}}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label></div>
 <small>{draft.items.length?'พรีวิวเรียงตามหมวด · จัดลำดับได้ภายในหมวดเดียวกัน':'เลือกชิ้นงานจากตู้เพื่อดูชุดจริงในกระจก'}</small>
 </div>
 <div className="tray141">
 {draft.items.map((k,i)=><div key={k} className="w95row"><span>{pieces[k]?.pack.name||'ไม่พบชิ้นงาน'}</span>
 <button aria-label="เลื่อนขึ้น" disabled={!i} onClick={()=>{const items=draft.items.slice();items.splice(i,1);items.splice(i-1,0,k);patch({items})}}>↑</button>
 <button aria-label="ถอดชิ้นงาน" onClick={()=>toggle(k)}>×</button></div>)}
 </div></div>
 </>}
 {tab===1&&<>
 <label>ฟอนต์ร่วม<select value={look.font} onChange={e=>theme({font:e.target.value})}><option value="">ตามต้นฉบับ</option>{fonts95.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
 <label><input type="checkbox" checked={look.still} onChange={()=>theme({still:!look.still})}/> หยุดแอนิเมชัน CSS ทั้งชุด</label>
 <b>คงธีมเดิมให้ชิ้นที่ติ๊กไว้</b>
 {draft.items.map(k=><label key={k}><input type="checkbox" checked={look.locks.includes(k)} onChange={()=>theme({locks:look.locks.includes(k)?look.locks.filter(x=>x!==k):[...look.locks,k]})}/> {pieces[k]?.pack.name}</label>)}
 <div className="w95row"><b>เปลี่ยนสีร่วม</b><button onClick={()=>theme({colors:{}})}>คืนสีเดิม</button></div>
 <small>แทนสี HEX ใน CSS ทุกจุดที่ใช้สีเดียวกัน คงความโปร่งใสเดิม</small>
 {colors.map(([k,n])=><div className="w95row" key={k}><span>{k} · {n} จุด</span><input aria-label={k} type="color" value={look.colors[k]||k} onChange={e=>theme({colors:{...look.colors,[k]:e.target.value}})}/><button onClick={()=>{const colors={...look.colors};delete colors[k];theme({colors})}}>คืน</button></div>)}
 </>}
 {tab===2&&<><Character79 s={s} patch={x=>patch({master:{...s,...x}})}/><Assets80 s={s} outfits={outfits} patch={x=>patch({master:{...s,...x}})}/></>}
 {tab===3&&<><MasterPrompt value={s} change={master=>patch({master})} report={result.report} outfits={outfits}/>{result.changes?.map((v,i)=><small key={i}>{v}</small>)}</>}
 {tab===4&&<>
 <button onClick={()=>store(true)}>บันทึกเป็นสำเนา</button>
 <small>เก็บ 5 รุ่นก่อนหน้า พร้อมสูตรและรายการอ้างอิงชิ้นงาน กู้แล้วกดบันทึกเพื่อยืนยัน</small>
 {current?.history?.map((h,i)=><button key={i} onClick={()=>{set(h.recipe);mark(true);turn(1);tell('เปิดรุ่นเดิมแล้ว กดบันทึกเพื่อใช้')}}>{h.recipe.name} · {h.recipe.items.length} ชิ้น · {new Date(h.at).toLocaleString('th-TH')}</button>)}
 {!!current?.history?.length&&<button onClick={()=>{if(confirm('ล้างประวัติชุดที่บันทึกไว้?'))try{const v={...current,history:[]};vault.save(v,id,base);baseline(JSON.stringify(v));tell('ล้างประวัติแล้ว')}catch(e){tell((e as Error).message)}}}>ล้างประวัติ</button>}
 </>}
 </div></section>
 <footer>
 <button onClick={()=>{view('');fold(false);expand(!large)}}>{large?'กลับไปแต่ง':'ดูทั้งชุด'}</button>
 <small role="status">{msg||(draft.items.length?result.error:'')||(dirty?'ร่างในเครื่อง · ':'')+(draft.items.length?draft.items.length+' ชิ้น · '+vault.status:'ฉากตัวอย่าง · เลือกชิ้นงานเพื่อเริ่มแต่ง')}</small>
 <button className="ruby152" disabled={!result.pack||!draft.name.trim()} onClick={()=>{if(result.pack)downloadRubiiStylePackJson(result.pack,draft.name)}}>ส่งออก JSON</button></footer>
 {burst>0&&<div key={burst} aria-hidden="true" className="hearts152">{Array.from({length:14},(_,i)=><i key={i} style={{'--a':(i*360/14)+'deg','--r':(i%2?100:155)+'px'} as React.CSSProperties}>♥</i>)}</div>}
 </div>,document.body)
}
