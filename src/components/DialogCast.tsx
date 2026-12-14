import React,{useState} from 'react'
import {actor,npcLine,type Actor,type Cast} from '../utils/dialogStudio'
import {trios102} from '../data/dialogDuets'

export function DialogCast({cast,set,index,pick}:{cast:Cast;set:(c:Cast)=>void;index:number;pick:(i:number)=>void}){
 const {people,guest}=cast,all=[...people,guest],item=all[index],named=index<people.length
 function patch(change:Partial<Actor>){
  const next={...item,...change}
  set(named?{...cast,people:people.map(x=>x===item?next:x)}:{...cast,guest:next})
 }
 return <div className="duet-shelf">
  <small>ใช้แท็กนี้เท่านั้น · ตัวอย่าง</small><code>{npcLine(item,named)}</code>
  <div className="jd-pills">
   <button aria-pressed={!named} onClick={()=>pick(people.length)}>NPC ทั่วไป</button>
   {people.map((a,i)=><button key={i} aria-pressed={index===i} onClick={()=>pick(i)}>{a.v.speaker||'ตั้งชื่อ'}</button>)}
   <button onClick={()=>{
    let n=people.length+1
    while(all.some(a=>a.v.speaker==='คนที่ '+n))n++
    set({...cast,people:[...people,actor('คนที่ '+n,people.length)]});pick(people.length)
   }}>＋ แยกลุครายคน</button>
  </div>
  {named&&<>
   <small>ชื่อในแท็กใช้เลือกลุค แม้ปิดป้ายชื่อไว้</small>
   <label>ชื่อในแท็ก<input className="field" maxLength={48} value={item.v.speaker} onChange={e=>patch({v:{...item.v,speaker:e.target.value}})}/></label>
   <label>ชื่อสำรอง คั่นด้วยจุลภาค<input className="field" maxLength={320} value={item.aliases} onChange={e=>patch({aliases:e.target.value})}/></label>
   <button className="btn-glass sm" onClick={()=>{if(confirm('นำคนนี้ออกจากฉาก?')){pick(people.length-1);set({...cast,people:people.filter(x=>x!==item)})}}}>นำคนนี้ออก</button>
  </>}
  <label>บททดลอง NPC<input className="field" maxLength={240} value={item.line} onChange={e=>patch({line:e.target.value})}/></label>
  {all.length>1&&<label>คัดลอกลุคจาก<select className="field" value="" onChange={e=>patch({v:{...all[+e.target.value].v,speaker:item.v.speaker,photo:item.v.photo,photoOn:item.v.photoOn,subtitle:item.v.subtitle}})}><option value="" disabled>เลือกคนต้นแบบ</option>{all.map((a,i)=>i!==index&&<option key={i} value={i}>{a.v.speaker}</option>)}</select></label>}
 </div>
}

export function TrioShelf({apply}:{apply:(i:number)=>void}){
 const [page,set]=useState(0)
 return <div className="duet-shelf">
 <small>Char · User · NPC ตามลำดับ ใช้กับฝั่งที่เปิดอยู่และ NPC ทุกคน โดยเก็บชื่อและรูปเดิม</small>
 <div className="jd-pills">
  <button disabled={!page} onClick={()=>set(page-1)}>‹ ก่อนหน้า</button><span>{page+1}/5</span>
  <button disabled={page===4} onClick={()=>set(page+1)}>ถัดไป ›</button>
  <button onClick={()=>apply(Math.floor(Math.random()*50))}>🎲 สุ่มธีม</button>
 </div>
 <div className="duet-list">{trios102.slice(page*10,page*10+10).map(({title,styles},i)=>
  <button key={title} onClick={()=>apply(page*10+i)}>
   <span>{styles.map((s,j)=><i key={j} style={{background:s.tint+'55',color:s.ink,borderColor:s.tint}}>{['Char','User','NPC'][j]}</i>)}</span>
   <b>{page*10+i+1} · {title}</b>
  </button>)}</div>
 </div>
}
