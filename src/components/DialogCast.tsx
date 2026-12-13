import React,{useState} from 'react';
import {Profile} from './DialogProfile';
import {DialogMood} from './DialogMood';
import {Palette,FontLibrary,Library} from './DialogChoices';
import {actor,frames,looks,type Cast,type Actor,type Voice,type Frame} from '../utils/dialogStudio';
export function DialogCast({cast,set,index,pick,error,quota,replay}:{cast:Cast;set:(c:Cast)=>void;index:number;pick:(n:number)=>void;error:string;quota:number;replay:()=>void}){
 const [page,open]=useState(0),[emotion,select]=useState(0);
 const {people,guest}=cast,all=[...people,guest],fallback=index===people.length;
 const a=all[index],v=a.v;
 function patch(p:Partial<Actor>){
  const next={...a,...p};
  set(fallback?{...cast,guest:next}:{...cast,people:people.map((x,i)=>i===index?next:x)});
 }
 function edit(p:Partial<Voice>){patch({v:{...v,...p}})}
 function add(){
  let i=people.length+1;
  while(all.some(x=>x.v.speaker==='คนที่ '+i))i++;
  set({...cast,people:[...people,actor('คนที่ '+i,people.length)]});pick(people.length);open(0)
 }
 function copy(x:Voice){
  edit({...structuredClone(x),speaker:v.speaker,photo:v.photo,photoOn:v.photoOn,subtitle:v.subtitle,before:v.before,after:v.after,showName:true});
 }
 return <section className="jd-form ju-cast">
  <div className="jd-mode-line"><label className="jd-check"><input type="checkbox" checked={cast.on} onChange={e=>set({...cast,on:e.target.checked})}/>เปิดบทพูด NPC</label><small>{people.length} คน · ฟอนต์ {quota}/8 กฎ</small></div>
  <small>ชา: “มึงจะไปไหน”　เริ่มบรรทัดใหม่ทุกคน ใช้เฉพาะฝั่งบอท</small>
  {!cast.on?<button className="jelly" onClick={()=>set({...cast,on:true})}>ลองฉากของชา ไผ่ และจ๋าย</button>:<>
   <div className="jd-pills">{all.map(({v},i)=><button key={i} aria-pressed={index===i} onClick={()=>pick(i)}><i style={{background:v.tint}}/>{i===people.length?'สไตล์กลาง':v.speaker||'ยังไม่มีชื่อ'}</button>)}<button onClick={add}>＋ เพิ่มตัวละคร</button></div>
   {error&&<small role="alert">{error}</small>}
   <div className="jd-pills">{['ตัวตน','ทรง','สี','ฟอนต์','อารมณ์'].map((s,i)=><button key={s} aria-pressed={page===i} onClick={()=>open(i)}>{s}</button>)}</div>
   {page===0&&<>
    {fallback&&<small>ชื่อที่ไม่มีในรายชื่อจะใช้ลุคนี้ ป้ายชื่อแสดงตามที่บอทเขียน</small>}
    <label>{fallback?'ชื่อสำหรับทดลอง':'ชื่อเล่นบนป้าย'}<input className="field" maxLength={48} value={v.speaker} onChange={e=>edit({speaker:e.target.value})}/></label>
    {!fallback&&<label>ชื่อสำรอง · คั่นด้วยจุลภาค<input className="field" maxLength={320} placeholder="พี่ชา, ชาช่า" value={a.aliases} onChange={e=>patch({aliases:e.target.value})}/></label>}
    <label>บททดลองในไฟล์และพรอมต์<input className="field" maxLength={240} value={a.line} onChange={e=>patch({line:e.target.value})}/></label>
    <Profile v={v} edit={edit}/>
    <label>คัดลอกสไตล์จาก<select className="field" value="" onChange={e=>copy(all[+e.target.value].v)}><option value="" disabled>เลือกคนต้นแบบ</option>{all.map((x,i)=>i!==index&&<option key={i} value={i}>{i===people.length?'สไตล์กลาง':x.v.speaker}</option>)}</select></label>
    <small>คงชื่อ รูป สัญลักษณ์ และคำบรรยายของคนนี้ไว้</small>
    {!fallback&&<button className="btn-glass sm" onClick={()=>{if(confirm('นำ '+v.speaker+' ออกจากฉาก?')){pick(0);set({...cast,people:people.filter((_,i)=>i!==index)})}}}>นำตัวละครออก</button>}
   </>}
   {page===1&&<><div className="jd-pills">{(Object.keys(frames) as Frame[]).map(f=><button key={f} aria-pressed={v.frame===f} onClick={()=>edit({frame:f,variant:0})}>{frames[f]}</button>)}</div>
    <label>ความเข้มกล่อง<input type="range" value={v.opacity} onChange={e=>edit({opacity:+e.target.value})}/></label><Library v={v} side="character" edit={edit}/></>}
   {page===2&&<><div className="jd-pills">{looks.map((s,i)=><button key={s} aria-pressed={v.look===i} onClick={()=>edit({look:i})}>{s}</button>)}</div><Palette v={v} side="character" edit={edit}/></>}
   {page===3&&<><label>ขนาด · {v.size}px<input type="range" min={12} max={26} value={v.size} onChange={e=>edit({size:+e.target.value})}/></label><FontLibrary active v={v} edit={edit}/></>}
   {page===4&&<DialogMood v={v} index={emotion} select={select} replay={replay} edit={emotions=>edit({emotions})}/>}
  </>}
 </section>
}
