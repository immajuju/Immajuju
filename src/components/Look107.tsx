import React,{useState} from 'react'
import {themes,layouts} from '../utils/design88'
import {outline,type Look,type Finish} from '../utils/look107'
import {FONTS} from '../data/fonts'
export function Look107({look,update,targets,theme,shape,choose,frame}:{look:Look,update:(a:Look)=>void,targets:[string,string][],theme?:number,shape?:number,choose:(n:number)=>void,frame:(n:number)=>void}){
 const [key,setKey]=useState(''),[query,search]=useState(''),[mode,filter]=useState(0)
 const id=targets.some(([k])=>k===key)?key:targets[0]?.[0]
 const a=look.items?.[id]||{}
 const t=themes[theme??0]
 function patch(change?:Finish){
  const items={...look.items}
  if(change)items[id]={...a,...change}
  else delete items[id]
  update({...look,items})
 }
 const colors=themes.map((v,i)=>({v,i})).filter(({v})=>v[0].toLowerCase().includes(query.trim().toLowerCase())&&(!mode||(+('0x'+v[1].slice(1,3))>128)===(mode===1)))
 return <section className="look107">
 <details><summary>สีและฟอนต์ · 100 ธีม　{theme===undefined?'ตามกล่อง':t[0]}</summary>
 <input placeholder="ค้นหาชื่อธีม" aria-label="ค้นหาธีม" value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="โทนสี" value={mode} onChange={e=>filter(+e.target.value)}><option value={0}>ทุกโทน</option><option value={1}>สว่าง</option><option value={2}>เข้ม</option></select>
 <div className="sw107">{colors.map(({v,i})=><button type="button" key={i} aria-pressed={theme===i} style={{background:v[1],color:v[3]}} onClick={()=>choose(i)}><strong style={{color:v[2]}}>Aa　{theme===i?'✓':''}</strong>{v[0]}</button>)}{!colors.length&&'ไม่พบธีม'}</div></details>
 <details><summary>ทรงกล่อง · 50 แบบ　{layouts[shape??-1]||'ตามกล่อง'}</summary>
 <div className="sw107">{layouts.map((x,i)=><button type="button" key={x} aria-pressed={shape===i} onClick={()=>frame(i)}><i style={{...outline(i,t[2]),background:t[1]}}/>{shape===i?'✓ ':''}{x}</button>)}</div></details>
 {id&&<details open><summary>แต่งเฉพาะชิ้น · {targets.length} รายการ</summary>
 <select aria-label="ชิ้นที่ต้องการแต่ง" value={id} onChange={e=>setKey(e.target.value)}>{targets.map(([k,v])=><option key={k} value={k}>{look.items?.[k]?'✦ ':''}{v}</option>)}</select>
 <div className="fields107">{(['bg','ink','line'] as const).map((k,i)=><label key={k}>{['พื้นหลัง','ตัวอักษร','กรอบและเงา'][i]}<input type="color" value={a[k]||[t[1],t[3],t[2]][i]} onChange={e=>patch({[k]:e.target.value})}/></label>)}
 {(['width','radius','shadow'] as const).map((k,i)=><label key={k}>{['ความหนา','มุมโค้ง','เงา'][i]} · {a[k]??'ตามธีม'}<input type="range" min="0" max={i?32:5} value={a[k]??[1,12,0][i]} onChange={e=>patch({[k]:+e.target.value})}/></label>)}</div>
 <select aria-label="ฟอนต์เฉพาะชิ้น" value={a.font||''} onChange={e=>patch({font:e.target.value||undefined})}><option value="">ใช้ฟอนต์หลัก</option>{FONTS.filter(x=>x.lang!=='en').map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select>
 <label><input type="checkbox" checked={!!a.clear} onChange={e=>patch({clear:e.target.checked})}/> ซ่อนพื้นหลัง</label>　
 <label><input type="checkbox" checked={!!a.hide} onChange={e=>patch({hide:e.target.checked})}/> ซ่อนหัวข้อ</label>
 <button type="button" onClick={()=>patch()}>คืนค่าชิ้นนี้ตามธีม</button></details>}
 <button type="button" onClick={()=>update({...look,items:{}})}>ล้างค่ารายชิ้นทั้งหมด</button></section>
}
