import React,{useEffect,useRef,useState} from 'react'
import '../styles/reader148.css'
const tabs=['ตัวอย่าง','โค้ด','แต่งต่อ','วิธีใช้','เล่มอื่น']
const names={html:'HTML',css:'CSS',tag:'Tag',regex:'Regex',prompt:'Prompt',test:'ทดสอบ'}
type Step={kind:keyof typeof names;shortNav:string;where:string;boxes:{label:string;content:string;copyable?:boolean}[]}
type Item={slug:string;title:string;art:number}
type Props={
 item:Item;desc:string;by:React.ReactNode;category:string;others:Item[]
 saved:boolean;liked:boolean;likes:number;mark:()=>void;like:()=>void;share:()=>void
 go:(url:string)=>void;preview:React.ReactNode;steps:Step[];json:()=>string;pack:boolean
 copy:(value:string)=>Promise<boolean>;edit:()=>void;basket:()=>void;added:boolean
}
const cover=(item:Item)=>'/juju-v147/'+item.art+'.webp'
function lines(text:string){
 if(text.length>80000)return text
 const chunks=text.split('\n')
 if(chunks.length>950||chunks.some(c=>c.length>2500))return text
 return chunks.map((line,n)=><span className="line148" key={n}>{line.split(/(<\/?[\w-]+|#[0-9a-fA-F]{3,8}\b|"[^"\n]*")/g).map((s,i)=>i%2?<i key={i} style={{color:s.startsWith('<')?'#90145f':'#006963'}}>{s}</i>:s)}{'\n'}</span>)
}
export function Reader148(p:Props){
 const [tab,setTab]=useState(0),[kind,setKind]=useState<string>(''),[idx,index]=useState(0)
 const [smile,cheer]=useState(false),[closing,close]=useState(false),[small,phone]=useState(false)
 const [wide,expand]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),timer=useRef<number | undefined>(undefined),exit=useRef<number | undefined>(undefined)
 useEffect(()=>()=>{clearTimeout(timer.current);clearTimeout(exit.current)},[])
 useEffect(()=>{
  if(wide)dialog.current?.showModal()
  else dialog.current?.close()
 },[wide])
 function back(){
  if(closing)return
  const finish=()=>p.go('#/library/codes')
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('calm'))return finish()
  close(true);exit.current=window.setTimeout(finish,350)
 }
 const sections=p.steps.flatMap(s=>s.boxes.filter(b=>b.copyable!==false&&b.content?.trim()&&b.content!=='(เว้นว่าง)').map(b=>({...b,group:names[s.kind],label:s.shortNav+' · '+b.label})))
 const groups=[...new Set(sections.map(b=>b.group)),'JSON']
 const current=groups.includes(kind)?kind:groups[0]
 const parts=sections.filter(b=>b.group===current)
 const part=parts[idx]||parts[0]
 const source=tab!==1?'':current==='JSON'?p.json():part?.content||''
 async function copy(){
  if(await p.copy(source)){
   clearTimeout(timer.current);cheer(true);timer.current=window.setTimeout(()=>cheer(false),2000)
  }
 }
 function save(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([p.json()],{type:'application/json;charset=utf-8'}))
  a.download=p.item.slug+(p.pack?'.json':'-backup.json')
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 function switchTab(n:number){if(!closing)setTab(n)}
 const tools=<div className="row148">
  {tab===0&&<button aria-label="สลับขนาดพรีวิว" aria-pressed={small} onClick={()=>phone(!small)}>{small?'มือถือ':'พอดีจอ'}</button>}
  <button aria-label={wide?'ปิดหน้าขยาย':'ขยายเต็มจอ'} onClick={()=>expand(!wide)}>{wide?'×':'⤢'}</button>
 </div>
 const panel=<div className="panel148" key={tab}>
  <div className="title148">{wide&&smile&&<img width="40" src="/juju-v148/wink.webp" alt="จูจี้ยิ้ม"/>}<h2>✦ {tabs[tab]}</h2>{tab<2&&tools}</div>
  {tab===0?<><div className="frame148" data-phone={small}>{p.preview}</div>
   <div className="row148">{!wide&&<button className="mobile148" aria-pressed={p.saved} onClick={p.mark}>{p.saved?'✓ เก็บแล้ว':'♡ เก็บเข้าตู้'}</button>}
   <button className="hot148" onClick={()=>{expand(false);switchTab(1)}}>{'</> ดูโค้ด'}</button></div></>:
   tab===1?<><div className="group148">{groups.map(g=><button key={g} aria-pressed={current===g} onClick={()=>{setKind(g);index(0)}}>{g}</button>)}</div>
   {parts.length>1?<select aria-label="เลือกส่วนของโค้ด" value={parts.indexOf(part)} onChange={e=>index(+e.target.value)}>{parts.map((b,i)=><option key={i} value={i}>{b.label}</option>)}</select>:part&&['Tag','Regex'].includes(current)&&<small>{part.label}</small>}
   <pre key={current+idx} tabIndex={0} dir="ltr">{lines(source)}</pre>
   <small>{p.pack?'JSON · ชุดสไตล์สำหรับนำเข้า Rubii':'JSON · ไฟล์สำรองสำหรับเก็บโค้ด'}</small>
   <div className="row148"><button className="hot148" onClick={copy} disabled={!source}>{smile?"✓ คัดลอกแล้ว":"⧉ คัดลอกโค้ด"}</button><button onClick={save}>↓ ดาวน์โหลด JSON</button></div></>:
   tab===2?<div className="stack148"><p>ปรับสี ฟอนต์ และรูปภาพ แล้วกลับมาเปิดแท็บโค้ดเพื่อคัดลอกแบบที่แต่งไว้</p>
    <button className="hot148" onClick={p.edit}>✦ แต่งเป็นของฉัน</button>
    <button onClick={()=>document.querySelector('.ed-detail')?.scrollIntoView({block:'start'})}>เปิดห้องลองชุด</button>
    <button onClick={p.basket}>{p.added?'เอาออกจากตะกร้า':'ใส่ตะกร้ารวมโค้ด'}</button></div>:
   tab===3?<div className="stack148">{p.steps.map((s,i)=><div key={i}><b>{i+1}. {s.shortNav}</b><p>{s.where}</p>
   {sections.some(b=>b.group===names[s.kind])&&<button onClick={()=>{setKind(names[s.kind]);index(Math.max(0,sections.filter(b=>b.group===names[s.kind]).findIndex(b=>b.label.startsWith(s.shortNav+' · '))));switchTab(1)}}>เปิด {names[s.kind]}</button>}</div>)}</div>:
   <div className="stack148">{p.others.length?p.others.map(b=><button key={b.slug} onClick={()=>p.go('#/code/'+b.slug)}><img width="60" src={cover(b)} alt=""/>{b.title}</button>):<button onClick={back}>กลับชั้นหนังสือ</button>}</div>}
 </div>
 return <section className="atelier139 reader148" aria-label="หนังสือเปิดอ่าน">
 <div className="top148"><button onClick={back}>‹ กลับชั้นหนังสือ</button><button aria-label="ถูกใจ" aria-pressed={p.liked} onClick={p.like}>♥ {p.likes}</button><button onClick={p.share}>แชร์</button></div>
 <div className="book148" data-close={closing}>
 <div className="leaf148 left148">
  <img className="cover148" src={cover(p.item)} alt=""/>
  <div className="info148"><h1>{p.item.title}</h1><div className="by148">{p.by}</div></div>
  <div className="about148"><p>{p.desc}</p><span>{p.category}</span></div>
  <div className="row148 keep148"><button className="hot148" aria-pressed={p.saved} onClick={p.mark}>{p.saved?'✓ เก็บแล้ว':'♡ เก็บเข้าตู้'}</button><button onClick={p.share}>แชร์</button></div>
 </div>
 <div className="ribbons148">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>switchTab(i)}><span aria-hidden="true">{['▧','</>','✦','◫','▤'][i]}</span>{t}</button>)}</div>
 <div className="leaf148 right148">{!wide&&panel}</div>
 <img className="bow148" src="/juju-v148/bow.webp" alt=""/>
 <img className="goat148" data-smile={smile} src={'/juju-v148/'+(smile?'wink':'read')+'.webp'} alt={smile?'จูจี้ยิ้ม':'จูจี้อ่านหนังสือ'}/>
 </div>
 <dialog ref={dialog} className="large148" onCancel={()=>expand(false)} aria-label="ขยายหน้าหนังสือ">{wide&&panel}</dialog>
 </section>
}
