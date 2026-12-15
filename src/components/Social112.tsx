import React,{useState} from 'react'
import type {App111} from '../utils/device111'
import {choices112,labels112,chat112,post112,start112,startComment,item112,names112,type Item112,type Social112} from '../utils/social112'
import {validImage} from '../utils/assets80'
function ImageField({name,value,save}:{name:string,value:string,save:(s:string)=>void}){
 const [failed,set]=useState('')
 return <label>{name} · HTTPS
 <input type="url" value={value} maxLength={2048} placeholder="https://…" onChange={e=>save(e.target.value.trim())}/>
 {value&&validImage(value)&&<img className="photo112" alt={name} src={value} referrerPolicy="no-referrer" onError={()=>set(value)} onLoad={()=>set('')}/>}
 {value&&(failed===value||!validImage(value))&&<small role="alert">ตรวจลิงก์ภาพและสิทธิ์เปิดดู</small>}
 </label>
}
export function SocialEditor112({app,edit}:{app:App111,edit:(v:Partial<App111>)=>void}){
 const [pos,pick]=useState(0)
 const s=app.social112
 const patch=(v:Partial<Social112>)=>edit({social112:{...(s||start112(app)),...v}})
 const items=s?.items||[],i=Math.max(0,Math.min(pos,items.length-1)),t=items[i]
 const update=(change:Partial<Item112>)=>patch({items:items.map((x,j)=>j===i?{...x,...change}:x)})
 function add(x:Item112){pick(items.length);patch({items:[...items,x]})}
 function move(to:number){const next=items.slice();next.splice(to,0,...next.splice(i,1));patch({items:next});pick(to)}
 const v=t?.values||[],k=t?.kind
 const value=(n:number,text:string)=>update({values:v.map((x,j)=>j===n?text:x)})
 function removePair(n:number){
  const change={values:v.filter((_,j)=>j<n||j>n+1),sides:t.sides}
  if(chat112(k))change.sides=t.sides.filter((_,j)=>j!==(n-1)/2)
  update(change)
 }
 return <section className="social112">
 <label><input type="checkbox" checked={!!s?.enabled} onChange={e=>patch({enabled:e.target.checked})}/> ใช้หน้าจอ V112 · {app.title}</label>
 {s?.enabled&&t&&<>
 <label>รูปแบบแอป<select value={s.theme} onChange={e=>patch({theme:+e.target.value})}><option value={0}>สีประจำแอป</option><option value={1}>กลางคืน</option><option value={2}>ชมพูนม</option></select></label>
 <div className="tools108">{choices112[app.id].map(key=><button key={key} type="button" onClick={()=>add(item112(key))}>＋ {labels112[key]}</button>)}</div>
 <label>จัดรายการในแอป<select value={i} onChange={e=>pick(+e.target.value)}>{items.map((x,j)=><option key={j} value={j}>{j+1} · {labels112[x.kind]} · {x.values[0]} {x.kind==='photo'?x.values[1]:''}</option>)}</select></label>
 <div className="tools108"><button type="button" disabled={i===0} onClick={()=>move(i-1)}>↑ ขึ้น</button><button type="button" disabled={i===items.length-1} onClick={()=>move(i+1)}>↓ ลง</button>
 <button type="button" onClick={()=>add(t)}>ทำสำเนา</button>
 <button type="button" disabled={items.length===1} onClick={()=>{pick(Math.max(0,i-1));patch({items:items.filter((_,j)=>j!==i)})}}>ลบรายการนี้</button></div>
 <fieldset><legend>{labels112[k]} · {i+1}</legend>
 {k!=='photo'&&<ImageField name="รูปโปรไฟล์" value={t.avatar} save={avatar=>update({avatar})}/>}
 {!chat112(k)&&<ImageField name={k==='story'?'ภาพสตอรี่':k==='photo'?'ภาพในอัลบั้ม':'ภาพโพสต์'} value={t.image} save={image=>update({image})}/>}
 {k==='photo'&&<><label><input type="checkbox" checked={t.fav} onChange={e=>update({fav:e.target.checked})}/> ♥ รายการโปรด</label>　
 <label><input type="checkbox" checked={t.secret} onChange={e=>update({secret:e.target.checked,open:false})}/> 🔒 อัลบั้มลับ</label>
 <small>ซ่อนภาพก่อนแตะเท่านั้น ผู้อ่านทุกคนเปิดดูได้ รูปใช้ลิงก์สาธารณะ</small></>}
 {!(k==='photo'&&t.secret)&&<label><input type="checkbox" checked={t.open} onChange={e=>update({open:e.target.checked})}/> {post112(k)?'กางความคิดเห็น':'เปิดรายการ'}เริ่มต้น</label>}
 {names112(t).map((label,n)=>{
  const chat=chat112(k)&&n>0,idx=Math.floor((n-1)/2),comment=post112(k)&&n>=startComment(k)
  const numeric=post112(k)&&n>=3&&!comment
  return <div key={n}>
   {chat&&n%2===1&&<label>ผู้ส่ง {idx+1}<select value={+t.sides[idx]} onChange={e=>update({sides:t.sides.map((x,j)=>j===idx?!!+e.target.value:x)})}><option value={0}>ซ้าย · คู่สนทนา</option><option value={1}>ขวา · เจ้าของเครื่อง</option></select></label>}
   <label>{label}<input type={numeric?'number':'text'} min={numeric?0:undefined} maxLength={220} value={v[n]} onChange={e=>value(n,e.target.value)}/></label>
   {chat&&n%2===0&&<div className="tools108">{['อ่านแล้ว','ยังไม่อ่าน'].map(status=><button key={status} type="button" onClick={()=>value(n,v[n].split(' · ')[0]+' · '+status)}>{status}</button>)}{t.sides.length>1&&<button type="button" onClick={()=>removePair(n-1)}>ลบข้อความ {idx+1}</button>}</div>}
   {comment&&(n-startComment(k))%2===1&&<button type="button" onClick={()=>removePair(n-1)}>ลบคอมเมนต์</button>}
  </div>
 })}
 {chat112(k)&&<button type="button" disabled={v.length>=9} onClick={()=>update({sides:[...t.sides,!t.sides.at(-1)],values:[...v,'—','21:45 · ยังไม่อ่าน']})}>＋ ข้อความ ({t.sides.length}/4)</button>}
 {post112(k)&&<button type="button" disabled={v.length+2>9} onClick={()=>update({values:[...v,'ชื่อผู้ใช้','—']})}>＋ คอมเมนต์ ({(v.length-startComment(k))/2}/2)</button>}
 </fieldset>
 <small>รูปยึดตามที่ตั้งไว้ บอทอัปเดตเฉพาะข้อมูลข้อความและตัวเลข กดปิดโหมดเพื่อกลับไปดูรายการ V111</small>
 </>}
 </section>
}
