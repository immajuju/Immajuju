import React,{useState,useRef} from 'react'
import {useRoomReady} from './useRoomReady'
import type {StickerPartConfig} from '../data/stickerPartsCatalog'
import '../styles/clock153.css'

export const samples153:Record<string,string>={time:'18:45',location:'ห้องสมุดชั้น 3',weather:'ฝนตก',moodBar:'76'}
const path='/juju-v153/'
export function Clock153({items,change,portrait,album,pattern,ink,room,theme,size,dark}:{
 items:StickerPartConfig[],change:(st:StickerPartConfig,value:string)=>void,portrait?:string,album:()=>void,
 pattern:React.CSSProperties,ink:string,dark:boolean,room:string,theme:string,size:string
}){
 const ready=useRoomReady(path+'room.webp')
 const modal=useRef<HTMLDialogElement>(null)
 const [field,set]=useState('time'),[value,write]=useState('')
 const part=(id:string)=>items.find(s=>s.id===id&&!s.hidden)
 const current=part(field)
 const edit=(id:string)=>{set(id);write(part(id)?.sampleValue||'');modal.current?.showModal();requestAnimationFrame(()=>modal.current?.querySelector('input')?.select())}
 const time=part('time')?.sampleValue||''
 const [,h,m]=time.match(/(\d{1,2}):(\d\d)/)||['','10','10']
 const gauge=part('moodBar')
 const score=Math.min(100,Math.max(0,Number(gauge?.sampleValue)||0))
 return <div className="stage153" data-ready={ready} data-room={room}>
  <div className="scene153"/><div className="lamp153"/>
  {['gear153','gear153 right153'].map(c=><svg key={c} className={c} viewBox="-25 -25 50 50" aria-hidden="true">
    <circle r="16" fill="none" stroke="#ffcf69" strokeWidth="5"/>
    {Array.from({length:12},(_,i)=><g key={i} transform={'rotate('+i*30+')'}><path d="M-2 -17L-2 -23H2V-17" fill="#ffe38e"/>{i%2===0&&<path d="M0 0V15" stroke="#efac48" strokeWidth="3"/>}</g>)}
    <circle r="5" fill="#fff1bb" stroke="#da8b2f"/>
  </svg>)}
  <div className="ju153"/><div className="goat153"/>
  <div className="face153" data-dark={dark} data-size={size} key={theme} style={{...pattern,color:ink}}>
   <img className="bow153" src="/juju-v138/02-brand/bow.webp" alt=""/>
   <button className="watch153" disabled={!part('time')} aria-label="ปรับเวลา" onClick={()=>edit('time')}>
    <span>{Array.from({length:12},(_,i)=><b key={i} style={{transform:'rotate('+i*30+'deg) translateY(-38cqw) rotate('+(-i*30)+'deg)'}}>{i||12}</b>)}
    <i style={{transform:'rotate('+(+h*30+ +m*.5)+'deg)'}}/><i style={{transform:'rotate('+(+m*6)+'deg)'}}/><i/></span>
   </button>
   {part('time')&&<button className="time153" onClick={()=>edit('time')}>{time} <small>✎</small></button>}
   <div className="place153">{['location','weather'].map((id,i)=>part(id)&&<button key={id} onClick={()=>edit(id)}>{i?'☂':'⚑'} {part(id)?.sampleValue||part(id)?.label} ✎</button>)}</div>
   {gauge&&<button className="gauge153" onClick={()=>edit('moodBar')}><span>♥ {gauge.label} ✎</span><span><u><i key={score} style={{width:score+'%'}}/></u>{score}%</span></button>}
   <button className="portrait153" aria-label="แก้ภาพจิบิและคลังอารมณ์" onClick={album}><img referrerPolicy="no-referrer" src={portrait||path+'kacha.webp'} alt=""/>✎</button>
  </div>
  <dialog className="quick153" ref={modal}>
   <form onSubmit={e=>{e.preventDefault();if(current&&value.trim()){change(current,value.trim());modal.current?.close()}}}>
    <label>แก้ตัวอย่าง · {current?.label}<input required className="field" type={field==='moodBar'?'number':'text'} min={0} max={100} maxLength={80} value={value} onChange={e=>write(e.target.value)}/></label>
    <button type="button" onClick={()=>modal.current?.close()}>ยกเลิก</button> <button className="ruby153" disabled={!value.trim()}>ตกลง</button>
   </form>
  </dialog>
 </div>
}
