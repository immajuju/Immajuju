import React,{useState} from 'react'
import {newAlbum,blank108,drawable,checkBook,ready108,type Book,type Album,type Mood} from '../utils/album108'
export function Album108({book=blank108,set,owner,prefix,targets,images=[],ruleCount}:{ruleCount?:number,book?:Book,set:(v:Book)=>void,owner:string,prefix:string,targets:[string,string][],images?:{url:string,label:string}[]}){
 const [failed,mark]=useState<string[]>([])
 const [current,pick]=useState(''),[selected,select]=useState(0),[msg,tell]=useState('')
 const {albums}=book,b=albums.find(x=>x.key===current)||albums[0]
 const index=b?.rows[selected]?selected:0,row=b?.rows[index]
 const total=albums.filter(x=>x.on).reduce((n,x)=>n+x.rows.filter(r=>r.on&&drawable(r.url)).length,0)
 function update(change:Partial<Album>){set({...book,albums:albums.map(x=>x===b?{...x,...change}:x)})}
 function patch(change:Partial<Mood>){update({rows:b.rows.map((r,i)=>i===index?{...r,...change}:r),preview:change.code??row.code})}
 function add(){
  const next={...newAlbum(albums.length?'':owner,albums),side:albums[0]?.side||'left' as const}
  pick(next.key);select(0);set({...book,albums:[...albums,next]})
 }
 function save(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({format:'immajuju-albums108',book},null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='Emotion108.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 async function load(file:File){
  try{
   const data=JSON.parse(await file.text())
   if(data.format!=='immajuju-albums108')throw Error()
   checkBook(data.book)
   if(albums.length&&!confirm('แทนที่คลังอารมณ์ปัจจุบันด้วยไฟล์นี้?'))return
   set(data.book);pick('');select(0);tell('เปิดคลังแล้ว')
  }catch{tell('เปิดไม่ได้ กรุณาใช้ไฟล์คลังอารมณ์ V108')}
 }
 let error=''
 try{albums.filter(x=>x.on).forEach(ready108)}catch(e){error=(e as Error).message}
 return <details className="alb108"><summary>♡ จิบิและคลังอารมณ์ · {albums.filter(x=>x.on).length} ตัวละคร · {total} Regex</summary>
 <div className="tools108">
 <button type="button" onClick={add}>＋ เพิ่มตัวละคร</button>
 <button type="button" disabled={!albums.length} onClick={save}>บันทึกคลัง</button>
 <label>เปิดไฟล์คลัง<input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)load(f);e.target.value=''}}/></label>
 </div>
 <small role="status">{msg}</small>
 {total>0&&!error&&<small>จิบิ {total} กฎ {ruleCount!==undefined?' · รวมทั้งกล่อง '+ruleCount+' Regex':''}</small>}
 {albums.some(x=>x.on&&x.rows.some(r=>r.on&&failed.includes(r.url)))&&<p role="alert">โหลดภาพบางรูปไม่ได้ในพรีวิว ตรวจลิงก์และสิทธิ์เปิดดูรูปก่อนใช้ใน Rubii</p>}
 {b&&<>
 <select aria-label="อัลบั้มตัวละคร" value={b.key} onChange={e=>{pick(e.target.value);select(0)}}>{albums.map(x=><option key={x.key} value={x.key}>{x.on?'✓ ':''}{x.name} · {x.key}</option>)}</select>
 <label>เจ้าของภาพ<input type="text" maxLength={48} value={b.name} onChange={e=>update({name:e.target.value})}/></label>
 <label><input type="checkbox" checked={b.on} onChange={e=>update({on:e.target.checked})}/> แสดงในกล่อง</label>　
 <label><input type="checkbox" checked={b.caption} onChange={e=>update({caption:e.target.checked})}/> ชื่อและอารมณ์</label>
 <div className="moods108">{b.rows.map((r,i)=><button key={i} type="button" aria-pressed={i===index} onClick={()=>{select(i);update({preview:r.code})}}>
 {drawable(r.url)?<img onError={()=>mark(v=>v.includes(r.url)?v:[...v,r.url])} onLoad={()=>mark(v=>v.includes(r.url)?v.filter(u=>u!==r.url):v)} loading="lazy"  referrerPolicy="no-referrer" src={r.url} alt={r.label}/>:<span>{r.code||'＋'}</span>}{r.on&&r.url?'✓ ':''}{r.label}</button>)}
 <button type="button" onClick={()=>{select(b.rows.length);update({rows:[...b.rows,{code:'',label:'อารมณ์ใหม่',url:'',on:true}]})}}>＋ เพิ่มอารมณ์</button></div>
 {row&&<fieldset><legend>{row.label} · แก้ไขภาพ</legend>
 <label>ชื่ออารมณ์<input type="text" value={row.label} maxLength={40} onChange={e=>patch({label:e.target.value})}/></label>
 <label>รหัส a–z, 0–9, _<input type="text" autoCapitalize="none" maxLength={24} value={row.code} onChange={e=>patch({code:e.target.value.toLowerCase()})}/></label>
 {images.length>0&&<select aria-label="ภาพจากคลัง" value="" onChange={e=>patch({url:e.target.value})}><option value="">เลือกภาพจากคลังตัวละคร</option>{images.map((x,i)=><option key={i} value={x.url}>{x.label}</option>)}</select>}
 <label>ลิงก์รูป HTTPS<input type="url" value={row.url} placeholder="https://…" onChange={e=>patch({url:e.target.value.trim()})}/></label>
 <label><input type="checkbox" checked={row.on} onChange={e=>patch({on:e.target.checked})}/> ใช้รูปนี้</label>　
 <button type="button" onClick={()=>patch({url:''})}>เอารูปออก</button>
 {index>=12&&<button type="button" onClick={()=>{update({rows:b.rows.filter((_,i)=>i!==index)});select(0)}}>ลบอารมณ์</button>}
 {row.url&&row.on&&<code>[{prefix}_{b.key}:{b.mode==='short'?row.code:row.url}]</code>}
 </fieldset>}
 <label>ขนาด {b.size} พิกเซล<input type="range" min={40} max={160} value={b.size} onChange={e=>update({size:+e.target.value})}/></label>
 <select aria-label="โหมดจิบิ" value={b.mode} onChange={e=>update({mode:e.target.value as Album['mode']})}><option value="short">รหัสสั้น · ทดลอง</option><option value="url">URL เต็ม · เฉพาะภาพในคลัง</option></select>
 <label>จับคู่ภาพทั้งหมดกับ<select value={targets.some(([k])=>k===book.anchor)?book.anchor:''} onChange={e=>set({...book,anchor:e.target.value})}><option value="">อัตโนมัติ · ความคิดหรือชิ้นแรก</option>{targets.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <select aria-label="ตำแหน่งภาพ" value={albums.find(x=>x.on)?.side||b.side} onChange={e=>set({...book,albums:albums.map(x=>({...x,side:e.target.value as Album['side']}))})}><option value="left">ภาพซ้าย</option><option value="right">ภาพขวา</option><option value="top">ภาพด้านบน</option></select>
 <small>แตะรูปเพื่อทดลองอารมณ์ ช่องว่างจะถูกข้าม ใช้ภาพละ 1 Regex ลิงก์รูปจะติดไปในไฟล์ส่งออก โปรดใช้ลิงก์สาธารณะที่เปิดได้โดยไม่ต้องเข้าสู่ระบบ</small>
 <button type="button" onClick={()=>{if(confirm('ลบอัลบั้ม '+b.name+' ออกจากงานนี้?')){set({...book,albums:albums.filter(x=>x!==b)});pick('');select(0)}}}>ลบอัลบั้มนี้</button>
 </>}
 {error&&<p role="alert">{error}</p>}
 </details>
}
