import React,{useState} from 'react'
import {Preview161,usePreview161} from './Preview161'
import {rooms} from '../data/thoughts108'
import '../styles/music155.css'
import '../styles/locket161.css'

type Props={
 tab:number;open:(n:number)=>void;go:(url:string)=>void;doc:string;feedback:string
 selected:string[];toggle:(key:string)=>void;tabs:readonly string[];children:React.ReactNode
 undo:()=>void;redo:()=>void;canUndo:boolean;canRedo:boolean
 night:()=>void;dark:boolean;store:()=>void;download:()=>void
}
const art=(key:string|number)=>'/juju-v161/'+key+'.webp'
const labels=['หัวข้อ','ตัวละคร','ดีไซน์','ทดลอง','ส่งออก']
const pages=Math.ceil(rooms.length/4)

export default function Locket161(p:Props){
 const preview=usePreview161(p.doc)
 const [page,turn]=useState(0)
 const [mode,set]=useState<'idle'|'read'|'edit'|'full'|'closed'>('idle')
 const live=['read','edit','full'].includes(mode)
 const read=mode==='read'||mode==='full'
 const close=()=>set('closed')
 return <div className="music155 locket161" data-mode={mode} data-live={live}
  onKeyDown={e=>{if(e.key==='Escape'&&live)close()}}>
  <div className="cab155">
   <header><button onClick={()=>p.go('#/sticker-box/tools')}>‹ กลับ</button><h1>ห้องลับในใจ</h1><button className="ruby" onClick={()=>p.go('#/vault')}>ตู้ของฉัน</button></header>
   <div className="stage155">
    <div className="theatre161">
     <div className="ju161"><img src={art('ju')} alt="จู"/><img src={art('key')} alt=""/></div>
     <img className="goat161" src={art('goat')} alt="น้องแพะ"/>
     <button className="heart161" aria-label="แตะล็อกเก็ต" disabled={live} onClick={()=>set('read')}>
      <img src={art('heart')} alt=""/><i>♥</i><span>✦</span>
     </button>
     {live&&<div className="case161">
      <div className="wing161"/><div className="wing161 right161"/>
      {p.doc?<Preview161 {...preview}/>:<p role="alert">{p.feedback}</p>}
     </div>}
     {mode==='closed'&&<div className="kiss161" aria-hidden="true">♡　♥　♡</div>}
    </div>
    <div className="actions161">{live?<><button onClick={()=>set(read?'edit':'read')}>{read?'ปรับแต่ง':'ดูพรีวิว'}</button>
     <button onClick={()=>set(mode==='full'?'read':'full')}>{mode==='full'?'ย่อหน้าจอ':'อ่านเต็มจอ'}</button>
     <button className="ruby" onClick={close}>ปิดล็อกเก็ต</button></>:<button className="ruby" onClick={()=>set('read')}>เปิดล็อกเก็ต</button>}</div>
   </div>
   {!read&&<>
    <nav>{[2,1,9,11,10].map((n,i)=><button key={n} aria-pressed={p.tab===n} onClick={()=>{p.open(n);if(n===11)set('edit')}}>{labels[i]}</button>)}</nav>
    <div className="drawer155" key={p.tab}>
     {p.tab===2?<><div className="choose155">
      <button aria-label="หัวข้อก่อนหน้า" className="ruby" onClick={()=>turn((page+pages-1)%pages)}>‹</button>
      <h2>เลือกหัวข้อในใจ</h2>
      <button aria-label="หัวข้อถัดไป" className="ruby" onClick={()=>turn((page+1)%pages)}>›</button>
      <span aria-live="polite">{p.selected.length} / {rooms.length}</span>
     </div>
     <div className="gems161" key={page}>{rooms.slice(page*4,page*4+4).map(([k,label,hint],i)=>
      <button key={k} title={hint} aria-pressed={p.selected.includes(k)} onClick={()=>p.toggle(k)}>
       <img src={art(page*4+i)} alt=""/>{label}
      </button>)}</div></>:<div className="pane155 m81-edit">
       <select aria-label="เครื่องมือท้ายฉาก" value={p.tab} onChange={e=>p.open(+e.target.value)}>{p.tabs.map((label,i)=><option value={i} key={i}>{label}</option>)}</select>
       {p.children}</div>}
    </div>
    <footer><button aria-label="ย้อนกลับ" disabled={!p.canUndo} onClick={p.undo}>↶</button>
     <button disabled={!p.doc} onClick={p.store}>เก็บเข้าตู้</button><button className="ruby" disabled={!p.doc} onClick={p.download}>ส่งออก JSON</button>
     <button aria-label="ทำซ้ำ" disabled={!p.canRedo} onClick={p.redo}>↷</button></footer>
    <div className="note161" role="status">{p.feedback} · {page+1}/{pages} <button onClick={p.night}>พรีวิว{p.dark?'กลางคืน':'กลางวัน'}</button></div>
   </>}
  </div>
 </div>
}
