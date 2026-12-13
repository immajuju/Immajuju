import React,{useState} from 'react';
import {advance87,lifeSections,off87,full87,type Life87} from '../utils/life87';
export function LifePanel({value:v,initial,change}:{value:Life87;initial:boolean;change:(v:Life87,index:number)=>void}){
 const [tab,pick]=useState(0),[days,skip]=useState(0),[events,add]=useState(0);
 const i=v.enabled[tab]?tab:v.enabled.indexOf(true),section=lifeSections[i],rows=v.data[i];
 const choose=(enabled:boolean[],next:number)=>{pick(next);change({...v,enabled},next)};
 const update=(data:string[][])=>change({...v,data:v.data.map((x,n)=>n===i?data:x)},i);
 const simulation=advance87(Number(v.data[4][0][1]),Number(v.data[5][0][2]),days,events);
 return <details className="life87" open={initial}>
 <summary>♡ Secret Life · {v.enabled.filter(Boolean).length}/7</summary>
 <small>ติ๊กเพื่อส่งออก แตะชื่อเพื่อแก้ไข ข้อมูลสมมติในเรื่องเท่านั้น ทุกคนที่อ่านแชตเปิดดูได้</small>
 <div className="life87-tabs">{lifeSections.map(({title,icon},j)=><div className="chat86-tab" key={j}>
 <input type="checkbox" aria-label={'เปิด'+title} checked={v.enabled[j]} onChange={()=>{
 const enabled=v.enabled.map((on,k)=>j===k?!on:on);
 choose(enabled,enabled[j]?j:enabled.indexOf(true))}}/>
 <button className="btn-glass" aria-pressed={i===j} onClick={()=>choose(v.enabled.map((x,k)=>k===j||x),j)}>{icon} {title}</button>
 </div>)}</div>
 <button className="btn-glass" onClick={()=>v.enabled.every(Boolean)?choose(off87.enabled,-1):choose(full87.enabled,0)}>{v.enabled.every(Boolean)?'ปิดทั้ง 7 หัวข้อ':'เปิดครบ 7 หัวข้อ'}</button>
 {section&&<>
 <h3>{section.title}</h3><small>{section.rule}</small>
 {rows.map((r,n)=><fieldset key={i+'-'+n}>
 <legend>{rows.length>1?'รายการ '+(n+1):'ค่าเริ่มต้น'}</legend>
 {r.map((x,k)=>{
 const number=(i===4&&k===1)||(i===5&&k>0);
 return <label key={k}>{section.fields[k]}<input className="field" value={x} maxLength={number?6:80} inputMode={number?'numeric':'text'} onChange={e=>update(rows.map((row,j)=>j!==n?row:row.map((a,b)=>b===k?e.target.value:a)))}/></label>
 })}
 {rows.length>1&&<button className="btn-glass" onClick={()=>update(rows.filter((_,k)=>n!==k))}>ลบรายการนี้</button>}
 </fieldset>)}
 {rows.length<section.rows.length&&<button className="btn-glass" onClick={()=>update([...rows,section.fields.map(()=> '—')])}>＋ เพิ่มรายการ</button>}
 {(i===4||i===5)&&<div className="life87-sim">
 <b>ลองข้ามวัน · ไม่เปลี่ยนไฟล์ส่งออก</b>
 <label>ผ่านไป {days} วัน<input type="range" min="0" max="365" value={days} onChange={e=>skip(+e.target.value)}/></label>
 {v.enabled[4]&&<label>เกิดเพิ่มในวันปลายทาง {events} ครั้ง<input type="range" min="0" max="50" value={events} onChange={e=>add(+e.target.value)}/></label>}
 {v.enabled[4]&&<p>{v.data[4][0][0]} · {Number.isFinite(simulation.count)?simulation.count:'—'} {v.data[4][0][2]}</p>}
 {v.enabled[5]&&<p>{v.data[5][0][0]} · เหลือ {Number.isFinite(simulation.left)?simulation.left:'—'} วัน</p>}
 <button className="btn-glass" onClick={()=>{skip(0);add(0)}}>เริ่มจำลองใหม่</button>
 </div>}
 </>}
 </details>
}
