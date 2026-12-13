import React from 'react';
import {labels,fields,presets,rule,modes79,sample,type Profile,type Rule} from '../utils/profile79';
import type {Settings} from '../utils/masterPrompt';
export function Character79({s,patch}:{s:Settings;patch:(v:Partial<Settings>)=>void}){
 const profile=s.profile||{},rules=s.rules||[];
 function add(r:Rule){
  let title=r.title,n=2;
  while(rules.some(o=>o.title===title))title=r.title+' '+n++;
  patch({rules:[...rules,{...r,title}]});
 }
 return <div className="jc79">
  <details><summary>🎭 โปรไฟล์ · {profile.name||'ตัวละครหลัก'}</summary>
   <button type="button" className="btn-glass sm" onClick={()=>patch({profile:{...sample,...Object.fromEntries(Object.entries(profile).filter(([,v])=>v?.trim()))}})}>เติมตัวอย่างชาเฉพาะช่องว่าง</button>
   <div className="jc79-fields">{(Object.keys(labels) as (keyof Profile)[]).map(k=>
    <label key={k}>{labels[k]}<textarea rows={['self','address','name','full'].includes(k)?1:2} className="field" maxLength={400} value={profile[k]||''} onChange={e=>patch({profile:{...profile,[k]:e.target.value}})}/></label>)}</div>
   <small>ชื่อใช้กำกับพรอมต์ ป้ายชื่อและรูปให้แก้ในตู้บทพูด</small>
  </details>
  <details><summary>🧷 กฎความต่อเนื่อง · เปิด {rules.filter(r=>r.on).length} รายการ</summary>
   <small>เพิ่มกฎให้ AI ติดตามตามบริบท ตั้งชื่อให้ตรงกับช่องที่มีอยู่ ระบบไม่สร้างเกจใหม่</small>
   <div className="jc79-fields">{presets.map(r=><button type="button" className="btn-glass sm" key={r.title} onClick={()=>add(r)}>＋ {r.title}</button>)}
    <button type="button" className="btn-glass sm" onClick={()=>add(rule())}>＋ ตั้งเอง</button></div>
   {rules.map((r,i)=>{
     const edit=(d:Partial<Rule>)=>patch({rules:rules.map((x,j)=>i===j?{...x,...d}:x)});
     const numeric=r.mode<4||r.mode===6;
     return <details key={i}><summary>{r.on?'●':'○'} {r.title||'ยังไม่มีชื่อ'} · {modes79[r.mode]}</summary>
      <label><input type="checkbox" checked={r.on} onChange={e=>edit({on:e.target.checked})}/> รวมในพรอมต์</label>
      <label>วิธีอัปเดต<select className="field" value={r.mode} onChange={e=>edit({mode:+e.target.value})}>{modes79.map((m,j)=><option key={m} value={j}>{m}</option>)}</select></label>
      <div className="jc79-fields">{(Object.keys(fields) as (keyof typeof fields)[]).map(k=>{
       if((k==='min'||k==='max')&&!numeric||k==='up'&&![0,1,3].includes(r.mode)||k==='down'&&![0,2].includes(r.mode))return null;
       const num=numeric&&['start','min','max','up','down'].includes(k);
       return <label key={k}>{fields[k]}{['when','reset','missing','scope'].includes(k)?<textarea className="field" rows={2} maxLength={400} value={r[k]} onChange={e=>edit({[k]:e.target.value})}/>:<input className="field" inputMode={num?'decimal':'text'} maxLength={100} value={r[k]} onChange={e=>edit({[k]:e.target.value})}/>}</label>
      })}</div>
      <button className="btn-glass sm" type="button" onClick={()=>{if(confirm('ลบกฎ '+r.title+'?'))patch({rules:rules.filter((_,j)=>i!==j)})}}>ลบกฎนี้</button>
     </details>
   })}
  </details>
 </div>
}
