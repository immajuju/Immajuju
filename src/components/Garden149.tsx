import React,{useEffect,useRef,useState} from 'react'
import type {CreatorUser} from '../data/seedData'
import type {Release} from '../utils/community100'
import {slots,order} from '../utils/vaultPack'
import {ReaderAvatar} from './Reader148'
import '../styles/shelf142.css'
import '../styles/garden149.css'

type Props={
 users:Record<string,CreatorUser>,uid:string|null,items:Release[],page:number,pages:number,turn:(i:number)=>void,
 cat:string,choose:(cat:string)=>void,loading:boolean,error:boolean,retry:()=>void,reset:()=>void,
 search:string,change:(s:string)=>void,tabs:[string,string,boolean,()=>void][],detail:(entry:Release)=>React.ReactNode
}
const art={status:'217',dialog:'571',footer:'925',event:'mint',summary:'925'}
const root='/juju-v149/'
export function Burst149({kind}:{kind:'save'|'bloom'}){
 return <div className={'burst149 '+kind} aria-hidden="true">{Array.from({length:12},(_,i)=>
  <i key={i} style={{'--i':i} as React.CSSProperties}/>)}</div>
}

// Measure at the original size even when the visible label wraps.
function DomeTitle({title}:{title:string}){
 const probe=useRef<HTMLSpanElement>(null)
 const [wrap,setWrap]=useState(false)
 useEffect(()=>{
  const text=probe.current, box=text?.parentElement
  if(!text||!box)return
  const update=()=>setWrap(text.offsetWidth>box.clientWidth)
  update()
  const observer=new ResizeObserver(update)
  observer.observe(text)
  observer.observe(box)
  return ()=>observer.disconnect()
 },[title])
 return <span className="caption149">
  <span ref={probe} aria-hidden="true">{title}</span>
  <strong title={title} data-wrap={wrap}>{title}</strong>
 </span>
}

export function Garden149(p:Props){
 const dialog=useRef<HTMLDialogElement>(null)
 const [active,setActive]=useState<Release>()
 const [phase,setPhase]=useState<'idle'|'lift'|'open'|'lower'>('idle')
 // A tap during the return animation belongs to the next dome.
 const pending=useRef<Release['id']|null>(null)
 const [happy,smile]=useState(0)
 const start=Math.max(0,Math.min(p.page-1,p.pages-3))
 const finish=React.useCallback(()=>{
  if(phase==='lift')setPhase('open')
  if(phase==='lower'){
   const next=!p.loading&&!p.error?p.items.find(r=>r.id===pending.current):undefined
   pending.current=null
   setActive(next)
   setPhase(next?'lift':'idle')
  }
 },[phase,p.items,p.loading,p.error])
 function dismiss(){
  const node=dialog.current
  if(node?.open)node.close()
  setPhase(current=>current==='open'?'lower':current)
 }
 React.useLayoutEffect(()=>{
  if(phase==='open'){
   const node=dialog.current
   if(node&&!node.open){node.showModal();node.scrollTop=0}
   return
  }
  if(phase==='idle')return
  const fast=matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('calm')
  // Only a fallback for an interrupted animation, e.g. a viewport change.
  const t=setTimeout(finish,fast?0:1200)
  return ()=>clearTimeout(t)
 },[phase,finish])
 return <section className="s142 atelier139 garden149" aria-label="สวนผลงาน">
  <div className="bar142">
   <a href="#/library/codes" aria-label="กลับห้องสมุด"><img src="/juju-v138/01-menu/garden.webp" alt=""/><span>ห้องสมุด</span></a>
   <h1>สวนผลงาน</h1>
   <label><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>
   <input type="search" aria-label="ค้นหาผลงาน" placeholder="ค้นหาผลงาน" value={p.search} onChange={e=>p.change(e.currentTarget.value)}/></label>
   <a className="rose142" href="#/vault">เลือกงานจากตู้</a>
  </div>
  <div className="banner149">
   <picture><source media="(max-width:700px)" srcSet={root+'mobile.webp'}/><img src={root+'hero.webp'} alt="Hydrangea Garden สวนผลงานครีเอเตอร์"/></picture>
   <button aria-label="ทักทายน้องแพะ" onClick={()=>smile(happy+1)}>{happy>0&&<span key={happy}><i/><i/><i/><b>♥</b></span>}</button>
  </div>
  <div className="tabs142" role="group" aria-label="กรองผลงาน">
   {p.tabs.map(([name,icon,on,click])=><button key={name} aria-pressed={on} onClick={click}><img src={'/juju-v138/'+icon+'.webp'} alt=""/>{name}</button>)}
  </div>
  <div className="heading149">
   <select aria-label="ประเภท" value={p.cat} onChange={e=>p.choose(e.target.value)}><option value="">ทุกหมวด</option>{order.map(k=><option key={k} value={k}>{slots[k]}</option>)}</select>
   <h2>ผลงานล่าสุด</h2><a href={p.uid?'#/community/creator/'+p.uid:'#/login'}>{p.uid?'พื้นที่ของฉัน':'เข้าสู่ระบบ'}</a>
  </div>
  <div className="stage149" aria-live="polite">
   {p.loading?<div role="status">กำลังจัดสวน…</div>:p.error?<div role="alert">เชื่อมต่อสวนผลงานไม่ได้ <button onClick={p.retry}>ลองอีกครั้ง</button></div>:
    !p.items.length?<div role="status">ยังไม่พบผลงาน <button onClick={p.reset}>ล้างตัวกรอง</button></div>:
    <div className="row149" key={[p.cat,p.page,p.search,p.tabs[4][2]].join('/')}>
    {p.items.map(r=>{
     const user=p.users[r.author_id]
     return <article key={r.id} className={'dome149 '+r.slot+' '+(active?.id===r.id?phase:'')}>
      <button data-private={!r.remix} aria-haspopup="dialog" aria-label={'เปิด '+r.title+' · '+(r.remix?'Remix':'ใช้ส่วนตัว')} onClick={()=>{
       if(phase==='lower')pending.current=r.id
       else if(phase==='idle'){setActive(r);setPhase('lift')}
      }}>
       <img src={root+art[r.slot]+'.webp'} alt=""/>
       <span className="lid149" onAnimationEnd={e=>{
        if(e.target!==e.currentTarget||active?.id!==r.id)return
        if((phase==='lift'&&e.animationName==='lift149')||
           (phase==='lower'&&e.animationName==='lower149'))finish()
       }}><b>{r.remix?'Remix':'ใช้ส่วนตัว'}</b></span>
       <DomeTitle title={r.title}/>
      </button>
      <a href={'#/community/creator/'+r.author_id}><ReaderAvatar url={user?.avatar} ju={user?.role==='admin'} icon={r.author_name.slice(0,1)}/><span>{r.author_name}</span></a>
     </article>
    })}
    </div>}
  </div>
  {!p.error&&p.pages>0&&<nav className="pages149" aria-label="หน้าผลงาน">
   <button aria-label="ก่อนหน้า" disabled={!p.page} onClick={()=>p.turn(p.page-1)}>‹</button>
   {Array.from({length:Math.min(3,p.pages)},(_,i)=>start+i).map(n=><button key={n} aria-current={p.page===n?'page':undefined} onClick={()=>p.turn(n)}>{n+1}</button>)}
   <button aria-label="ถัดไป" disabled={p.page+1>=p.pages} onClick={()=>p.turn(p.page+1)}>›</button>
  </nav>}
  <dialog className="gardenDialog149" ref={dialog} aria-label={active?.title} onCancel={e=>{e.preventDefault();dismiss()}} onClose={()=>{if(!dialog.current?.open)dismiss()}} onClick={e=>{if(e.target===dialog.current)dismiss()}}>
   {phase==='open'&&active&&<><div><button onClick={dismiss}>‹ กลับเข้าสวน</button><a href={'#/community/post/'+active.id}>เปิดเต็มหน้า ↗</a></div>{p.detail(active)}</>}
  </dialog>
 </section>
}
