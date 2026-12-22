import React,{useRef,useState} from 'react'
import '../styles/drawer159.css'

const tools=[
 ['aurora','Aurora','แต่งโทนแสง สี และจิบิของ Aurora Glass'],
 ['footer','ห้องลับในใจ','เลือกความคิด ความรู้สึก และท่าทีท้ายฉาก'],
 ['phone','โทรศัพท์','เลือกแอปและจัดหน้าจอโทรศัพท์ของตัวละคร'],
 ['social','โซเชียล','แต่งโปรไฟล์ โพสต์ และฟีดของตัวละคร'],
 ['money','การเงิน','จัดกระเป๋าเงินและรายการรับจ่าย'],
 ['secret','ความลับ','ตั้งค่าแชทลับของตัวละคร'],
 ['life','ชีวิตประจำวัน','เลือกเรื่องราวและกิจกรรมในแต่ละวัน']
]
const image=(n:string|number)=>'/juju-v159/'+n+'.webp'

export default function Drawer159({go}:{go:(path:string)=>void}){
 const [open,setOpen]=useState(false)
 const [chosen,pick]=useState(2)
 const trigger=useRef<HTMLButtonElement>(null)
 const slots=useRef<HTMLDivElement>(null)
 const [id,title,hint]=tools[chosen]
 function toggle(next:boolean){
  setOpen(next)
  requestAnimationFrame(()=>{
   const target=next?slots.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]'):trigger.current
   target?.focus({preventScroll:true})
   target?.scrollIntoView({block:'nearest'})
  })
 }
 return <section className="tools159" aria-label="เครื่องมือท้ายฉากเพิ่มเติม" onKeyDown={e=>{if(e.key==='Escape'&&open)toggle(false)}}>
 <div className="room159" data-open={open}>
 <header><button onClick={()=>go('#/sticker-box')}>‹ กลับ</button><h1>เครื่องมือท้ายฉากเพิ่มเติม</h1>
 <button className="red159" onClick={()=>go('#/vault')}>ตู้ของฉัน</button></header>
 <div className="desk159">
 <div className="ju159"><img alt="" src={image('ju')}/><img className="key159" alt="" src={image(7)}/></div>
 <div className="kid159"><img alt="" src={image('goat')}/><img className="bow159" alt="" src={image('ribbon')}/></div>
 <img className="cab159" alt="" src={image('cab')}/>
 <div className="pull159">
 <div className="tray159" ref={slots} id="tray159" aria-hidden={!open}>
 {tools.map(([path,label],i)=><button key={path} tabIndex={open?0:-1} aria-label={label} aria-pressed={chosen===i} style={{'--i':i} as React.CSSProperties} onClick={()=>pick(i)}><img alt="" src={image(i)}/></button>)}
 </div>
 <button className="front159" aria-label={open?'เลื่อนลิ้นชักกลับ':'ปลดล็อกด้วยกุญแจ'} aria-expanded={open} aria-controls="tray159" onClick={()=>toggle(!open)}>
 <img alt="" src={image('front')}/><img className="lock159" src={image('lock')} alt=""/></button>
 </div>
 {!open&&<button className="red159 open159" ref={trigger} aria-expanded={open} aria-controls="tray159" onClick={()=>toggle(true)}>เปิดลิ้นชัก</button>}
 </div>
 {open?<div className="info159"><img key={id} src={image(chosen)} alt=""/>
 <div><div aria-live="polite"><h2>{title}</h2><p>{hint}</p></div>
 <button className="red159" onClick={()=>go('#/sticker-box/'+id)}>เข้าแต่ง{title==='Aurora'?' ':''}{title}</button>
 <button onClick={()=>toggle(false)}>ปิดลิ้นชัก</button></div></div>:
 <nav className="quick159" aria-label="ทางลัด"><h2>ทางลัด</h2>
 {tools.map(([path,label],i)=><button key={path} onClick={()=>go('#/sticker-box/'+path)}><img alt="" src={image(i)}/><span>{label}</span></button>)}
 </nav>}
 </div></section>
}
