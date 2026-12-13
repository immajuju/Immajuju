import React from 'react';
import {apps83,full83,off83,type Phone83} from '../utils/phone83';
export function PhonePanel({phone,change,initial}:{phone:Phone83;change:(p:Phone83)=>void;initial:boolean}){
 return <details className="phone83" open={initial}>
 <summary>📱 Phone Room · {phone.ids.length}/4 แอป</summary>
 <small>แตะเลือกแอป แล้วแตะชื่อในพรีวิวเพื่อเปิดอ่าน</small>
 <div className="m81-list">{apps83.map(a=>{
  const on=phone.ids.includes(a.id);
  return <button className="btn-glass" key={a.id} aria-pressed={on} onClick={()=>change({...phone,ids:on?phone.ids.filter(id=>id!==a.id):[...phone.ids,a.id]})}>{on?'✓ ':''}{a.icon} {a.name}</button>
 })}</div>
 <button className="btn-glass" onClick={()=>change({...phone,ids:phone.ids.length===4?off83.ids:full83.ids})}>{phone.ids.length===4?'ปิดทุกแอป':'เลือกครบ 4 แอป'}</button>
 {!!phone.ids.length&&<>
 <label>ข้อมูลในมือถือ<select className="field" value={phone.live?'wish':'history'} onChange={e=>change({...phone,live:e.target.value==='wish'})}>
 <option value="history">ประวัติจริงในเรื่อง</option><option value="wish">จินตนาการตามฉาก</option></select></label>
 <small>{phone.live?'บอทจำลองสิ่งที่อยากทำในแต่ละฉาก โดยไม่มีการส่งข้อความจริง':'บอทคงข้อมูลเดิมจนมีการใช้มือถือในเรื่อง ถ้ายังไม่มีข้อมูลให้ใส่ —'}</small>
 <p>ทุกคนที่อ่านแชตสามารถกางดูได้ ข้อมูลทั้งหมดเป็นส่วนหนึ่งของเรื่อง</p>
 </>}
 </details>
}
