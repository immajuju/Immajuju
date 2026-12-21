import React,{useEffect,useRef,useState} from 'react';
import {useProjects} from './useProjects';
import {entry} from '../utils/projectShelf';
import {decode,fresh} from '../utils/dialogProject';
import {makeScene} from '../utils/dialogStudio';
import {combine} from '../utils/vaultPack';
import {downloadRubiiStylePackJson as download,type RubiiStylePackV1} from '../utils/rubiiStylePack';

type Props={back:()=>void;rename:(s:string)=>void;name:string;uid?:string|null;code:string;restore:(s:string)=>void;title:string;pack:RubiiStylePackV1;
 pin:()=>void;compare:boolean;toggle:()=>void;hasBefore:boolean;theme:(ink:string,tint:string,font:string)=>void;
 colors:string[];fonts:string[];blocked:boolean};
export function BoxDesk({back,rename,name,uid,code,restore,title,pack,pin,compare,toggle,hasBefore,theme,colors,fonts,blocked}:Props){
 const {rows,status,draft,save,retry}=useProjects(code,uid,title);
 const items=Object.entries(rows).sort(([,a],[,b])=>b.at-a.at);
 const boxes=items.filter(([,x])=>x.kind.endsWith('กล่อง'));
 const dialogs=items.filter(([,x])=>!x.trash&&(x.kind==='งาน'||x.kind==='ร่าง'));
 const last=boxes.find(([k,x])=>x.kind==='ร่างกล่อง'&&!x.trash&&k!==draft);
 const [label,set]=useState(''),[folder,group]=useState(''),[msg,say]=useState(''),[source,select]=useState('');
 useEffect(()=>{if(!msg)return;const timer=setTimeout(()=>say(''),3500);return ()=>clearTimeout(timer)},[msg]);
 const modal=useRef<HTMLDialogElement>(null);
 const history=useRef({past:[] as string[],now:code,future:[] as string[]});
 const [,refresh]=useState(0);
 const h=history.current;
 useEffect(()=>{
  if(!code||code===h.now)return;
  if(compare)toggle();
  if(h.now)h.past=[...h.past.slice(-79),h.now];
  h.now=code;h.future=[];refresh(n=>n+1);
 },[code]);
 function jump(back:boolean){
  if(!code){restore(h.now);return}
  const stack=back?h.past:h.future;
  const next=stack.pop();if(!next)return;
  (back?h.future:h.past).push(h.now);h.now=next;restore(next);
 }
 function run(fn:()=>void){try{say('');fn()}catch(e){say((e as Error).message)}}
 function open(k:string){restore(rows[k].data);set(rows[k].title);group(rows[k].folder);modal.current?.close()}
 function project(){
  const n=label.trim()||title||'กล่องสถานะ';
  const prev=boxes.find(([,x])=>!x.trash&&x.kind==='กล่อง'&&x.folder===folder.trim()&&x.title===n);
  if(prev&&!confirm('บันทึกทับ '+n+'?'))return;
  save(entry('กล่อง',n,folder.trim(),code),prev?.[0]);say('บันทึกแล้ว · '+n);
 }
 function dialog(){return source?decode(rows[source].data):fresh()}
 function pair(){
  const d=dialog();
  for(const [i,v] of [d.scene.talk.character,d.scene.talk.user].entries()){
   Object.assign(v,{ink:colors[i],nameInk:colors[i],tint:colors[1-i],font:fonts[i],extra:[],motion:0,enabled:true});
   if(v.frame==='inline')v.frame='soft';
  }
  const built=makeScene(d.scene,d.name,d.cast);
  if(built.error)throw Error(built.error);
  const result=combine(title||'ธีมคู่',[{slot:'status',pack},{slot:'dialog',pack:built.pack}],4,{level:'Balanced',notes:'',budget:0});
  download(result.pack,result.pack.name);
 }
 return <>
 <header className="head153"><button onClick={back}>‹ <span>สมุดสติ๊กเกอร์</span></button>
 <h1>ห้องออกแบบกล่องสถานะ</h1><button className="ruby153" disabled={!code} onClick={()=>run(project)}>บันทึก</button></header>
 <div className="ju77">
 <input aria-label="ชื่อผลงาน" placeholder={title} maxLength={80} value={name} onChange={e=>{rename(e.target.value);set('')}}/>
 <button aria-label="ย้อนกลับหนึ่งขั้น" disabled={!!code&&!h.past.length} onClick={()=>jump(true)}>↶</button>
 <button aria-label="ทำซ้ำ" disabled={!h.future.length} onClick={()=>jump(false)}>↷</button>
 <button aria-label="โปรเจกต์และธีมคู่" onClick={()=>{say('');retry();modal.current?.showModal()}}>⋯</button>
 {hasBefore&&<button aria-pressed={compare} onClick={toggle}>{compare?'หลัง':'ก่อน'}</button>}
 {msg&&<output>{msg}</output>}
 <dialog className="jp75" ref={modal}><div className="jd-form">
 <div className="jd-mode-line"><b>โปรเจกต์ · ธีมคู่</b><button onClick={()=>modal.current?.close()}>ปิด ×</button></div>
 <button onClick={pin}>จำภาพ</button>{hasBefore&&<button aria-pressed={compare} onClick={toggle}>{compare?'ดูหลังแต่ง':'ดูก่อนแต่ง'}</button>}
 {!draft&&last&&<button onClick={()=>open(last[0])}>กู้ร่างล่าสุด</button>}
 <small role="status">{code?status:'เซฟร่างไม่ได้ · ตรวจ URL ภาพหรือขนาดสูตร'}</small>
 
 <small>{status} · ร่างเก็บแยกจากงานที่ตั้งชื่อ ย้ายเครื่องด้วยไฟล์ .box.json</small>
 <input className="field" aria-label="ชื่อโปรเจกต์กล่อง" value={label} maxLength={80} placeholder={title||'ชื่อกล่อง'} onChange={e=>set(e.target.value)}/>
 <input className="field" aria-label="โฟลเดอร์" placeholder="โฟลเดอร์บอท" value={folder} maxLength={60} onChange={e=>group(e.target.value)}/>
 <div className="jd-pills"><button disabled={!code} onClick={()=>run(project)}>เซฟโปรเจกต์</button>
 <button disabled={!code} onClick={()=>run(()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'immajuju-box',version:77,code})],{type:'application/json'}));a.download=(label||title||'status')+'.box.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })}>ดาวน์โหลดสำรอง</button></div>
 <label>เปิดไฟล์กล่อง<input type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{const data=JSON.parse(await f.text());if(data.format!=='immajuju-box'||typeof data.code!=='string')throw Error();restore(data.code);set('');group('');modal.current?.close()}catch{say('เลือกไฟล์ .box.json')}}}/></label>
 <strong role="status">{msg}</strong>
 <details open><summary>ธีมเดียวกันทั้งกล่องและบทพูด</summary>
 <div className="jd-form"><select className="field" aria-label="เลือกบทพูด" value={source} onChange={e=>select(e.target.value)}><option value="">บทพูดเริ่มต้น Char / User</option>
 {dialogs.map(([k,x])=><option key={k} value={k}>{x.kind} · {x.folder} {x.title}</option>)}</select>
 <small>ส่งออกคู่จะใช้สีหลักและสีรองของกล่องกับ Char และ User พร้อมฟอนต์หัวข้อและเนื้อหา คงลุค NPC และต้นฉบับเดิม</small>
 <button onClick={()=>run(()=>{const v=dialog().scene.talk.character;theme(v.ink,v.tint,v.font);modal.current?.close()})}>นำสีและฟอนต์ Char มาแต่งกล่อง</button>
 <button disabled={blocked} onClick={()=>run(pair)}>ดาวน์โหลด Rubii · กล่อง + บทพูด</button></div></details>
 {[false,true].map(t=><details key={String(t)} open={!t}><summary>{t?'ถังขยะ':'งานและฉบับร่าง'}</summary>
 {boxes.filter(([,x])=>x.trash===t).map(([k,x])=><article key={k} className="ju76">
 <small>{x.kind} · {x.folder||'ทั่วไป'}</small><b>{x.title}<small>{new Date(x.at).toLocaleString('th-TH')}</small></b>
 <div className="jd-pills">{!t&&<><button onClick={()=>open(k)}>เปิด</button><button onClick={()=>run(()=>save({...x,kind:'กล่อง',title:x.title+' สำเนา'}))}>สำเนา</button></>}
 <button onClick={()=>run(()=>{if(t||confirm('ย้ายไปถังขยะ?'))save({...x,trash:!t},k)})}>{t?'กู้คืน':'ทิ้ง'}</button></div></article>)}</details>)}
 </div></dialog></div></>
}
