import React,{useState} from 'react'
import {build110,bundles110,counted110,groups110,inventory110,modes110,move110,type Entry110,type Info110} from '../utils/search110'
export function Search110({rows,set,prefix}:{rows:Entry110[],set:(v:Entry110[])=>void,prefix:string}){
 const [nextValue,changeValue]=useState(''),[nextNote,changeNote]=useState('')
 const [active,pick]=useState(''),[kind,filter]=useState(0),[delta,adjust]=useState('0'),[place,locate]=useState(''),[event,why]=useState(''),[message,tell]=useState('')
 const r=rows.find(x=>x.id===active)||rows[0],i=rows.indexOf(r),x=r?.info110
 const choose=(id:string)=>{pick(id);changeValue('');changeNote('');tell('');adjust('0');locate('');why('')}
 const patch=(v:Partial<Entry110>)=>set(rows.map(t=>t===r?{...t,...v}:t))
 const change=(v:Partial<Info110>)=>patch({info110:{...x,...v}})
 function add(list:Entry110[],copy=false){
  const next=rows.slice()
  for(const base of list){
   if(!copy&&next.some(t=>t.id===base.id))continue
   let id=base.id.split('_')[0],shortKey=id
   if(copy||next.some(t=>t.id===id)){
    let n=1;while(next.some(t=>t.id===id+'_copy'+n))n++
    shortKey=id+'c'+n;id+='_copy'+n
   }
   const expanded106=next.find(t=>t.section===base.section)?.expanded106
   next.push({...base,id,shortKey,expanded106:expanded106??!!base.expanded106})
  }
  set(next);choose(next[rows.length]?.id||list[0].id)
 }
 function reorder(j:number){
  const next=rows.slice();next.splice(j,0,...next.splice(i,1));set(next);pick(r.id)
 }
 let preview='',error='',prompt=''
 if(r)try{const built=build110(r,prefix,'#885566');preview=built.sampleLine;prompt=built.regexRule!.purpose}catch(e){error=(e as Error).message}
 function apply(){
  try{
   if(!/^[+-]?\d{1,4}$/.test(delta))throw Error('ใช้จำนวนเต็ม เช่น -1 หรือ 2')
   const t=move110({...r,sampleValue:nextValue||r.sampleValue,info110:{...x,note:nextNote||x.note}},counted110(r)?+delta:0,place||x.place,event)
   patch(t);choose(r.id);tell('ปรับค่าตัวอย่างแล้ว')
  }catch(e){tell((e as Error).message)}
 }
 return <details className="alb108 search110"><summary>🔎 V110 · ค้นตัวและพื้นที่ส่วนตัว · {rows.length} ชิ้น</summary>
 <small>เลือกชุดเพื่อเพิ่มเฉพาะรายการที่ยังไม่มี หรือเพิ่มทีละชิ้นจากคลัง 30 แบบ</small>
 <div className="tools108">{bundles110.map(b=><button type="button" key={b.name} onClick={()=>add(b.ids.map(n=>inventory110[n]))}>{b.name}</button>)}</div>
 <select aria-label="หมวดค้นตัว" value={kind} onChange={e=>filter(+e.target.value)}>{groups110.map((name,n)=><option value={n} key={name}>{name}</option>)}</select>
 <div className="tools108">{inventory110.filter(v=>v.info110.kind===kind).map(t=><button key={t.id} type="button" onClick={()=>add([t])}>{rows.some(q=>q.id===t.id)?'✓ ':'＋ '}{t.emoji} {t.label}</button>)}</div>
 {r&&<>
 <select aria-label="รายการที่ค้น" value={r.id} onChange={e=>choose(e.target.value)}>{rows.map((t,n)=><option key={t.id} value={t.id}>{n+1} · {t.emoji} {t.label} · {t.sampleValue}</option>)}</select>
 <div className="tools108"><button type="button" disabled={!i} onClick={()=>reorder(i-1)}>↑ เลื่อนขึ้น</button><button type="button" disabled={i===rows.length-1} onClick={()=>reorder(i+1)}>↓ เลื่อนลง</button><button type="button" onClick={()=>add([r],true)}>ทำสำเนา</button><button type="button" onClick={()=>{set(rows.filter(t=>t!==r));choose('')}}>เอาออก</button></div>
 <fieldset><legend>{r.emoji} {r.label}</legend>
 <div className="pair110"><label>ไอคอน<input type="text" maxLength={12} value={r.emoji} onChange={e=>patch({emoji:e.target.value})}/></label>
 <label>หัวข้อ<input type="text" maxLength={40} value={r.label} onChange={e=>patch({label:e.target.value})}/></label></div>
 <label>รายละเอียดปัจจุบัน<input type="text" maxLength={140} value={r.sampleValue} onChange={e=>patch({sampleValue:e.target.value})}/></label>
 {counted110(r)&&<label>จำนวนคงเหลือ<input type="number" min="0" max="9999" value={x.count} onChange={e=>change({count:e.target.value})}/></label>}
 <label>ตำแหน่ง<input type="text" maxLength={90} value={x.place} onChange={e=>change({place:e.target.value})}/></label>
 <label>สภาพหรือรายละเอียดเสริม<input type="text" maxLength={120} value={x.note} onChange={e=>change({note:e.target.value})}/></label>
 <label>เหตุล่าสุด<input type="text" maxLength={120} value={x.event} onChange={e=>change({event:e.target.value})}/></label>
 <label>หมวดพับ · เว้นว่างเพื่อแสดงทันที<input type="text" maxLength={40} value={r.section||''} onChange={e=>patch({section:e.target.value,expanded106:!!rows.find(t=>t.section===e.target.value)?.expanded106})}/></label>
 {!!r.section?.trim()&&<label><input type="checkbox" checked={!!r.expanded106} onChange={e=>set(rows.map(t=>t.section?.trim()===r.section?.trim()?{...t,expanded106:e.target.checked}:t))}/> กางหมวดนี้เมื่อเริ่มอ่าน</label>}
 <label>หน้าตา<select value={x.view} onChange={e=>change({view:e.target.value as Info110['view']})}><option value="card">การ์ด</option><option value="row">แถวเรียบ</option><option value="fold">แตะดูรายชิ้น</option></select></label>
 <label><input type="checkbox" checked={x.secret} onChange={e=>change({secret:e.target.checked})}/> ความลับสำหรับผู้อ่าน</label>
 <small>กำกับการรับรู้ของตัวละครในเรื่อง ผู้อ่านยังเปิดดูได้</small>
 <label>อัปเดต<select value={x.mode} onChange={e=>change({mode:+e.target.value})}>{modes110.map((v,n)=><option key={v} value={n}>{v}</option>)}</select></label>
 <label>กฎเฉพาะชิ้น<input type="text" maxLength={240} value={x.instruction} placeholder="เช่น เปลี่ยนเมื่อกลับถึงห้องเท่านั้น" onChange={e=>change({instruction:e.target.value})}/></label>
 </fieldset>
 {error?<p role="alert">{error}</p>:<code>{preview}</code>}
 <details><summary>ดูพรอมต์รายชิ้น</summary><small>{prompt||error}</small></details>
 <details><summary>{counted110(r)?'ลองใช้ รับ หรือย้ายของ':x.kind===0?'ลองเปลี่ยนชุด':'ลองเปลี่ยนท่าทางหรือสภาพ'}</summary>
 <small>เว้นช่องที่ต้องการคงเดิม ปุ่มด้านล่างจะปรับค่าตัวอย่างของชิ้นนี้</small>
 {!counted110(r)&&<label>รายละเอียดใหม่<input type="text" value={nextValue} placeholder={r.sampleValue} maxLength={140} onChange={e=>changeValue(e.target.value)}/></label>}
 <label>สภาพใหม่<input type="text" value={nextNote} placeholder={x.note} maxLength={120} onChange={e=>changeNote(e.target.value)}/></label>
 {counted110(r)&&
 <label>เปลี่ยนจำนวน · ย้ายอย่างเดียวใส่ 0<input type="number" value={delta} onChange={e=>adjust(e.target.value)}/></label>}
 <label>ย้ายไป<input type="text" value={place} placeholder={x.place} onChange={e=>locate(e.target.value)}/></label>
 <label>เหตุการณ์<input type="text" value={event} onChange={e=>why(e.target.value)}/></label>
 <button type="button" onClick={apply}>ใช้กับตัวอย่าง</button><small role="status">{message}</small></details>
 </>}
 </details>
}
