import React from 'react'
import {start114,person114,type Circle114} from '../utils/circle114'
import type {App111} from '../utils/device111'
export function CircleEditor114({app,edit}:{app:App111,edit:(p:Partial<App111>)=>void}){
 const d=app.circle114||{...start114(),enabled:false}
 const patch=(p:Partial<Circle114>)=>edit({circle114:{...d,...p}})
 const check=(label:string,value:boolean,set:(x:boolean)=>void)=><label><input type="checkbox" checked={value} onChange={e=>set(e.target.checked)}/> {label}</label>
 const field=(label:string,value:string,set:(x:string)=>void)=><label>{label}<input type="text" maxLength={240} value={value} onChange={e=>set(e.target.value)}/></label>
 const list=<T extends object,>(title:string,rows:T[],add:T,save:(r:T[])=>void,render:(r:T,set:(p:Partial<T>)=>void,i:number)=>React.ReactNode,locked=(i:number)=>false)=><>
 {rows.map((r,i)=><fieldset key={i}><legend>{title} {i+1}</legend>
 {render(r,p=>save(rows.map((x,j)=>i===j?{...x,...p}:x)),i)}
 <div className="tools108">{title!=='NPC'&&[1,-1].map(n=><button type="button" key={n} disabled={!rows[i+n]} onClick={()=>{const next=rows.slice();next.splice(i+n,0,...next.splice(i,1));save(next)}}>{n===1?'↓ ลง':'↑ ขึ้น'}</button>)}
 <button type="button" disabled={rows.length===1||locked(i)} onClick={()=>save(rows.filter((_,j)=>i!==j))}>ลบ{title}</button></div></fieldset>)}
 <button type="button" disabled={rows.length>=20} onClick={()=>save([...rows,add])}>＋ เพิ่ม{title}</button></>
 const used=(i:number)=>d.messages.some(m=>m.sender===i)
 return <div className="daily113 circle114">
 {check('ใช้ชุด V114',d.enabled,enabled=>patch({enabled}))}
 {d.enabled&&<>
 <small>เลือกอย่างน้อยหนึ่งหน้าจอ ทั้งชุดอยู่ในช่อง AI Chat</small>
 {check('แชต AI',d.ai,ai=>patch({ai}))}
 {check('กรุ๊ปเพื่อน',d.group,group=>patch({group}))}
 {check('เรดาร์ความคิด',d.radar,radar=>patch({radar}))}
 {d.radar&&check('เรดาร์กะพริบ',d.motion,motion=>patch({motion}))}
 <label>ธีม V114<select value={d.theme} onChange={e=>patch({theme:+e.target.value})}><option value="0">มิ้นต์</option><option value="1">กลางคืน</option><option value="2">กุหลาบ</option></select></label>
 <details open><summary>รายชื่อ NPC · {d.people.length}</summary>
 {list('NPC',d.people,person114('เพื่อน '+(d.people.length+1)),people=>{
 const removed=d.people.findIndex(p=>!people.includes(p))
 patch({people,...(people.length<d.people.length?{messages:d.messages.map(m=>({...m,sender:m.sender>removed?m.sender-1:m.sender}))}:{})})
 },(p,set,i)=><>
 {field('ชื่อ NPC',p.name,name=>set({name}))}
 {field('ความสัมพันธ์',p.role,role=>set({role}))}
 {field('น้ำเสียง',p.voice,voice=>set({voice}))}
 {field('สิ่งที่รู้',p.knows,knows=>set({knows}))}
 <label><input type="checkbox" checked={p.member} disabled={used(i)} onChange={e=>set({member:e.target.checked})}/> สมาชิกกลุ่ม</label>
 {used(i)&&<small>เปลี่ยนผู้ส่งในกรุ๊ปก่อนลบหรือถอนสมาชิก</small>}
 {check('อยู่ในเรดาร์',p.near,near=>set({near}))}
 {p.near&&<>{field('ตำแหน่ง',p.place,place=>set({place}))}{field('อารมณ์',p.mood,mood=>set({mood}))}{field('ความคิด',p.thought,thought=>set({thought}))}</>}
 </>,used)}</details>
 {d.ai&&<details><summary>แก้ไขแชต AI</summary>
 {field('ชื่อผู้ช่วย',d.assistant,assistant=>patch({assistant}))}
 {field('บุคลิก AI',d.tone,tone=>patch({tone}))}
 {list('บทสนทนา',d.chats,start114().chats[0],chats=>patch({chats}),(t,set)=><>
 {field('หัวข้อ',t.topic,topic=>set({topic}))}{field('คำถาม',t.ask,ask=>set({ask}))}{field('คำตอบ',t.reply,reply=>set({reply}))}{field('เวลา',t.time,time=>set({time}))}</>)}</details>}
 {d.group&&<details><summary>แก้ไขกรุ๊ปเพื่อน</summary>
 {field('ชื่อกลุ่ม',d.room,room=>patch({room}))}
 {list('ข้อความ',d.messages,{sender:-1,time:'21:45',text:'—',status:'ส่งแล้ว'},messages=>patch({messages}),(t,set)=><>
 <label>ผู้ส่ง<select value={t.sender} onChange={e=>set({sender:+e.target.value})}><option value="-1">เจ้าของเครื่อง</option>{d.people.map((p,i)=>p.member&&<option key={i} value={i}>{p.name}</option>)}</select></label>
 {field('ข้อความ',t.text,text=>set({text}))}{field('เวลา',t.time,time=>set({time}))}{field('สถานะอ่าน',t.status,status=>set({status}))}</>)}</details>}
 </>}
 </div>
}
