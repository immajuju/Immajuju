import React,{useState} from 'react'
import '../styles/shelf142.css'

type Item={key:string,title:string,url:string,by?:string,profile?:string,art:number,saved?:boolean}
type Tab=[string,string,boolean,()=>void]
type Props={
 garden?:boolean, search:string, change:(q:string)=>void, tabs:Tab[], heading:string,
 items:Item[], mark?:(key:string)=>void, reset:()=>void, loading:boolean,
 tools:React.ReactNode, details:React.ReactNode|(()=>React.ReactNode), error?:string,retry?:()=>void,
 login?:boolean, pages?:React.ReactNode
}
export function Shelf142(p:Props){
 const [expanded,expand]=useState(false)
 const paper=React.useRef<HTMLElement>(null)
 function toggle(){
   expand(!expanded)
   requestAnimationFrame(()=>paper.current?.scrollIntoView({block:'start'}))
 }
 const room=p.garden?'garden':'library'
 const title=p.garden?'สวนผลงาน':'คลังโค้ด'
 const search=p.garden?'ค้นหาผลงาน':'ค้นหาโค้ด'
 return <section className="s142 atelier139" aria-label={title}>
  <div className="bar142">
   <a href="#/" title="กลับหน้าบ้าน" aria-label="กลับหน้าบ้าน"><img src={'/juju-v138/01-menu/'+room+'.webp'} alt=""/><span>หน้าบ้าน</span></a>
   <h1>{title}</h1>
   <label><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>
   <input type="search" aria-label={search} placeholder={search} value={p.search} onChange={e=>p.change(e.currentTarget.value)}/></label>
   <a className="rose142" href={p.garden?'#/library/codes':'#/library/garden'}>{p.garden?'คลังโค้ด':'สวนผลงาน'}</a>
  </div>
  <img className="scene142" width="1408" height="376" src={'/juju-v142/'+room+'.webp'} alt={p.garden?'จูและน้องแพะในเรือนกระจกไฮเดรนเยีย':'จูอ่านนิทานกับน้องแพะใต้แสงจันทร์'}/>
  <div className="tabs142" role="group" aria-label="กรองผลงาน">
   {p.tabs.map(([name,icon,on,click])=><button key={name} aria-pressed={on} onClick={click}><img src={'/juju-v138/'+icon+'.webp'} alt=""/>{name}</button>)}
  </div>
  <section className="paper142" ref={paper}>
   <div className="head142"><h2>{expanded&&!p.garden?'ผลงานที่เลือกดู':p.heading}</h2>{p.tools}{expanded&&<button onClick={toggle}>ย่อกลับ</button>}</div>
   {p.loading?<p role="status">กำลังโหลดผลงาน…</p>:p.error?<div className="empty142" role="alert">{p.error}<button onClick={p.retry}>ลองอีกครั้ง</button></div>:
    p.items.length===0?<div className="empty142" role="status">
     <img src="/juju-v138/06-mascots/empty.webp" width="100" alt=""/>
     {p.login?<a className="rose142" href="#/login">เข้าสู่ระบบเพื่อเปิดเล่มที่คั่นไว้</a>:<span>{p.heading==='เล่มที่คั่นไว้'?'ไม่พบเล่มที่คั่นไว้ ลองแตะริบบิ้นบนเล่มที่ชอบ':'ยังไม่พบผลงานที่ตรงกัน'}</span>}
     <button onClick={p.reset}>ล้างตัวกรอง</button></div>:
    expanded?<div className="detail142">{typeof p.details==='function'?p.details():p.details}</div>:
    <div className="row142">{p.items.slice(0,3).map(item=>
     <div className="tile142" key={item.key}>
      <a className="open142" href={item.url}>
       <img alt="" src={'/juju-v142/'+room+item.art+'.webp'}/>
       <span>{item.title}</span>
      </a>
      {p.mark&&<button className="pin142" aria-label={'คั่นหนังสือ '+item.title} aria-pressed={item.saved} onClick={()=>p.mark?.(item.key)}><img alt="" src="/juju-v138/02-brand/bookmark.webp"/></button>}
      {item.profile&&<a className="by142" href={item.profile}>{item.by}</a>}
     </div>)}</div>}
   {expanded&&p.pages}
  </section>
  <div className="bar142 bottom142">
   <img alt="" src="/juju-v142/goat.webp"/><span>{expanded?'แตะชื่อเพื่อดูรายละเอียด':p.garden?'แตะเพื่อดูผลงาน':'แตะริบบิ้นเพื่อคั่นเล่ม'}</span>
   <button className="rose142" onClick={toggle} aria-expanded={expanded}>{expanded?'ย่อกลับ':'ดูทั้งหมด ›'}</button>
  </div>
 </section>
}
