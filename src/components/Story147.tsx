import '../styles/shelf142.css'
import React,{useEffect,useRef,useState} from 'react'
import '../styles/story147.css'

type Book={key:string;title:string;art:number;saved:boolean;fresh:boolean;author:string;profile:string;category:string;description:string;likes:number;basket:boolean;pinned:boolean}
type View={mode:'home'|'shelf'|'list';page:number}
type Props={
 returned:string;books:Book[];view:View;setView:(v:View)=>void;heading:string;search:string;change:(v:string)=>void
 tabs:[string,string,boolean,()=>void][];tools:React.ReactNode;loading:boolean;login:boolean;reset:()=>void
 mark:(id:string)=>void;preview:(id:string)=>void;basket:(id:string)=>void;pin?:(id:string)=>void
 share:(id:string)=>void;go:(url:string)=>void
}
const art=(id:string|number)=>'/juju-v147/'+id+'.webp'
const menu='/juju-v138/'
export function Story147(p:Props){
 const {books,view:{mode,page},setView}=p
 const home=mode==='home',list=mode==='list'
 const [compact,small]=useState(()=>window.matchMedia('(max-width:700px)').matches)
 const [returned,put]=useState(p.returned)
 useEffect(()=>{const id=window.setTimeout(()=>put(""),600);return ()=>clearTimeout(id)},[])
 const [pull,take]=useState('')
 const pending=useRef<number|undefined>(undefined)
 const top=useRef<HTMLDivElement>(null)
 const limit=home?3:compact?6:10
 const total=Math.max(1,Math.ceil(books.length/limit))
 const current=Math.min(page,total)
 const start=(current-1)*limit
 const shown=books.slice(start,start+limit)
 useEffect(()=>{
  const mq=window.matchMedia('(max-width:700px)')
  const resize=()=>small(mq.matches)
  mq.addEventListener('change',resize)
  return ()=>{mq.removeEventListener('change',resize);clearTimeout(pending.current)}
 },[])
 function turn(next:View['mode'],to=1){
  setView({mode:next,page:to})
  requestAnimationFrame(()=>{if(next==='home')window.scrollTo(0,0)
   else if(top.current&&top.current.getBoundingClientRect().top<75)top.current.scrollIntoView({block:'start',behavior:'instant'})})
 }
 function filter(){setView({mode:list?'list':'shelf',page:1})}
 function open(e:React.MouseEvent,id:string){
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(pending.current!==undefined)return
  const follow=()=>p.go('#/code/'+id)
  if(list||document.body.classList.contains('calm')||window.matchMedia('(prefers-reduced-motion: reduce)').matches){follow();return}
  take(id)
  pending.current=window.setTimeout(follow,335)
 }
 function ribbon(b:Book){
  return <button className="pin147" aria-label={(b.saved?'เอาที่คั่นออก ':'คั่นหนังสือ ')+b.title} aria-pressed={b.saved} onClick={()=>p.mark(b.key)}><span aria-hidden="true">{b.saved?'♥':'✦'}</span></button>
 }
 const count=compact?3:5
 const first=Math.max(1,Math.min(current-Math.floor(count/2),total-count+1))
 return <section className="s142 atelier139 story147" data-mode={mode} aria-label="ห้องสมุด">
  <header className="bar142">
   <a href="#/" aria-label="กลับหน้าบ้าน"><img src={menu+'01-menu/library.webp'} alt=""/></a>
   <h1>ห้องสมุด</h1>
   <label><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>
    <input type="search" aria-label="ค้นหาโค้ด" placeholder="ค้นหาโค้ด" value={p.search} onChange={e=>{p.change(e.target.value);filter()}}/>
   </label>
   <a href="#/library/garden" className="rose142">สวนผลงาน</a>
  </header>
  <img className="scene142" src={art(home?'front':'wide')} width={home?1356:1400} height={home?309:184} alt="จูอ่านนิทานกับน้องแพะในห้องสมุดใต้แสงจันทร์"/>
  <div className="tabs142" role="group" aria-label="หมวดหนังสือ">
   {p.tabs.map(([name,icon,on,click])=><button key={name} aria-pressed={on} onClick={()=>{click();filter()}}><img src={menu+icon+'.webp'} alt=""/>{name}</button>)}
  </div>
  <div ref={top} className="anchor147">
  {home?<h2 className="tag147"><span>{p.heading}</span></h2>:
   <div className="head142 bar147">
    <h2>{p.heading==='ชั้นแนะนำของจู'?'ชั้นหนังสือทั้งหมด':p.heading} <small>· {books.length} เล่ม</small></h2>
    <div className="switch147">{(['shelf','list'] as const).map((m,i)=><button key={m} aria-pressed={mode===m} onClick={()=>turn(m,current)}>{i?'☷ สารบัญ':'ชั้นหนังสือ'}</button>)}</div>
    <div className="sort147" onChange={filter}>{p.tools}</div>
    <button onClick={()=>{p.reset();turn('home')}}>ย่อกลับ ⌃</button>
   </div>}
  {p.loading?<div role="status" className="paper142">กำลังจัดหนังสือขึ้นชั้น…</div>:
   !shown.length?<div className="paper142 empty142" role="status">
    <img src={menu+'06-mascots/empty.webp'} width="100" alt=""/>
    {p.login?<a className="rose142" href="#/login">เข้าสู่ระบบเพื่อเปิดเล่มที่คั่นไว้</a>:<span>{p.heading==='เล่มที่คั่นไว้'?'ยังไม่มีเล่มที่คั่นไว้ ลองแตะริบบิ้นบนปกนะคะ':'ไม่พบหนังสือที่ตรงกัน'}</span>}
    <button onClick={()=>{p.reset();turn('home')}}>ล้างตัวกรอง</button>
   </div>:list?
   <ol className="index147" start={start+1}>{shown.map((b,i)=><li key={b.key}>
    <div className="thumb147"><img src={art(b.art)} alt=""/>{ribbon(b)}</div>
    <div className="entry147"><small>{start+i+1} · {b.category}{b.fresh?' · NEW':''}{b.pinned?' · ปักหมุด':''}</small>
     <a href={'#/code/'+b.key} onClick={e=>open(e,b.key)}>{b.title}</a>
     <p>{b.description}</p><a href={b.profile}>{b.author}</a>　♡ {b.likes}</div>
    <div className="actions147">
     <button onClick={()=>p.preview(b.key)}>พรีวิว</button>
     <button onClick={()=>p.basket(b.key)} aria-pressed={b.basket}>{b.basket?'เอาออกจากตะกร้า':'ใส่ตะกร้า'}</button>
     <button onClick={()=>p.share(b.key)}>แชร์</button>
     {p.pin&&<button onClick={()=>p.pin?.(b.key)} aria-pressed={b.pinned}>{b.pinned?'เลิกปักหมุด':'ปักหมุด'}</button>}
    </div>
   </li>)}</ol>:
   <div className="case147">
    {Array.from({length:Math.ceil(shown.length/(home?3:compact?2:5))},(_,r)=>{
     const cols=home?3:compact?2:5
     return <div className="plank147" key={r}>{shown.slice(r*cols,(r+1)*cols).map(b=>
      <article key={b.key} className="volume147" data-return={returned===b.key} data-pull={pull===b.key}>
       <a href={'#/code/'+b.key} title={b.title} aria-label={'เปิดหนังสือ '+b.title} onClick={e=>open(e,b.key)}>
        <img className="cover147" src={art(b.art)} alt="" draggable={false}/>
        <span className="label147"><span>{b.title}</span></span>
       </a>
       {!home&&b.fresh&&<img className="new147" src={art('seal')} alt="มาใหม่"/>}
       {ribbon(b)}
      </article>)}</div>
    })}
   </div>}
  </div>
  {home?<div className="bar142 bottom142"><img alt="" src="/juju-v142/goat.webp"/><span>แตะริบบิ้นเพื่อคั่นเล่ม</span>
   <button className="rose142" onClick={()=>turn('shelf')}>ดูทั้งหมด ›</button></div>:
   total>1&&<nav className="pages147" aria-label="หน้าหนังสือ">
    <button disabled={current===1} aria-label="ก่อนหน้า" onClick={()=>turn(mode,current-1)}>‹</button>
    {Array.from({length:Math.min(count,total)},(_,i)=>first+i).map(n=><button key={n} aria-current={n===current?'page':undefined} onClick={()=>turn(mode,n)}>{n}</button>)}
    <button disabled={current===total} aria-label="ถัดไป" onClick={()=>turn(mode,current+1)}>›</button>
   </nav>}
 </section>
}
