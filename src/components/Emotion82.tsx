import React,{useState} from 'react';
import {bands,gauges82,type Board} from '../utils/emotion82';
import {rule,type Rule} from '../utils/profile79';
import type {Asset} from '../utils/assets80';
export function Emotion82({b,change,images}:{b:Board;change:(v:Board)=>void;images:Asset[]}){
 const [index,pick]=useState(0);
 const rows=b.gauges,i=Math.min(index,rows.length-1),g=rows[i];
 const patch=(v:Partial<Rule>)=>change({...b,gauges:rows.map((x,j)=>j===i?{...x,...v}:x)});
 function add(x:Rule){
  pick(rows.length);change({...b,gauges:[...rows,x]});
 }
 function remove(){
  const primary=b.primary===i?0:b.primary>i?b.primary-1:b.primary;
  pick(0);change({primary,gauges:rows.filter((_,j)=>j!==i),photos:b.primary===i?['','','']:b.photos});
 }
 const image=(j:number,url:string)=>change({...b,photos:b.photos.map((v,k)=>j===k?url:v)});
 return <details className="emo82" open>
 <summary>♡ เกจอารมณ์ · {rows.length}/6</summary>
 <small>เลือกเกจสำเร็จรูปหรือตั้งชื่อเอง ปรับค่าตั้งต้นเพื่อดูตัวอย่างได้ทันที</small>
 <div className="m81-list">{gauges82.map(x=><button key={x.title} className="btn-glass" disabled={rows.length>=6||rows.some(r=>r.title===x.title)} onClick={()=>add(x)}>＋ {x.title}</button>)}
 <button className="btn-glass" disabled={rows.length>=6} onClick={()=>add(rule('เกจใหม่ '+(rows.length+1)))}>＋ ตั้งเอง</button></div>
 {g&&<>
 <div className="m81-list">{rows.map((x,j)=><button className="btn-glass" key={j} aria-pressed={i===j} onClick={()=>pick(j)}>{b.primary===j?'♡ ':''}{x.title||'เกจ '+(j+1)} · {x.start}</button>)}</div>
 <label>ชื่อเกจ<input className="field" value={g.title} maxLength={32} onChange={e=>patch({title:e.target.value})}/></label>
 <label>ค่าเริ่มต้น · {g.start}%<input type="range" min="0" max="100" value={g.start} onChange={e=>patch({start:e.target.value})}/></label>
 <div className="emo82-pair">{(['up','down'] as const).map(k=><label key={k}>{k==='up'?'เพิ่ม':'ลด'}ไม่เกิน / รอบ<input className="field" type="number" min="0" max="100" inputMode="numeric" value={g[k]} onChange={e=>patch({[k]:e.target.value})}/></label>)}</div>
 <label>เหตุการณ์ที่ทำให้ค่าเปลี่ยน<textarea className="field" rows={2} placeholder="เช่น เพิ่มเมื่อรักษาสัญญา ลดเมื่อผิดนัด" maxLength={240} value={g.when} onChange={e=>patch({when:e.target.value})}/></label>
 <small>พรอมต์ให้บอทอ่านค่าล่าสุดและรักษาค่าเดิมเมื่อไม่มีเหตุ การนับขึ้นอยู่กับประวัติที่บอทเห็น</small>
 <div className="m81-list"><button className="btn-glass" aria-pressed={i===b.primary} onClick={()=>change({...b,primary:i})}>{i===b.primary?'✓ เกจหลัก':'ใช้เกจนี้เปลี่ยนจิบิ'}</button>
 <button className="btn-glass" onClick={remove}>ลบเกจนี้</button></div>
 <details><summary>จิบิตามค่า · {rows[b.primary].title}</summary>
 <small>เลือกชุดใน “เจ้าของห้อง” เพื่อดึงรูปจากคลัง หรือวาง URL โดยตรง ช่วงที่เว้นไว้จะแสดงเฉพาะเกจ รูปที่เลือกจะอยู่ในไฟล์ส่งออก</small>
 {bands.map((name,j)=><div key={name}><label>{name}
 {!!images.length&&<select className="field" aria-label={'คลัง '+name} value={images.some(x=>x.url===b.photos[j])?b.photos[j]:''} onChange={e=>image(j,e.target.value)}><option value="">เลือกรูปจากคลัง</option>{images.map((a,k)=><option key={k} value={a.url}>{a.label}</option>)}</select>}
 <input type="url" className="field" placeholder="https://…" value={b.photos[j]} maxLength={2048} onChange={e=>image(j,e.target.value.trim())}/></label></div>)}
 </details>
 </>}
 </details>
}
