import React,{useState,useRef,useEffect,useLayoutEffect} from 'react'
import type {Recipe88} from './Design88'
import {rooms} from '../utils/mind81'
import '../styles/music155.css'
import '../styles/letter157.css'

const art='/juju-v157/'
const groups=['ความคิด','เกจ','มือถือ','โซเชียล','บัญชี','แชท','ชีวิตลับ']
const menu=['จัดชุด','เนื้อหา','ดีไซน์','ทดลอง','รับโค้ด']
const targets=[-1,1,9,-2,10]
type Props={
 tab:number;open:(tab:number)=>void;recipe:Recipe88;enabled:boolean[];title:string;rename:(v:string)=>void
 undo:()=>void;redo:()=>void;canUndo:boolean;canRedo:boolean;dark:boolean;night:(v:boolean)=>void
 doc:string;feedback:string;selectors:React.ReactNode;go:(route:string)=>void
 save:()=>void;store:()=>void;download:()=>void;shuffle:()=>void;children:React.ReactNode
}

export function Letter157(p:Props){
 const {tab,open,recipe,enabled,dark,doc}=p
 const [s,board]=recipe
 const [offset,shift]=useState(0)
 const [attempt,retry]=useState(0)
 const [loaded,ready]=useState<'waiting'|'ready'|'failed'>('waiting')
 const [pending,wait]=useState(false)
 const [expanded,zoom]=useState(false)
 const drawer=useRef<HTMLDivElement>(null)
 const scene=useRef<HTMLDivElement>(null)
 const modal=useRef<HTMLDialogElement>(null)
 const url=(name:string)=>art+name+'.webp'+(attempt?'?retry='+attempt:'')
 const opened=tab===-2&&loaded==='ready'
 const editing=tab>=0
 const section=tab===-1?0:tab===-2?3:tab===9?2:tab>=10?4:1
 const selected=enabled.slice().reverse()
 const lines=s.keys.map(k=>rooms.find(r=>r[0]===k)).filter(r=>!!r)
 const gauge=board.gauges[board.primary]||board.gauges[0]
 const percent=Math.min(100,Math.max(0,Number(gauge?.start)||0))
 useEffect(()=>{
  let alive=true
  const assets=Array.from(scene.current!.querySelectorAll('img'))
  Promise.all(assets.map(x=>x.decode())).then(()=>{if(alive)ready('ready')},()=>{
   if(alive){ready('failed');wait(false)}
  })
  return ()=>{alive=false}
 },[attempt])
 useLayoutEffect(()=>{if(drawer.current)drawer.current.scrollTop=0;wait(false)},[tab])
 useEffect(()=>{if(pending&&loaded==='ready'){wait(false);open(-2)}},[pending,loaded,open])
 useEffect(()=>{if(expanded)modal.current?.showModal();else modal.current?.close()},[expanded])
 function reveal(){
  if(loaded==='failed'){ready('waiting');retry(x=>x+1)}
  if(loaded==='ready')open(-2)
  else wait(true)
 }
 function replay(){
  const node=scene.current
  if(!node)return
  node.dataset.opened='false'
  void node.offsetWidth
  node.dataset.opened='true'
 }
 const frame=doc?<iframe title="พรีวิวท้ายฉาก" sandbox="" referrerPolicy="no-referrer" srcDoc={doc}/>:<p role="alert">{p.feedback}</p>
 return <section className="music155 letter157" data-edit={editing} data-night={dark}>
 <div className="cab155">
 <header><button aria-label="กลับสมุดสติ๊กเกอร์" onClick={()=>p.go('#/sticker-box')}>‹ <span>สมุดสติ๊กเกอร์</span></button>
 <h1>ห้องออกแบบท้ายฉาก</h1><button className="ruby" onClick={p.save}>บันทึก</button></header>
 <div className="name155"><input aria-label="ชื่อกล่องท้ายฉาก" placeholder="ชื่อกล่องท้ายฉาก" maxLength={45} value={p.title} onChange={e=>p.rename(e.target.value)}/>
 <button aria-label="ย้อนกลับ" disabled={!p.canUndo} onClick={p.undo}>↶</button>
 <button aria-label="ทำซ้ำ" disabled={!p.canRedo} onClick={p.redo}>↷</button></div>
 <div className="stage155 stage157">
 <div className="scene157" ref={scene} data-opened={opened}>
 <div className="writer157"><img src={url('ju')} alt=""/><img className="pen157" src={url('ju')} alt=""/></div>
 <div className="goat157"><img src={url('goat')} alt=""/><img className="ear157" src={url('goat')} alt=""/></div>
 <div className="desk157"><img className="cabinet157" src={url('desk')} alt=""/>
 <img className="roll157" src={url('desk')} alt=""/></div>
 <div className="closed157"><img src={url('closed')} alt=""/>
 <div>{s.title||'เรื่องหลังฉาก'}</div><img className="seal157" src={url('seal')} alt=""/></div>
 <img className="flap157" src={url('opened')} alt=""/>
 <div className="page157" aria-hidden={!opened}>
 <h2>{s.title}</h2>
 {lines.slice(0,gauge?2:3).map((line,n)=>line&&<div className="line157" style={{animationDelay:1.15+n*.16+'s'}} key={line[0]}>
 {line[0]==='mask'?'ท่าที':line[0]==='inner'?'ในใจ':line[1]} · {line[0]==='mask'?'หันไปมองฝน':line[0]==='inner'?'อีกนิดเดียวก็จะพูดแล้ว':line[3]}</div>)}
 {!lines.length&&<div className="line157">{groups.filter((_,i)=>selected[i]).join(' · ')||'เลือกส่วนท้ายฉาก'}</div>}
 {gauge&&<div className="bar157"><span>{gauge.title}</span><div><i style={{width:percent+'%'}}/></div>{percent}%</div>}
 </div>
 <img className="pocket157" src={url('opened')} alt=""/><img className="stamp157" src={url('seal')} alt=""/>
 <img className="ribbon157" src="/juju-v138/02-brand/bow.webp" alt=""/>
 </div>
 {editing?<div className="live157">{!expanded&&frame}<button onClick={()=>zoom(true)}>ขยายพรีวิว</button></div>:
 <div className="play155" aria-live="polite">{opened?<><button onClick={replay}>↻ เล่นซ้ำ</button><button onClick={()=>open(-1)}>ปิดจดหมาย</button></>:pending?<button onClick={()=>wait(false)}>กำลังโหลด · ยกเลิก</button>:<button className="ruby" onClick={reveal}>{loaded==='failed'?'โหลดภาพอีกครั้ง':'เปิดจดหมาย'}</button>}</div>}
 </div>
 <nav aria-label="เครื่องมือท้ายฉาก">{menu.map((name,i)=><button key={name} aria-pressed={section===i} onClick={()=>i===3?reveal():open(targets[i])}>{name}</button>)}</nav>
 <div className="drawer155" ref={drawer}>
 <div className="pane155" key={tab}>
 {tab===-1&&<>
 <div className="choose155"><button aria-label="หมวดก่อนหน้า" onClick={()=>shift(0)} disabled={!offset}>‹</button>เลือกส่วนท้ายฉาก <small>{selected.filter(Boolean).length} / 7</small><button aria-label="หมวดถัดไป" onClick={()=>shift(3)} disabled={!!offset}>›</button></div>
 <div className="cards155" key={offset}>{groups.map((g,i)=>i>=offset&&i<offset+4&&<button key={g} aria-pressed={selected[i]} onClick={()=>open(i+2)}><img alt="" src={art+i+'.webp'}/><span>{g}</span></button>)}</div>
 </>}
 {tab===-2&&<>
 <h2>ทดลองท้ายฉาก</h2>
 <div className="cards155 trial157">{['กลางวัน','กลางคืน','ขยายพรีวิว'].map((g,i)=><button key={g} aria-pressed={i===2?undefined:dark===(i===1)} onClick={()=>i===2?zoom(true):p.night(i===1)}><img alt="" src={art+(i+7)+'.webp'}/><span>{g}</span></button>)}</div>
 <small>จดหมายแสดงตัวอย่างย่อ · ขยายพรีวิวเพื่อดูครบทุกส่วน</small></>}
 {editing&&<div className="mind81 studio89 edit157">
 {p.selectors}
 <div className="row155">
 {section===1&&<><button onClick={()=>open(0)}>แบบสำเร็จ</button><button onClick={()=>open(1)}>เจ้าของ</button><button onClick={()=>p.go('#/sticker-box/aurora')}>Aurora 03</button></>}
 {section===2&&<button onClick={p.shuffle}>สุ่มธีมเข้าคู่</button>}
 {section===4&&<><button onClick={()=>open(10)}>พรอมต์</button><button onClick={()=>open(11)}>ตรวจงาน</button><button onClick={()=>p.go('#/vault')}>ตู้ของฉัน</button></>}
 </div>
 <div className="m81-edit">{p.children}</div></div>}
 </div></div>
 <footer><button onClick={p.store} disabled={!doc}>เก็บเข้าตู้</button><button className="ruby" disabled={!doc} onClick={p.download}>ส่งออก JSON</button></footer>
 <small role="status">{p.feedback}</small>
 </div>
 <dialog ref={modal} onClose={()=>zoom(false)} onClick={e=>{if(e.target===modal.current)zoom(false)}}>
 {expanded&&<><div className="row155"><button onClick={()=>p.night(!dark)}>{dark?'กลางวัน':'กลางคืน'}</button><button className="ruby" onClick={()=>zoom(false)}>ปิดพรีวิว</button></div>{frame}</>}
 </dialog>
 </section>
}
