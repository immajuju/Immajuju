import React,{useEffect,useRef,useState} from 'react'
import {imageLink} from '../utils/designKit'

export function ImageNotice({value}:{value:string}){
 const [note,set]=useState('')
 useEffect(()=>{
  const url=value.trim()
  if(!url){set('');return}
  const bad='⚠ ภาพอาจไม่ขึ้น ลองใช้ลิงก์ HTTPS ที่เปิดแล้วเห็นรูปโดยตรง'
  try{
   const u=new URL(url)
   if(!imageLink(url)||u.username||u.password||u.protocol!=='https:'){set(bad);return}
  }catch{set(bad);return}
  set('กำลังตรวจรูป…')
  const img=new Image()
  img.referrerPolicy='no-referrer'
  const timeout=setTimeout(()=>set(bad),9000)
  img.onload=()=>{clearTimeout(timeout);set(img.naturalWidth?'✓ เปิดรูปได้ในเบราว์เซอร์นี้':bad)}
  img.onerror=()=>{clearTimeout(timeout);set(bad)}
  const delay=setTimeout(()=>{img.src=url},450)
  return ()=>{clearTimeout(delay);clearTimeout(timeout);img.onerror=img.onload=null;img.removeAttribute('src')}
 },[value])
 return value.trim()?<small role="status" style={{color:note.startsWith('⚠')?'#96374c':undefined}}>{note}</small>:null
}

export function Grip({label,drop}:{label:string;drop:(id:string)=>void}){
 const cleanup=useRef<()=>void>(()=>{})
 useEffect(()=>()=>cleanup.current(),[])
 return <button type="button" className="drag77" aria-label={'ลาก '+label} onContextMenu={e=>e.preventDefault()}
 onPointerDown={e=>{
  if(!e.isPrimary||e.button!==0)return
  const grip=e.currentTarget, sheet=grip.closest<HTMLElement>('.ed-sheet')
  if(!sheet)return
  cleanup.current()
  grip.setPointerCapture(e.pointerId)
  let y=e.clientY,frame=0,target:HTMLElement|null=null
  const scroll=()=>{
   const r=sheet.getBoundingClientRect()
   const top=Math.max(r.top,0)+(sheet.querySelector('.ed-parts-head')?.clientHeight||0)
   const end=Math.min(innerHeight,r.bottom)
   if(y<top+28)sheet.scrollTop-=7
   else if(y>end-32)sheet.scrollTop+=7
   const rows=Array.from(sheet.querySelectorAll<HTMLElement>('[data-part77]'))
   let best=Infinity
   for(const row of rows){
    const b=row.getBoundingClientRect()
    const dist=Math.max(b.top-y,y-b.bottom,0)
    if(dist<best){best=dist;target=row}
   }
   for(const row of rows)row.classList.toggle('drop77',row===target&&!row.contains(grip))
   frame=requestAnimationFrame(scroll)
  }
  const timer=setTimeout(()=>{grip.classList.add('holding');scroll()},e.pointerType==='mouse'?0:230)
  grip.onpointermove=ev=>{y=ev.clientY}
  grip.onpointerup=()=>{const id=target?.dataset.part77;cleanup.current();if(id)drop(id)}
  grip.onlostpointercapture=grip.onpointercancel=()=>cleanup.current()
  cleanup.current=()=>{
   clearTimeout(timer);cancelAnimationFrame(frame)
   target?.classList.remove('drop77');grip.classList.remove('holding')
   grip.onpointermove=grip.onpointerup=grip.onlostpointercapture=grip.onpointercancel=null
  }
 }}>⠿</button>
}
