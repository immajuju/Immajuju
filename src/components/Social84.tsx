import React,{useState} from 'react';
import {frames84,sections84,defaults84,type Social84} from '../utils/social84';
import type {Asset} from '../utils/assets80';
import {validImage} from '../utils/assets80';
export function SocialPanel({value:s,change,initial,images}:{value:Social84;change:(s:Social84)=>void;initial:boolean;images:Asset[]}){
 const [index,select]=useState(0);
 const visible=frames84.map((_,i)=>i).filter(i=>s.enabled[i<2?i:3]);
 const i=visible.includes(index)?index:visible[0];
 const set=(v:Partial<Social84>)=>change({...s,...v});
 const photo=(url:string,label?:string)=>set({photos:s.photos.map((x,k)=>i===k?url:x),labels:s.labels.map((x,k)=>i===k?label??x:x)});
 return <details className="social84" open={initial}>
 <summary>♡ Social Room · {s.enabled.filter(Boolean).length}/4</summary>
 <div className="m81-list">{sections84.map((name,j)=><button className="btn-glass" key={name} aria-pressed={s.enabled[j]} onClick={()=>set({enabled:s.enabled.map((x,k)=>k===j?!x:x)})}>{s.enabled[j]?'✓ ':'＋ '}{name}</button>)}</div>
 {s.enabled.some(Boolean)&&<>
 <label>ชื่อบัญชีจำลอง<input className="field" maxLength={30} placeholder="my.diary" value={s.handle} onChange={e=>set({handle:e.target.value})}/></label>
 <label>การอัปเดต<select className="field" value={s.live?'fresh':'story'} onChange={e=>set({live:e.target.value==='fresh'})}>
 <option value="story">คงโพสต์จนมีการลงใหม่ในเรื่อง</option><option value="fresh">จำลองฟีดใหม่ทุกเทิร์น</option></select></label>
 <small>ความคิดเห็นและความรู้สึกในอัลบั้มเปลี่ยนทุกเทิร์น รูปคงที่ตามที่เลือก</small>
 {i!==undefined&&<>
 <div className="m81-list">{visible.map(k=><button key={k} className="btn-glass" aria-pressed={i===k} onClick={()=>select(k)}>{frames84[k]}</button>)}</div>
 <div className="social84-photo">
 {validImage(s.photos[i])&&<img src={s.photos[i]} alt={s.labels[i]} referrerPolicy="no-referrer"/>}
 <label>{frames84[i]} · รูปจากคลัง
 <select className="field" value={images.some(x=>x.url===s.photos[i])?s.photos[i]:''} onChange={e=>photo(e.target.value,images.find(x=>x.url===e.target.value)?.label??defaults84[i])}>
 <option value="">การ์ดข้อความ / URL เอง</option>{images.map((a,k)=><option key={k} value={a.url}>{a.label}</option>)}</select></label>
 </div>
 <small>เลือกชุดบอทใน “เจ้าของห้อง” เพื่อใช้คลังภาพ เปลี่ยนชุดจะล้างรูปที่เลือกไว้</small>
 <label>URL ภาพสาธารณะ<input type="url" className="field" maxLength={2048} value={s.photos[i]} placeholder="https://…" onChange={e=>photo(e.target.value.trim())}/></label>
 <label>คำอธิบายให้บอทเขียนได้ตรงภาพ<input className="field" maxLength={80} value={s.labels[i]} onChange={e=>set({labels:s.labels.map((v,k)=>i===k?e.target.value:v)})}/></label>
 <small>ลิงก์ของหัวข้อที่เปิดจะอยู่ใน JSON ทุกคนที่อ่านแชตกางดูอัลบั้มได้</small>
 </>}
 </>}
 </details>
}
