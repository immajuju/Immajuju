import {Assets80} from "./Assets80";
import {Character79} from './Character79';
import React,{useState} from 'react';
import {fx94,levels,settings,type Settings,type master} from '../utils/masterPrompt';
export function MasterPrompt({value,change,report,outfits={}}:{outfits?:Record<string,import("../utils/vaultPack").Outfit>;value?:Settings;change:(s:Settings)=>void;report?:ReturnType<typeof master>}){
 const [feedback,tell]=useState('');
 const s=settings(value);
 const patch=(v:Partial<Settings>)=>{tell('');change({...s,...v})};
 return <details className="ju-master">
  <summary>🎀 Master Prompt 2.0 · {s.level} {report?.warnings.length?' · ตรวจ '+report.warnings.length+' จุด':''}</summary>
  <div className="jm-content">
   <div className="jm-levels">{levels.map(level=><button type="button" key={level} aria-pressed={level===s.level} onClick={()=>patch({level})}>{level}</button>)}</div>
   <small>{['กฎจำเป็นและพรอมต์ต้นฉบับ','เพิ่มความต่อเนื่องและกฎข้อมูล','เพิ่มจำนวนช่องและตัวคั่นจากตัวอย่าง','เพิ่มจำนวนแท็กคู่และรายการตรวจก่อนตอบ'][levels.indexOf(s.level)]}</small>
   <label>ความยาวบทบรรยายรวมบทพูด<select className="field" value={s.budget} onChange={e=>patch({budget:+e.target.value})}>{[0,1200,1800,2400,3000].map(n=><option key={n} value={n}>{n?'ไม่เกิน '+n+' อักขระ':'ใช้คำสั่งเดิม'}</option>)}</select></label>
   {!!report?.sounds&&<>
    <label>ความถี่ Sound FX ทั้งชุด<select className="field" value={s.fx} onChange={e=>patch({fx:e.target.value})}><option value="">ตามชิ้นงาน</option>{fx94.map(v=><option key={v}>{v}</option>)}</select></label>
    <label><input type="checkbox" checked={s.compact} onChange={()=>patch({compact:!s.compact})}/> ย่อกฎเสียงที่ซ้ำกัน · ลด {report.saved} อักขระ</label>
   </>}
   <Character79 s={s} patch={patch}/>
   <Assets80 s={s} patch={patch} outfits={outfits}/>
   <label>กฎเพิ่มเติมของบอท<textarea className="field" rows={2} maxLength={1500} value={s.notes} placeholder="เช่น เล่าผ่านมุมมองตัวละครหลัก" onChange={e=>patch({notes:e.target.value})}/></label>
   {report&&<>
    <small>{report.flow} · พรอมต์ {report.prompt.length.toLocaleString()} อักขระ</small>
    {report.warnings.map(w=><small className="jm-warn" key={w}>⚠ {w}</small>)}
    <textarea className="field" rows={8} readOnly aria-label="Master Prompt" value={report.prompt}/>
    <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(report.prompt);tell('คัดลอกแล้ว')}catch{tell('เลือกข้อความในช่องด้านบนเพื่อคัดลอก')}}}>คัดลอก Master Prompt</button>
    <small role="status">{feedback}</small>
   </>}
   <small>ตรวจจากตัวอย่างที่มีในไฟล์ ตรวจคำเตือนก่อนส่งออก บันทึกชุดเพื่อเก็บการตั้งค่า</small>
  </div>
 </details>
}
