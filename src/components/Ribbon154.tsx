import React,{useRef,useState} from 'react'
import {portraitUrl,frames,type Voice,type Frame,type Role102} from '../utils/dialogStudio'
import {useTypingViewport} from './EditDesk'
import '../styles/ribbon154.css'

const base='/juju-v154/'
const bow='/juju-v138/02-brand/bow.webp'
const titles={character:'ตัวละคร',user:'ผู้เล่น',npc:'NPC'}
export function Mirror154({rows,select,room}:{rows:{id:Role102,v:Voice,line:string}[],select:(id:Role102)=>void,room:number}){
 return <div className="mirror154" data-room={room}>
  <img className="crest154" src={bow} alt=""/>
  <div className="chat154">
  {rows.map(({id,v,line})=><button key={id} className="turn154" data-id={id} onClick={()=>select(id)} aria-label={'แก้บทพูด '+titles[id]}>
    <img alt="" className="avatar154" referrerPolicy="no-referrer" src={portraitUrl(v)||base+id+'.webp'}/>
    <span className="words154">
     {v.showName&&<b>{v.speaker||titles[id]}</b>}
     <span key={v.frame+v.tint+v.ink} className="bubble154" data-frame={v.frame} style={{'--tint':v.tint,color:v.ink,fontWeight:v.weight,fontStyle:v.italic?'italic':'normal'} as React.CSSProperties}>
      {v.frame==='soft'&&<img alt="" src={bow}/>}
      <span>{v.start}{line}{v.end}</span> <i>✎</i>
     </span>
    </span>
   </button>)}
  </div>
 </div>
}
function Friends154(){
 return <>
 <div className="ju154"><svg viewBox="0 0 100 100" aria-hidden="true">
  {[1,2].map(i=><g key={i}><path d="M45 48L96 44Q96 51 49 54Z" fill="#fff3c4" stroke="#965532" strokeWidth="2"/><path d="M48 51L30 51" stroke="#ae591e" strokeWidth="7"/><circle cx="19" cy="51" r="13" fill="none" stroke="#f4b445" strokeWidth="6"/></g>)}
  <circle cx="48" cy="51" r="5" fill="#ea8c51"/>
 </svg></div>
 <div className="kid154"/>
 </>
}
type Props={children:React.ReactNode,active:number,change:(n:number)=>void,room:number,setRoom:(n:number)=>void,preview:React.ReactNode,mirror:React.ReactNode,role:Role102,v:Voice,select:(r:Role102)=>void,narrate:()=>void,edit:(frame:Frame)=>void,compare:boolean,meta:React.ReactNode}
export function Ribbon154({children,active,change,room,setRoom,preview,mirror,role,v,select,narrate,edit,compare,meta}:Props){
 const root=useRef<HTMLDivElement>(null)
 useTypingViewport(root)
 const [large,expand]=useState(false),[exact,toggle]=useState(false)
 const simple=active===-1||active===8
 const actual=!simple||compare||exact||large
 const panes=React.Children.toArray(children)
 const nav=[-1,8,1,6,7]
 const page=nav.includes(active)?active:1
 const strip=useRef<HTMLDivElement>(null)
 function move(dir:number){
  const rail=strip.current
  if(!rail)return
  rail.scrollBy({left:dir*(rail.children[1].getBoundingClientRect().left-rail.children[0].getBoundingClientRect().left),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 React.useLayoutEffect(()=>{
  const rail=strip.current
  if(!rail||large)return
  const reveal=()=>{
   const el=rail.querySelector<HTMLElement>('[aria-pressed=true]')
   if(el&&rail.scrollWidth>rail.clientWidth)rail.scrollLeft+=el.getBoundingClientRect().left-rail.getBoundingClientRect().left-6
  }
  reveal()
  const observer=new ResizeObserver(reveal)
  observer.observe(rail)
  return ()=>observer.disconnect()
 },[page,large,role,v.frame])
 return <div ref={root} className="atelier154 ed-sticker" data-large={large} data-room={room} data-simple={simple}>
  <div className="stage154">
   <Friends154/>
   {actual?<div className="real154">{preview}</div>:mirror}
   <div className="tools154">
    {simple&&!compare&&!large&&<button onClick={()=>toggle(!exact)}>{exact?'ดูกระจก':'ดูผลจริง'}</button>}
    <button aria-label={large?'กลับไปแต่ง':'ขยายพรีวิว'} onClick={()=>expand(!large)}>{large?'×':'⤢'}</button>
   </div>
   <div className="light154">{[1,0,2].map((r,i)=><button key={r} aria-pressed={room===r} onClick={()=>setRoom(r)}>{['☀ สว่าง','☾ มืด','▧ วอลเปเปอร์'][i]}</button>)}</div>
  </div>
  <div className="draw154" hidden={large}>
   <nav aria-label="เครื่องมือบทพูด">{nav.map((n,i)=><button key={n} aria-pressed={page===n} onClick={()=>{toggle(false);change(n)}}>{['ผู้พูด','ทรง','แต่งเพิ่ม','ทดลอง','รับโค้ด'][i]}</button>)}</nav>
   {page===1&&<div className="sub154">{['แบบ','รายละเอียด','สี','ฟอนต์','อารมณ์'].map((s,i)=><button key={i} aria-pressed={active===i} onClick={()=>change(i)}>{s}</button>)}</div>}
   {simple&&<section className="velvet154" key={page}>
    <div className="caption154">{page===8&&<button onClick={()=>change(-1)}>{titles[role]} ‹</button>}
    <b>{page===8?'เลือกทรงบทพูด':'เลือกผู้พูด'}</b>
    {page===-1?<button onClick={()=>change(5)}>จัดการฝั่ง</button>:<button aria-label="ย่อลิ้นชัก" onClick={()=>expand(true)}>⌃</button>}</div>
    {page===-1?<div className="spools154">{(['character','user','npc','story'] as const).map((k,i)=>
     <button key={k} onClick={()=>k==='story'?narrate():select(k)} aria-pressed={role===k}>
      <img alt="" src={base+i+'.webp'}/><b>{k==='story'?'บรรยาย':titles[k]}</b>
     </button>)}</div>:
    <div className="track155"><button aria-label="เลื่อนทรงไปซ้าย" onClick={()=>move(-1)}>‹</button><div ref={strip} className="shapes154">{(Object.keys(frames) as Frame[]).map(k=>
     <button key={k} aria-pressed={v.frame===k} onClick={()=>edit(k)} aria-label={frames[k]}>
      <span data-frame={k}>{k==='soft'&&<img alt="" src={bow}/>} {k==='inline'?'“คิดถึงนะ”':'คิดถึงนะ'}</span><b>{frames[k]}</b>
     </button>)}</div><button aria-label="เลื่อนทรงไปขวา" onClick={()=>move(1)}>›</button></div>}
   </section>}
   {!simple&&<div className="ed-sheet" key={active}>
     {page===1&&<div className="meta154"><span className="roll154" key={v.tint+v.ink} style={{color:v.tint}}/> {meta}</div>}
     {panes[active===5?0:active<5?active+1:active]}
   </div>}
  </div>
 </div>
}
