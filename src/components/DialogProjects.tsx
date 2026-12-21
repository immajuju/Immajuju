import {useProjects} from './useProjects';
import {entry,backup,inspect,type Entry} from '../utils/projectShelf';
import React,{useRef,useState} from 'react';
import {decode,encode,voice,keys,transfer,type Project,type Group} from '../utils/dialogProject';
import type {Voice} from '../utils/dialogStudio';
type Props={uid?:string|null;p:Project;load:(p:Project)=>void;v:Voice;apply:(v:Voice)=>void;copy?:(g:Group)=>void;locks:Group[];lock:(g:Group[])=>void;pin:()=>void};
const prefix='immajuju.v75.';
export function DialogProjects({uid,p,load,v,apply,copy,locks,lock,pin}:Props){
 const ref=useRef<HTMLDialogElement>(null);
 const [label,set]=useState(''),[items,list]=useState<string[]>([]),[msg,say]=useState('');
 function run(fn:()=>void){try{fn()}catch(e){say('ทำรายการไม่ได้ · '+(e as Error).message)}}
 function refresh(){list(Object.keys(localStorage).filter(k=>k.startsWith(prefix)).sort())}
 const {rows,save:store,status,retry,draft}=useProjects(p,uid);
 const [visible,display]=useState(false);
 const [folder,group]=useState(''),[filter,view]=useState('*'),[trash,bin]=useState(false);
 const sorted=Object.entries(rows).filter(([,x])=>!x.kind.endsWith("กล่อง")).sort((a,b)=>b[1].at-a[1].at);
 const recover=sorted.find(([k,x])=>x.kind==='ร่าง'&&!x.trash&&k!==draft);
 function save(style:boolean){
  const n=label.trim()||p.name.trim(),f=folder.trim(),kind=style?'ลุค':'งาน';
  if(!n)throw Error('ตั้งชื่อก่อนบันทึก');
  const old=sorted.find(([,x])=>!x.trash&&x.title===n&&x.folder===f&&x.kind===kind);
  if(old&&!confirm('บันทึกทับ '+n+'?'))return;
  store(entry(kind,n,f,style?JSON.stringify(v):encode(p)),old?.[0]);say('บันทึก '+n+' แล้ว');bin(false);view('*');
 }
 function restore(x:Entry){
  if(x.kind==='ลุค'){const from=voice(JSON.parse(x.data));apply({...transfer(v,from,keys),emotions:from.emotions});close()}
  else{open(x.data);set(x.title);group(x.folder)}
 }
 function close(){ref.current?.close()}
 function open(s:string){const project=decode(s);load(project);set('');close()}
 function download(file=backup(p,label.trim()||p.name)){
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 async function share(){
  try{
   const file=backup(p,label.trim()||p.name);
   if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:file.name});
   else{download(file);say('ดาวน์โหลดแล้ว ส่งไฟล์นี้ให้เพื่อนได้เลย')}
  }catch(e){if((e as Error).name!=='AbortError')say('แชร์ไม่ได้ ลองดาวน์โหลดสำรอง')}
 }
 return <><button className="btn-glass sm" onClick={()=>{say('');display(true);ref.current?.showModal();run(refresh);retry()}}>บันทึก</button>
 
 {recover&&!draft&&<button className="btn-glass sm" onClick={()=>{try{restore(recover[1])}catch{display(true);ref.current?.showModal();say('เปิดร่างไม่ได้')}}}>กู้ร่างล่าสุด</button>}
 <dialog onClose={()=>display(false)} className="jp75" ref={ref} aria-label="โปรเจกต์บทพูด"><div className="jd-form">
 <div className="jd-mode-line"><b>บันทึกและเปิดโปรเจกต์</b><button onClick={close}>ปิด ×</button></div>
 <small role="status">{status}</small><small>เก็บทั้งฉาก Char / User และ NPC {p.cast.people.length} คน รวมชื่อสำรอง รูปผ่านลิงก์ อารมณ์ และข้อความทดลอง</small>
 <input className="field" aria-label="ชื่อที่บันทึก" placeholder={p.name||'ตั้งชื่อ'} value={label} maxLength={80} onChange={e=>set(e.target.value)}/>
 <input className="field" placeholder="โฟลเดอร์บอท · เว้นว่างได้" aria-label="โฟลเดอร์บอท" maxLength={60} value={folder} onChange={e=>group(e.target.value)}/>
 <div className="jd-two"><button className="jelly sm" onClick={()=>run(()=>save(false))}>เซฟโปรเจกต์</button><button className="btn-glass sm" onClick={()=>run(()=>download())}>ดาวน์โหลดสำรอง</button></div>
 <div className="jd-mode-line"><button onClick={share}>แชร์ไฟล์ให้เพื่อน</button>{uid&&<button onClick={retry}>ซิงก์ตอนนี้</button>}</div>
 <small>{status} · เก็บร่างแยกทุกครั้งที่เริ่มแก้ไขในรอบใหม่ {uid?'ซิงก์เข้าบัญชีเมื่อออนไลน์':'เก็บในเบราว์เซอร์นี้'} ใช้ .project.json เพื่อแก้ต่อ ส่วนไฟล์ Rubii อยู่ในรับโค้ด</small>
 <label>เปิดไฟล์โปรเจกต์<input type="file" accept=".json" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{const s=await f.text();open(s)}catch(err){say((err as Error).message)}
 }}/></label>
 <strong role="status">{msg}</strong>
 <div className="jd-mode-line"><select className="field" aria-label="กรองโฟลเดอร์" value={filter} onChange={e=>view(e.target.value)}>
 <option value="*">ทุกโฟลเดอร์</option>{[...new Set(sorted.map(([,x])=>x.folder))].map(f=><option key={f} value={'/'+f}>{f||'ไม่มีโฟลเดอร์'}</option>)}</select>
 <button onClick={()=>{bin(!trash);view('*')}}>{trash?'กลับ':'ถังขยะ'}</button></div>
 {visible&&sorted.filter(([,x])=>x.trash===trash&&(filter==='*'||filter==='/'+x.folder)).map(([k,x])=><article className="ju76" key={k}>
 <Cover x={x}/><div><b>{x.kind} · {x.title}</b><small>{x.folder||'ทั่วไป'} · {new Date(x.at).toLocaleString('th-TH')}</small></div>
 <div className="jd-pills">{!trash&&<>
 <button onClick={()=>run(()=>restore(x))}>เปิด</button>
 <button onClick={()=>run(()=>store({...x,title:x.title+' สำเนา',kind:x.kind==='ร่าง'?'งาน':x.kind}))}>สำเนา</button>
 <button onClick={()=>run(()=>{const f=prompt('ย้ายไปโฟลเดอร์',x.folder);if(f!==null){store({...x,folder:f.trim()},k);view('*')}})}>ย้าย</button>
 </>}
 <button onClick={()=>run(()=>{if(trash||confirm('ย้าย '+x.title+' ไปถังขยะ?'))store({...x,trash:!trash},k)})}>{trash?'กู้คืน':'ทิ้ง'}</button></div></article>)}
 {!!items.length&&<details><summary>งาน V75 ในเครื่อง · เปิดแล้วเซฟใหม่เพื่อย้าย</summary>
 {items.map(k=><div key={k} className="jd-mode-line"><button onClick={()=>run(()=>{
 const s=localStorage.getItem(k);if(!s)throw Error('ไม่พบข้อมูล');
 if(k.startsWith(prefix+'ลุค')){const from=voice(JSON.parse(s));apply({...transfer(v,from,keys),emotions:from.emotions});close()}else open(s)
 })}>เปิด {k.slice(prefix.length)}</button><button onClick={()=>run(()=>{if(confirm('ย้ายรายการเก่าไปถังขยะ V76?')){const data=localStorage.getItem(k);if(data){store({...entry(k.startsWith(prefix+'ลุค')?'ลุค':'งาน',k.slice(prefix.length),'V75',data),trash:true});localStorage.removeItem(k);refresh()}}})}>ลบ</button></div>)}
 </details>}
 <b>ลุคของ {v.speaker}</b>
 <button className="btn-glass sm" onClick={()=>run(()=>save(true))}>เก็บพรีเซ็ตสี ฟอนต์ กรอบ และอารมณ์</button>
 {copy&&<><small>คัดลอกจากคนนี้ไปอีกฝั่งในประเภทเดียวกัน</small>
 <div className="jd-pills">{keys.map(g=><button key={g} onClick={()=>{copy(g);close()}}>ส่ง{g}</button>)}</div></>}
 <small>ล็อกตอนสุ่มธีมคู่ Char / User</small><div className="jd-pills">{keys.map(g=><button key={g} aria-pressed={locks.includes(g)} onClick={()=>lock(locks.includes(g)?locks.filter(x=>x!==g):[...locks,g])}>{locks.includes(g)?'🔒 ':''}{g}</button>)}</div>
 <button className="btn-glass sm" onClick={()=>{pin();close()}}>จำภาพตอนนี้ไว้เทียบก่อน–หลัง</button>
 </div></dialog></>
}

const Cover=React.memo(function Cover({x}:{x:Entry}){
 try{
 const d=inspect(x);
 const vs='cast' in d?(d.cast.on&&d.cast.people.length?d.cast.people.slice(0,3).map(a=>a.v):[d.scene.talk.character,d.scene.talk.user]):[d];
 return <div className="ju76-cover" style={{background:'linear-gradient(130deg,'+vs[0].tint+','+vs[vs.length-1].ink+')'}}>{vs.map((v,i)=><i key={i} style={{color:v.tint}}>{Array.from(v.speaker)[0]||'♡'}</i>)}</div>
 }catch{return <span>◇</span>}
}, (a,b)=>a.x.rev===b.x.rev)
