import React from 'react';
import {presets89} from '../utils/studio89';
export function Start89({preset,blank,open}:{preset:(n:number)=>void;blank:()=>void;open:(i:number)=>void}){
 return <div className="start89"><small>FOOTER STUDIO　✧　01</small>
 <h2>อยากรู้จักเขาผ่านอะไร?</h2>
 <p>เลือกบุคลิกเพื่อเริ่มทั้งชุด หรือเปิดหมวดจากเมนูด้านบน แตะ ↶ เพื่อย้อนกลับได้</p>
 <div className="looks89">{presets89.map(({name,hint},i)=><button key={name} onClick={()=>preset(i)}><b>{name}</b><small>{hint}</small></button>)}</div>
 <div className="m81-list"><button className="btn-glass" onClick={()=>open(1)}>ตั้งชื่อและรูป</button><button className="btn-glass" onClick={()=>open(9)}>ธีมและสูตรที่บันทึก</button>
 <button className="btn-glass" onClick={blank}>เริ่มใหม่</button></div>
 <small>ร่างล่าสุดเก็บในเบราว์เซอร์นี้ รวมช่องที่ปิดไว้ บันทึกสูตรแยกก่อนเริ่มงานอื่นเพื่อเก็บหลายฉบับ</small></div>
}
