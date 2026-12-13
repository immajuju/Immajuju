import React from 'react';
import {demo85,ledger85,type Wallet85,type Tx85} from '../utils/money85';

export function MoneyPanel({value:w,change,initial}:{value:Wallet85;change:(w:Wallet85)=>void;initial:boolean}){
 const patch=(v:Partial<Wallet85>)=>change({...w,...v});
 const edit=(i:number,v:Partial<Tx85>)=>patch({rows:w.rows.map((x,j)=>j===i?{...x,...v}:x)});
 let balance='';
 try{balance=ledger85(w).balance}catch{/* The preview shows validation errors. */}
 return <details className="money85" open={initial}>
 <summary>◈ Money Room · บัญชีสมมติ</summary>
 <label><input type="checkbox" checked={w.enabled} onChange={()=>patch({enabled:!w.enabled})}/> แสดงบัญชีใน Footer</label>
 {w.enabled&&<>
 <small>ใช้ข้อมูลสมมติเท่านั้น ทุกคนที่อ่านแชตเปิดดูได้</small>
 <div className="m81-list"> {!w.rows.length&&<button className="btn-glass" onClick={()=>patch({rows:demo85})}>ใช้ 3 รายการของชา</button>}</div>
 <label>ชื่อบัญชี<input className="field" maxLength={36} value={w.name} onChange={e=>patch({name:e.target.value})}/></label>
 <label>ยอดก่อนทำรายการ (บาท)<input className="field" inputMode="decimal" maxLength={18} value={w.opening} onChange={e=>patch({opening:e.target.value})}/></label>
 <output>ยอดเริ่มโรล　{balance?'฿ '+balance:'—'}</output>
 <p>ประวัติตั้งต้น · {w.rows.length}/3</p>
 <small>กรอกจากเก่าไปใหม่ ระบบคำนวณยอดและเรียงรายการล่าสุดขึ้นก่อนในกล่อง</small>
 {w.rows.map((r,i)=><fieldset key={i}>
 <legend>รายการ {i+1}</legend>
 <div className="m81-list">
 <button className="btn-glass" aria-pressed={r.kind==='in'} onClick={()=>edit(i,{kind:'in'})}>＋ เงินเข้า</button>
 <button className="btn-glass" aria-pressed={r.kind==='out'} onClick={()=>edit(i,{kind:'out'})}>− เงินออก</button>
 <button className="btn-glass" onClick={()=>patch({rows:w.rows.filter((_,j)=>j!==i)})}>ลบ</button>
 </div>
 <label>รายละเอียด<input className="field" maxLength={56} value={r.title} onChange={e=>edit(i,{title:e.target.value})}/></label>
 <div className="emo82-pair"><label>เวลา<input type="time" className="field" value={r.time} onChange={e=>edit(i,{time:e.target.value})}/></label>
 <label>จำนวน (บาท)<input className="field" inputMode="decimal" maxLength={18} value={r.amount} onChange={e=>edit(i,{amount:e.target.value})}/></label></div>
 </fieldset>)}
 <div className="m81-list">
 {w.rows.length<3&&<button className="btn-glass" onClick={()=>patch({rows:[...w.rows,{kind:'in',title:'รับโอน',time:'12:00',amount:''}]})}>＋ เพิ่มรายการ</button>}

 </div>
 <small>หลังนำเข้า Rubii บอทจะอ้างอิงยอดล่าสุดที่เห็นในประวัติ ควรตรวจยอดเมื่อเปลี่ยนฉากหรือสรุปรอบ</small>
 </>}
 </details>
}
