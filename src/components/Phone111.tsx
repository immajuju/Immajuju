import {CircleEditor114} from './Circle114'
import {start114} from '../utils/circle114'
import {DailyEditor113} from './Daily113'
import {kinds113,start113} from '../utils/daily113'
import {choices112,start112} from '../utils/social112'
import {SocialEditor112} from './Social112'
import React,{useState} from 'react'
import {validate111,skins111,apps111,app111,device111,build111,policies111,type Device111,type App111} from '../utils/device111'
const sets=[
 ['ชีวิตประจำวัน','notice','line','calendar','music'],
 ['สายโซเชียล','ig','fb','gallery','line'],
 ['เรื่องส่วนตัว','notes','search','ai','bank','shop']
]
export function Phone111({device:d,on,set,toggle,prefix,id='device',initialOpen=false}:{initialOpen?:boolean;device:Device111;on:boolean;set:(d:Device111)=>void;toggle:(v:boolean)=>void;prefix:string;id?:string}){
 const [message,tell]=useState('')
 function save(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({format:'immajuju-phone111',device:d},null,2)],{type:'application/json'}))
  const link=document.createElement('a')
  link.download='Phone111.device.json';link.href=url;link.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 async function load(file:File){
  try{
   const data=JSON.parse(await file.text())
   if(data.format!=='immajuju-phone111')throw Error()
   validate111(data.device)
   if(!confirm('แทนที่การตั้งค่าเครื่องนี้ด้วย '+data.device.title+' หรือไม่?'))return
   set(data.device);pick('');tell('เปิดไฟล์เครื่องแล้ว')
  }catch{tell('ตรวจไฟล์อีกครั้ง เลือกไฟล์ .device.json ของ Phone Studio')}
 }
 const [current,pick]=useState(''),[drag,hold]=useState('')
 const a=d.apps.find(x=>x.id===current)||d.apps[0],index=d.apps.indexOf(a),def=apps111.find(t=>t[0]===a?.id)
 const patch=(v:Partial<Device111>)=>set({...d,...v})
 const edit=(v:Partial<App111>)=>patch({apps:d.apps.map(t=>t===a?{...t,...v}:t)})
 function install(ids:readonly string[]){
  const add=ids.filter(k=>!d.apps.some(x=>x.id===k))
  patch({apps:[...d.apps,...add.map(app111)]});pick(add[0]||ids[0])
 }
 function move(from:number,to:number){
  if(from<0||to<0||to>=d.apps.length)return
  const apps=d.apps.slice();apps.splice(to,0,...apps.splice(from,1));patch({apps});pick(apps[to].id)
 }
 let count=0,err='',sample='',prompt=''
 try{const out=build111(d,prefix,id);sample=out.sample;prompt=out.prompt;count=out.rules.length}catch(e){err=(e as Error).message}
 return <details className="alb108 phone111" open={initialOpen}><summary>📱 Phone Studio · {on?d.title+' · '+d.apps.length+' แอป':'เพิ่มโทรศัพท์'}</summary>
 <label><input type="checkbox" checked={on} onChange={e=>toggle(e.target.checked)}/> แสดงเครื่องนี้ในกล่อง</label>
 {on&&<>
 <div className="tools108">
 <button type="button" disabled={!!err} onClick={save}>บันทึกไฟล์เครื่อง</button>
 <label>เปิดไฟล์เครื่อง<input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)load(f);e.target.value=''}}/></label>
 </div><small role="status">{message}</small>
 <div className="skins111">{skins111.map(([name,bg,ink,card,accent,radius,border],i)=><button key={name} type="button" aria-pressed={i===d.skin} onClick={()=>patch({skin:i})}><span style={{background:bg,border,borderRadius:radius,color:ink}}><i style={{background:accent}}/><i style={{background:card}}/><i style={{background:card}}/></span>{name}</button>)}</div>
 <label>ชื่อเครื่อง<input type="text" maxLength={48} value={d.title} onChange={e=>patch({title:e.target.value})}/></label>
 <div className="fields111"><label>เวลา<input type="time" value={d.time} onChange={e=>patch({time:e.target.value})}/></label>
 <label>แบตเตอรี่ %<input type="number" min="0" max="100" value={d.battery} onChange={e=>patch({battery:e.target.value})}/></label>
 <label>เครือข่าย<input type="text" maxLength={16} value={d.carrier} onChange={e=>patch({carrier:e.target.value})}/></label></div>
 <label>วอลเปเปอร์ · เว้นว่างเพื่อใช้สีเครื่อง<input type="url" value={d.wall} maxLength={2048} placeholder="https://…" onChange={e=>patch({wall:e.target.value.trim()})}/></label>
 <small>ใช้ลิงก์ภาพสาธารณะ ภาพจะติดไปกับไฟล์ส่งออก</small>
 <div className="fields111"><label>หน้าจอ<select value={d.cols} onChange={e=>patch({cols:+e.target.value})}><option value="1">รายการ</option><option value="2">2 คอลัมน์</option><option value="3">3 คอลัมน์</option></select></label>
 <label>แหล่งข้อมูล<select value={+d.live} onChange={e=>patch({live:!!+e.target.value})}><option value="0">ประวัติในเรื่อง</option><option value="1">จินตนาการ</option></select></label></div>
 <label><input type="checkbox" checked={d.fold} onChange={e=>patch({fold:e.target.checked})}/> พับเครื่องได้</label>　
 {d.fold&&<label><input type="checkbox" checked={d.open} onChange={e=>patch({open:e.target.checked})}/> กางเครื่องเริ่มต้น</label>}
 <details open><summary>ติดตั้งแอป · {d.apps.length}/12</summary>
 <small>กดชุดเพื่อเพิ่มแอปที่ยังไม่มี แตะชื่อแอปเพื่อเลือกแก้ไข</small>
 <div className="tools108">{sets.map(([label,...ids])=><button type="button" key={label} onClick={()=>install(ids)}>＋ {label}</button>)}<button type="button" onClick={()=>install(apps111.map(x=>x[0]))}>ติดตั้งครบ 12</button></div>
 <button type="button" onClick={()=>{
  const next=[...d.apps,...Object.keys(choices112).filter(id=>!d.apps.some(x=>x.id===id)).map(app111)]
  patch({apps:next.map(x=>choices112[x.id]?{...x,social112:{...(x.social112||start112(x)),enabled:true}}:x)})
  pick('line')
 }}>เปิดชุดโซเชียล V112 ทั้ง 4 แอป</button>
 <button type="button" onClick={()=>{
  const next=[...d.apps,...Object.keys(kinds113).filter(id=>!d.apps.some(x=>x.id===id)).map(app111)]
  patch({apps:next.map(x=>kinds113[x.id]?{...x,daily113:{...(x.daily113||start113(x.id)),enabled:true}}:x)})
  pick('bank')
 }}>เปิดชุดชีวิตประจำวัน V113 ทั้ง 7 แอป</button>
 <button type="button" onClick={()=>{
 const next=d.apps.some(x=>x.id==='ai')?d.apps:[...d.apps,app111('ai')]
 patch({apps:next.map(x=>x.id==='ai'?{...x,circle114:{...(x.circle114||start114()),enabled:true}}:x)})
 pick('ai')
 }}>เปิดชุด V114 · AI กรุ๊ปเพื่อน NPC และเรดาร์</button>
 <div className="apps111">{apps111.map(([key,label,icon,color])=><button type="button" key={key} aria-pressed={a?.id===key} onClick={()=>install([key])}><span style={{background:color}}>{icon}</span>{d.apps.some(x=>x.id===key)?'✓ ':'＋ '}{label}</button>)}</div></details>
 {a&&def?<><small>ลำดับแอปในเครื่อง · ลากหรือใช้ลูกศร</small>
 <div className="order111">{d.apps.map((x,j)=><button type="button" draggable key={x.id} aria-pressed={a===x} onDragStart={e=>{hold(x.id);e.dataTransfer.setData('text/plain',x.id)}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();move(d.apps.findIndex(t=>t.id===drag),j);hold('')}} onDragEnd={()=>hold('')} onClick={()=>pick(x.id)}>{j+1} {x.title}</button>)}</div>
 <fieldset><legend>{a.icon} {a.title}</legend>
 <div className="tools108"><button type="button" disabled={!index} onClick={()=>move(index,index-1)}>↑ เลื่อนขึ้น</button><button type="button" disabled={index===d.apps.length-1} onClick={()=>move(index,index+1)}>↓ เลื่อนลง</button><button type="button" onClick={()=>{patch({apps:d.apps.filter(x=>x!==a)});pick('')}}>ถอนแอป</button></div>
 <div className="fields111"><label>ชื่อแอป<input type="text" maxLength={30} value={a.title} onChange={e=>edit({title:e.target.value})}/></label><label>ไอคอน<input type="text" maxLength={6} value={a.icon} onChange={e=>edit({icon:e.target.value})}/></label></div>
 <label><input type="checkbox" checked={a.open} onChange={e=>edit({open:e.target.checked})}/> เปิดแอปเริ่มต้น</label>　
 <label><input type="checkbox" checked={a.compact} onChange={e=>edit({compact:e.target.checked})}/> แบบกระชับ</label>
 {choices112[a.id]&&<SocialEditor112 key={a.id} app={a} edit={edit}/>}
 {kinds113[a.id]&&<DailyEditor113 app={a} edit={edit}/>}
 {a.id==='ai'&&<CircleEditor114 app={a} edit={edit}/>}
 {!a.circle114?.enabled&&!a.daily113?.enabled&&!a.social112?.enabled&&<>{a.rows.map((row,i)=><fieldset key={i}><legend>รายการ {i+1}</legend>{row.map((value,j)=><label key={j}>{def[j+4]}<input type="text" maxLength={160} value={value} onChange={e=>edit({rows:a.rows.map((r,k)=>k!==i?r:r.map((v,l)=>l===j?e.target.value:v))})}/></label>)}
 {a.rows.length>1&&<button type="button" onClick={()=>edit({rows:a.rows.filter((_,k)=>k!==i)})}>ลบรายการ</button>}</fieldset>)}
 <button type="button" disabled={a.rows.length>=3} onClick={()=>edit({rows:[...a.rows,['—','—','—']]})}>＋ เพิ่มรายการ ({a.rows.length}/3)</button>
 </>}
 <label>จังหวะอัปเดต<select value={a.policy} onChange={e=>edit({policy:+e.target.value})}>{policies111.map((name,i)=><option key={name} value={i}>{name}</option>)}</select></label>
 <small>{a.policy===0?def[10]:'ใช้ข้อมูลจากบทบาทสมมติเท่านั้น'}</small>
 <label>คำสั่งเพิ่มเติม<input type="text" maxLength={220} value={a.note} onChange={e=>edit({note:e.target.value})}/></label>
 </fieldset></>:<small>ยังไม่มีแอป เลือกติดตั้งจากคลังด้านบน</small>}
 {err?<p role="alert">{err}</p>:<details><summary>ดูรหัสและพรอมต์ · {count} Regex</summary><code>{sample}</code><small style={{whiteSpace:'pre-wrap'}}>{prompt}</small></details>}
 <small>เครื่องนี้เป็น UI จำลอง ผู้อ่านทุกคนเปิดดูได้</small>
 </>}
 </details>
}
export const first111=device111
