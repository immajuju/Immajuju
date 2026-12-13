import React,{useRef,useState} from 'react';
import {decode,encode,voice,keys,transfer,type Project,type Group} from '../utils/dialogProject';
import type {Voice} from '../utils/dialogStudio';
type Props={p:Project;load:(p:Project)=>void;v:Voice;apply:(v:Voice)=>void;copy?:(g:Group)=>void;locks:Group[];lock:(g:Group[])=>void;pin:()=>void};
const prefix='immajuju.v75.';
export function DialogProjects({p,load,v,apply,copy,locks,lock,pin}:Props){
 const ref=useRef<HTMLDialogElement>(null);
 const [label,set]=useState(''),[items,list]=useState<string[]>([]),[msg,say]=useState('');
 function run(fn:()=>void){try{fn()}catch(e){say('ทำรายการไม่ได้ · '+(e as Error).message)}}
 function refresh(){list(Object.keys(localStorage).filter(k=>k.startsWith(prefix)).sort())}
 function save(style:boolean){
  const n=label.trim()||p.name.trim();
  if(!n)throw Error('ตั้งชื่อก่อนบันทึก');
  const key=prefix+(style?'ลุค · ':'งาน · ')+n;
  if(localStorage.getItem(key)&&!confirm('บันทึกทับ '+n+'?'))return;
  localStorage.setItem(key,style?JSON.stringify(v):encode(p));refresh();say('บันทึก '+n+' แล้ว');
 }
 function close(){ref.current?.close()}
 function open(s:string){const project=decode(s);load(project);set('');close()}
 function download(){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([encode(p)],{type:'application/json'}));
  a.download=(label.trim()||p.name||'NPC').replace(/[^ก-๙a-zA-Z0-9_-]/g,'_')+'.project.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 return <><button className="btn-glass sm" onClick={()=>{say('');ref.current?.showModal();run(refresh)}}>โปรเจกต์</button>
 <dialog className="jp75" ref={ref} aria-label="โปรเจกต์บทพูด"><div className="jd-form">
 <div className="jd-mode-line"><b>โปรเจกต์ · V75</b><button onClick={close}>ปิด ×</button></div>
 <small>เก็บทั้งฉาก Char / User และ NPC {p.cast.people.length} คน รวมชื่อสำรอง รูปผ่านลิงก์ อารมณ์ และข้อความทดลอง</small>
 <input className="field" aria-label="ชื่อที่บันทึก" placeholder={p.name||'ตั้งชื่อ'} value={label} maxLength={80} onChange={e=>set(e.target.value)}/>
 <div className="jd-two"><button className="jelly sm" onClick={()=>run(()=>save(false))}>เซฟโปรเจกต์</button><button className="btn-glass sm" onClick={()=>run(download)}>ดาวน์โหลดสำรอง</button></div>
 <small>เซฟในเบราว์เซอร์นี้เท่านั้น ย้ายเครื่องด้วย .project.json หากใช้ใน Rubii ให้ไปแท็บรับโค้ด</small>
 <label>เปิดไฟล์โปรเจกต์<input type="file" accept=".json" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{const s=await f.text();open(s)}catch(err){say((err as Error).message)}
 }}/></label>
 <strong role="status">{msg}</strong>
 {items.map(k=><div key={k} className="jd-mode-line"><button onClick={()=>run(()=>{
 const s=localStorage.getItem(k);if(!s)throw Error('ไม่พบข้อมูล');
 if(k.startsWith(prefix+'ลุค')){const from=voice(JSON.parse(s));apply({...transfer(v,from,keys),emotions:from.emotions});close()}else open(s)
 })}>เปิด {k.slice(prefix.length)}</button><button onClick={()=>run(()=>{if(confirm('ลบ '+k.slice(prefix.length)+'?')){localStorage.removeItem(k);refresh();say('ลบแล้ว')}})}>ลบ</button></div>)}
 <b>ลุคของ {v.speaker}</b>
 <button className="btn-glass sm" onClick={()=>run(()=>save(true))}>เก็บพรีเซ็ตสี ฟอนต์ กรอบ และอารมณ์</button>
 {copy&&<><small>คัดลอกจากคนนี้ไปอีกฝั่งในประเภทเดียวกัน</small>
 <div className="jd-pills">{keys.map(g=><button key={g} onClick={()=>{copy(g);close()}}>ส่ง{g}</button>)}</div></>}
 <small>ล็อกตอนสุ่มธีมคู่ Char / User</small><div className="jd-pills">{keys.map(g=><button key={g} aria-pressed={locks.includes(g)} onClick={()=>lock(locks.includes(g)?locks.filter(x=>x!==g):[...locks,g])}>{locks.includes(g)?'🔒 ':''}{g}</button>)}</div>
 <button className="btn-glass sm" onClick={()=>{pin();close()}}>จำภาพตอนนี้ไว้เทียบก่อน–หลัง</button>
 </div></dialog></>
}
