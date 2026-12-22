import React,{useEffect,useRef,useState} from 'react'
import {fitHouse} from './fit203'
import {loadArt,makeScene} from './motion200'
import '../styles/window204.css'

type Props={
  go:(url:string,e?:React.MouseEvent)=>void
  open:(bounds:DOMRect)=>void
  night:boolean
  toggle:()=>void
  calm:boolean
  pause:()=>void
  account:()=>void
  notifications:()=>void
  news:()=>void
  basket:()=>void
  unread:number
  count:number
}
const shortcuts=[
 ['stickers','ตู้สติ๊กเกอร์','sticker-box'],['sew','ห้องตัดเย็บ','submit'],
 ['doll','ห้องตัวละคร','vault/workspace'],['vault','ตู้ของฉัน','vault'],
 ['library','ห้องสมุด','library/codes'],['garden','สวนผลงาน','library/garden'],
 ['mail','จดหมาย','requests'],['profile','ห้องของจู','ju']
] as const

// Keep keyboard / screen-reader activation. A drag or a layout shift never launches the game.
export function useGameTap(open:Props['open']){
 const down=useRef<{x:number;y:number;top:number;left:number;scroll:number}|null>(null)
 return {
  onPointerDown(e:React.PointerEvent<HTMLButtonElement>){
   const {top,left}=e.currentTarget.getBoundingClientRect()
   down.current=e.isPrimary && e.button===0 ? {top,left,x:e.clientX,y:e.clientY,scroll:window.scrollY} : null
  },
  onPointerCancel(){down.current=null},
  onClick(e:React.MouseEvent<HTMLButtonElement>){
   const r=e.currentTarget.getBoundingClientRect(), a=down.current
   down.current=null
   if(e.detail && 'PointerEvent' in window && (!a || Math.abs(a.scroll-window.scrollY)>6 ||
      Math.hypot(r.top-a.top,r.left-a.left)>9 || Math.hypot(e.clientX-a.x,e.clientY-a.y)>16))return
   open(r)
  }
 }
}

function Preview({night,still,open}:Pick<Props,'night'|'open'>&{still:boolean}){
 const launch=useGameTap(open)
 const ref=useRef<HTMLCanvasElement>(null)
 const [render,setRender]=useState<ReturnType<typeof makeScene>|null>(null)
 const [visible,setVisible]=useState(true)
 const [failed,setFailed]=useState(false)
 const elapsed=useRef(0)
 useEffect(()=>{
   let live=true
   const canvas=ref.current!
   const update=()=>setVisible(!document.hidden && canvas.getBoundingClientRect().bottom>0)
   const watcher=typeof IntersectionObserver!=='undefined'
    ? new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting&&!document.hidden)):null
   watcher?.observe(canvas)
   document.addEventListener('visibilitychange',update)
   const fit=fitHouse(1448,1086)
   fit.home.layers=fit.home.layers.filter(layer=>!layer.file.startsWith('ui/'))
   loadArt(false,undefined,fit.home).then(images=>{
     if(!live)return
     const paint=makeScene(canvas,images,fit)
     setRender(()=>paint)
   }).catch(()=>{if(live)setFailed(true)})
   return ()=>{live=false;watcher?.disconnect();document.removeEventListener('visibilitychange',update)}
 },[])
 useEffect(()=>{
   if(!render||!visible||failed)return
   let frame=0,last=0
   const loop=(ms:number)=>{
     if(!last||ms-last>=40){
       if(last)elapsed.current+=Math.min(ms-last,100)/1000
       last=ms
       try{render(elapsed.current,-5,night)}catch{setFailed(true);return}
     }
     if(!still)frame=requestAnimationFrame(loop)
   }
   loop(performance.now())
   return ()=>cancelAnimationFrame(frame)
 },[render,visible,still,night,failed])
 return <button type="button" className="win204-view" aria-label="ขยายบ้านจิ๋วเพื่อเข้าเกม" {...launch}>
  <img src="/juju200/scenes/home-ipad.webp" alt="" fetchPriority="high"/>
  <canvas ref={ref} width={1448} height={1086} hidden={!render||failed} aria-hidden="true"/>
  <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 3h7v7m0-7-7 7M3 14v7h7m-7 0 7-7"/></svg></span>
 </button>
}

export default function Window204(p:Props){
 const media='(prefers-reduced-motion: reduce)'
 const [reduced,setReduced]=useState(()=>matchMedia(media).matches)
 const frame=useRef<HTMLDivElement>(null)
 const enter=useGameTap(()=>p.open(frame.current!.getBoundingClientRect()))
 useEffect(()=>{
   const query=matchMedia(media)
   const update=()=>setReduced(query.matches)
   query.addEventListener('change',update)
   return ()=>query.removeEventListener('change',update)
 },[])
 const still=p.calm||reduced
 const room=(i:number,compact=false)=>{
   const [key,label,path]=shortcuts[i]
   const href='#/'+path
   return <a key={key} href={href} onClick={e=>{e.stopPropagation();p.go(href,e)}}>
    <img alt="" src={'/juju204/'+key+'.webp'}/><span>{compact&&i===0?'สติ๊กเกอร์':label}</span>
   </a>
 }
 return <div className="win204" data-night={p.night} data-still={still}>
  <div className="win204-air" aria-hidden="true">{[0,1,2,3].map(i=><i key={i}/>)}</div>
  <div className="win204-page">
   <header className="win204-head">
    <a className="win204-brand" href="#/" aria-label="immajuju หน้าบ้าน" onClick={e=>p.go('#/',e)}><img alt="" src="/juju200/ui/logo.webp"/></a>
    <nav aria-label="เมนูหลัก">
     <a href="#/" aria-current="page" onClick={e=>p.go('#/',e)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 11 12 2l10 9M5 9v12h14V9M10 21v-7h4v7"/></svg>หน้าบ้าน</a>
     {[0,4,6].map(i=>room(i,true))}
    </nav>
    <div className="win204-actions">
     <button aria-label={p.night?'เปิดกลางวัน':'เปิดกลางคืน'} onClick={p.toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{p.night?<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>:<><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></>}</svg>
     </button>
     <button aria-label={'ตะกร้า ('+p.count+')'} onClick={p.basket}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10h20l-3 10H5ZM6 10l4-7m8 7-4-7M9 13v4m6-4v4"/></svg>{p.count>0&&<i/>}</button>
     <button aria-label={'การแจ้งเตือน '+p.unread} onClick={p.notifications}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10a6 6 0 0 1 12 0c0 6 3 5 3 8H3c0-3 3-2 3-8ZM10 21q2 2 4 0M12 2v2"/></svg>{p.unread>0&&<i/>}</button>
     <button aria-label="บัญชีของฉัน" onClick={p.account}><img alt="" src="/juju200/ui/profile.webp"/></button>
    </div>
   </header>
   <h1 lang="en">Juju’s Dollhouse</h1>
   <div className="win204-case" ref={frame}>
    <Preview night={p.night} still={still} open={p.open}/>
    <div className="win204-controls">
     <button className="win204-pause" aria-label={reduced?'ลดการเคลื่อนไหวตามระบบ':still?'เล่นต่อ':'พักการเคลื่อนไหว'} disabled={reduced} onClick={p.pause}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d={still?'M6 3v18l14-9Z':'M5 4h5v16H5Zm9 0h5v16h-5Z'}/></svg>
     </button>
     <button className="win204-enter" {...enter}>เข้าไปเดินเล่น <span aria-hidden="true">↗</span></button>
    </div>
   </div>
   <nav className="win204-rooms" aria-label="ทางลัดทั้งแปดห้อง">{shortcuts.map((_,i)=>room(i))}</nav>
   <footer>
    <div className="garden201" aria-hidden="true">{[0,1].map(n=><div key={n}><img src="/juju204/garden.webp" alt=""/><i/></div>)}</div>
    <div className="sign201">
    <button onClick={p.news}>ข่าวบ้านจู</button>
    <a href="#/guide">คู่มือ</a><a href="#/doctor">ตรวจโค้ด</a>
    <a href="#/contact">ติดต่อจู</a>
    </div>
   </footer>
  </div>
 </div>
}
