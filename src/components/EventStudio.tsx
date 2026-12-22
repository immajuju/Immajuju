import {PaperEditor} from './Paper103';
import {eventLooks,paper103} from '../utils/paper103';
import React,{useMemo,useState} from 'react';
import type {Vault} from '../lib/vault';
import {event98,evaluate98,initial98,preset98,presets98,gates98,skins98,type Event98} from '../utils/events98';
import {downloadRubiiStylePackJson as download} from '../utils/rubiiStylePack';
import {VaultPreview} from './VaultPreview';

import '../styles/music155.css'
import '../styles/gift156.css'

const art='/juju-v156/'
const tabs=['รูปแบบ','เงื่อนไข','ของรางวัล','ทดลอง','รับโค้ด']
const prizes=['ถ้วยดาว','จดหมาย','กุญแจ','แม่กุญแจ','โทรศัพท์','หัวใจคู่','รูปถ่าย','นาฬิกาทราย','พระจันทร์','แผนที่']
const pageOf=(i:number)=>Math.min(6,Math.floor(i/4)*4)
function readDraft(key:string){
 try{
  const draft=JSON.parse(localStorage.getItem(key)||'null')
  if(Number.isInteger(draft?.i)&&presets98[draft.i]){
   event98({...draft,enabled:true})
   return draft as Event98
  }
 }catch{}
 return preset98(2)
}
function Gift156({i,tab,open,play,close}:{i:number;tab:number;open:boolean;play:()=>void;close:()=>void}){
 const stage=React.useRef<HTMLDivElement>(null)
 const [attempt,retry]=useState(0)
 const [loading,mark]=useState<'waiting'|'ready'|'failed'>('waiting')
 const [pending,wait]=useState(false)
 React.useLayoutEffect(()=>wait(false),[tab])
 const path=(name:string|number)=>art+name+'.webp'+(attempt?'?retry='+attempt:'')
 React.useEffect(()=>{
  let alive=true
  const imgs=Array.from(stage.current!.querySelectorAll('img'))
  Promise.all(imgs.map(img=>img.decode())).then(()=>{if(alive)mark('ready')},()=>{if(alive){mark('failed');wait(false)}})
  return ()=>{alive=false}
 },[attempt])
 React.useEffect(()=>{
  if(pending&&loading==='ready'){wait(false);play()}
 },[loading,pending,play])
 function request(){
  if(loading==='failed'){mark('waiting');retry(x=>x+1)}
  wait(true)
 }
 function again(){
  // Restart via CSS so closing the box always discards unfinished motion.
  const node=stage.current
  if(node){
   node.dataset.reveal='false'
   void node.offsetWidth
   node.dataset.reveal='true'
  }
  play()
 }
 return <div className="stage155 giftStage" ref={stage} data-reveal={open&&loading==='ready'}>
  <div className="scene156" aria-hidden="true">
   <svg className="tail156" viewBox="0 0 1000 150" preserveAspectRatio="none">
    <defs><linearGradient id="silk156" x2="0" y2="1"><stop stopColor="#ffa7c3"/><stop offset=".5" stopColor="#b50036"/><stop offset="1" stopColor="#ff799a"/></linearGradient></defs>
    <path d="M174 52 Q220 140 285 79 T416 89 L640 80 Q720 57 773 91 T862 33" fill="none" stroke="url(#silk156)" strokeWidth="21"/>
   </svg>
   <div className="girl156"><img alt="" src={path('ju')}/><img className="snip156" alt="" src={path('ju')}/></div>
   <img className="kid156" alt="" src={path('goat')}/>
   <div className="parcel156">
    <img className="base156" alt="" src={path('box')}/>
    <div className="cap156"><img alt="" src={path('lid')}/>
     <img className="bow156" alt="" src={path('bow')}/>
    </div>
    <img className="lock156" alt="" src={path('lock')}/>
    <div className="shine156"/>
    <img className="prize156" alt={prizes[i]} src={path(i)}/>
    {Array.from({length:16},(_,n)=><i key={n} style={{'--x':Math.cos(n*2.4)*46+'cqw','--y':-10-(n*17%58)+'cqh',animationDelay:(1.02+n*.045)+'s'} as React.CSSProperties}>{n%2?'✦':''}</i>)}
   </div>
  </div>
  <div className="play155" aria-live="polite">
   {loading==='failed'?<button onClick={request}>โหลดภาพอีกครั้ง</button>:open&&loading==='ready'?<><button onClick={again}>↻ เล่นซ้ำ</button><button onClick={close}>ปิดกล่อง</button></>:pending?<button onClick={()=>wait(false)}>กำลังโหลด · ยกเลิก</button>:<button className="ruby" onClick={request}><img alt="" width="26" src="/juju-v156/2.webp"/> ลองเปิดกล่อง</button>}
  </div>
 </div>
}

export function EventStudio({scope,vault,go}:{scope:string;vault:Vault;go:(s:string)=>void}){
 const storage='immajuju.events156.'+scope
 const [s,set]=useState(()=>readDraft(storage)),[facts,test]=useState(initial98)
 const [tab,changeTab]=useState(0),[offset,shift]=useState(()=>pageOf(s.i))
 const [msg,tell]=useState(''),[preview,show]=useState(false)
 const [history,past]=useState<Event98[]>([]),[future,next]=useState<Event98[]>([])
 const [run,count]=useState(0)
 const drawer=React.useRef<HTMLDivElement>(null)
 // Trial runs never toggle the author's export permission.
 const {pack,error}=useMemo(()=>{try{return {pack:event98({...s,enabled:true}),error:''}}catch(e){return {pack:undefined,error:(e as Error).message}}},[s])
 const hasArt=s.image||s.paper.background
 const state=evaluate98({...s,enabled:true},facts)
 const unlocked=state==='ปลดล็อก'&&!!pack
 const open=unlocked&&tab===3
 const allowed=s.enabled&&!!pack
 function reset(){test(initial98);show(false);tell('')}
 function replace(value:Event98){
  past(h=>[...h.slice(-39),s]);next([]);set(value);reset()
 }
 function change(x:Partial<Event98>){replace({...s,...x})}
 function restore(back:boolean){
  const stack=back?history:future
  if(!stack.length)return
  const value=stack[stack.length-1]
  past(back?history.slice(0,-1):[...history,s])
  next(back?[...future,s]:future.slice(0,-1))
  set(value);shift(pageOf(value.i));reset()
 }
 function select(n:number){
  tell('');changeTab(n)
  if(n===0)shift(pageOf(s.i))
 }
 function simulate(){
  select(3)
  if(!pack||facts.cancelled||(s.once&&facts.claimed)||(s.gate===3&&facts.started&&facts.value>s.limit)){
   tell(error||state+' · แตะเริ่มใหม่เพื่อซ้อมอีกครั้ง');return
  }
  test({...initial98,started:true,matched:true,value:s.limit})
  count(v=>v+1)
 }
 React.useLayoutEffect(()=>{if(drawer.current)drawer.current.scrollTop=0},[tab,run])
 function save(){
  if(!pack){tell(error);return}
  try{localStorage.setItem(storage,JSON.stringify(s));tell('บันทึกร่างล่าสุดในเครื่องแล้ว ♡')}catch{tell('บันทึกไม่ได้ กรุณาตรวจพื้นที่จัดเก็บ')}
 }
 function field(key:'name'|'reward'|'body'|'trigger'|'start'|'cancel'|'metric'|'prefix'|'image',label:string){
  return <label>{label}<input className="field" maxLength={key==='image'?500:key==='prefix'?10:180} value={s[key]} onChange={e=>{change({[key]:e.target.value});if(key==='image')show(false)}}/></label>
 }
 return <section className="music155 event156">
 <div className="cab155">
 <header><button aria-label="กลับสมุดสติ๊กเกอร์" onClick={()=>go('#/sticker-box')}>‹ <span>สมุดสติ๊กเกอร์</span></button>
 <h1>ห้องออกแบบเหตุการณ์</h1><button className="ruby" onClick={save}>บันทึก</button></header>
 <div className="name155"><input aria-label="ชื่อการ์ด" value={s.name} maxLength={180} onChange={e=>change({name:e.target.value})}/>
 <button aria-label="ย้อนกลับ" disabled={!history.length} onClick={()=>restore(true)}>↶</button>
 <button aria-label="ทำซ้ำ" disabled={!future.length} onClick={()=>restore(false)}>↷</button></div>
 <Gift156 tab={tab} key={s.i} i={s.i} open={open} play={simulate} close={reset}/>
 <nav aria-label="เครื่องมือเหตุการณ์">{tabs.map((name,j)=><button key={j} aria-pressed={tab===j} onClick={()=>select(j)}>{name}</button>)}</nav>
 <div className="drawer155" ref={drawer}>
 <div className="pane155" key={tab}>
 {tab===0&&<>
 <div className="choose155"><button aria-label="เหตุการณ์ก่อนหน้า" disabled={!offset} onClick={()=>shift(offset===6?4:0)}>‹</button>เลือกเหตุการณ์ <small>{s.i+1} / 10</small><button aria-label="เหตุการณ์ถัดไป" disabled={offset===6} onClick={()=>shift(Math.min(6,offset+4))}>›</button></div>
 <div className="cards155" key={offset}>{presets98.map(([,name],i)=>i>=offset&&i<offset+4&&
 <button aria-pressed={s.i===i} key={i} onClick={()=>{
  if(i===s.i)return
  if(JSON.stringify({...s,enabled:false})!==JSON.stringify(preset98(s.i))&&!confirm('เปลี่ยนต้นแบบและล้างค่าที่แก้ไว้?'))return
  replace(preset98(i))
 }}><img alt="" src={i===2?'/juju-v1511/events.webp':art+i+'.webp'}/><span>{name}</span></button>)}</div>
 </>}
 {tab===1&&<>
 <fieldset><legend>เงื่อนไขการปลดล็อก</legend>
 {field('start','เริ่มเมื่อ')}{field('trigger','เหตุการณ์ที่ต้องเกิดจริง')}{field('cancel','ยกเลิกเมื่อ')}
 <label>เกณฑ์เพิ่มเติม<select className="field" value={s.gate} onChange={e=>{change({gate:+e.target.value,limit:4});test(initial98)}}>{gates98.map((g,i)=><option key={i} value={i}>{g}</option>)}</select></label>
 {s.gate===1&&field('metric','ชื่อเกจที่ใช้')}
 {!!s.gate&&<label>{['','คะแนนขั้นต่ำ','รอบที่ต้องการ 1–8','จำนวนรอบนับจากเริ่ม'][s.gate]}<input className="field" type="number" min={1} max={s.gate===2?8:100} value={s.limit||''} onChange={e=>change({limit:+e.target.value})}/></label>}
 <label><input type="checkbox" checked={s.once} onChange={()=>change({once:!s.once})}/> รับครั้งเดียวตลอดเรื่อง</label></fieldset>
 </>}
 {tab===2&&<>
 <label>พรีเซต · {s.kind}<select className="field" value={s.look} onChange={e=>{const look=+e.target.value;change({look,skin:-1,paper:{...paper103(look,true),photo:s.image,position:s.paper.position,height:s.paper.height,background:s.paper.background}})}}>{eventLooks.map((t,i)=><option key={i} value={i}>{i+1} · {t}</option>)}</select></label>
 {field('reward','รางวัลหรือหัวข้อ')}{field('body','ข้อความที่เปิดเผย')}
 <label>โทนสี<select className="field" value={s.skin} onChange={e=>{const skin=+e.target.value;const [,bg,ink,accent]=skins98[skin];change({skin,paper:{...s.paper,bg,ink,accent,edge:accent}})}}><option value="-1" disabled>สีตามพรีเซตหรือกำหนดเอง</option>{skins98.map(([label],i)=><option key={i} value={i}>{label}</option>)}</select></label>
 <label><input type="checkbox" checked={s.fold} onChange={()=>change({fold:!s.fold})}/> แตะเปิดอ่าน</label>
 <PaperEditor event a={s.paper} set={paper=>{if(paper.photo!==s.image||paper.background!==s.paper.background)show(false);change({paper,image:paper.photo,skin:-1})}}/>
 <small>ผู้รับ JSON จะเห็นเนื้อหาและ URL ทั้งหมด แม้พับการ์ดไว้ ภาพอาจโหลดเมื่อการ์ดปรากฏใน Rubii</small>
 </>}
 {tab===3&&<>
 {open&&<div key={run} className="reward156">
 <img src={art+s.i+'.webp'} alt={prizes[s.i]}/>
 <div><h2>{s.reward}</h2>{s.body}</div>
 <div><span>✓ ปลดล็อกแล้ว</span><button className="ruby" onClick={()=>{tell('รับรางวัลจำลองแล้ว');test({...facts,matched:false,claimed:true})}}>รับของรางวัล</button></div>
 </div>}
 <div className="row155">{!open&&<strong>{error||state}</strong>}<button onClick={simulate}>ลองผ่าน</button><button onClick={reset}>เริ่มใหม่</button></div>
 {open&&pack&&<details><summary>ดูผลจริงในแชท</summary>
 {hasArt&&!preview?<button onClick={()=>show(true)}>โหลดภาพตัวอย่าง</button>:<VaultPreview pack={pack} expand allowEvents/>}</details>}
 <fieldset><legend>ซ้อมด้วยตัวเอง</legend>
 {(['started','matched','cancelled','claimed'] as const).map((k,i)=><label key={k}><input type="checkbox" checked={facts[k]} onChange={()=>test({...facts,[k]:!facts[k]})}/> {['เริ่มแล้ว','เกิดเหตุการณ์แล้ว','ถูกยกเลิก','ได้รับไปแล้ว'][i]}</label>)}
 {!!s.gate&&<label>{s.gate===1?'คะแนนตอนนี้':'รอบปัจจุบัน'}<input type="number" className="field" min={s.gate===1?0:1} value={facts.value} onChange={e=>test({...facts,value:+e.target.value})}/></label>}
 <small>ผลซ้อมอยู่ในหน้านี้เท่านั้น บอทใน Rubii ใช้พรอมต์และประวัติที่มองเห็นเพื่อตัดสินใจ</small></fieldset>
 </>}
 {tab===4&&<>
 <div className="row155"><label><input type="checkbox" checked={s.enabled} onChange={()=>change({enabled:!s.enabled})}/> เปิดใช้การ์ดนี้</label>
 <button onClick={()=>go('#/vault')}>ตู้ของฉัน ›</button></div>
 <small>ผลซ้อมและฉากเปิดกล่องอยู่บนเว็บเท่านั้น ส่งออกทีละเหตุการณ์</small>
 {field('prefix','Prefix')}
 {pack&&<><label>พรอมต์กำกับเหตุการณ์<textarea className="field" rows={7} readOnly value={pack.prompt}/></label>
 <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(pack.prompt);tell('คัดลอกแล้ว')}catch{tell('เลือกข้อความในช่องแล้วคัดลอก')}}}>คัดลอกพรอมต์</button></>}
 </>}
 </div></div>
 <footer><button onClick={()=>{if(!allowed||!pack){select(4);tell(error||'เปิดใช้การ์ดนี้ก่อนเก็บเข้าตู้');return}
 try{vault.save({slot:'event',pack});tell('เก็บเข้าตู้แล้ว ♡')}catch(e){tell((e as Error).message)}}}>เก็บเข้าตู้</button>
 <button className="ruby" onClick={()=>{if(!allowed||!pack){select(4);tell(error||'เปิดใช้การ์ดนี้ก่อนส่งออก');return}download(pack,pack.name)}}>ส่งออก JSON</button></footer>
 <small role="status">{error||msg||(tab===3?'ห้องซ้อม · '+state:s.kind+' · '+(s.enabled?'เปิดใช้แล้ว':'เปิดใช้การ์ดที่แท็บรับโค้ด'))}</small>
 </div></section>
}
