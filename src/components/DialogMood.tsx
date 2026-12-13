import React from 'react';
import {defaultFeelings,feelings,motionNames,type Feeling,type Emotions} from '../utils/dialogEmotion';
import type {Voice} from '../utils/dialogStudio';

type Props={v:Voice;index:number;select:(n:number)=>void;edit:(e:Emotions)=>void;both?:(e:Emotions)=>void;replay:()=>void};
export function DialogMood({v,index,select,edit,both,replay}:Props){
 const config=v.emotions??{enabled:false,items:defaultFeelings()};
 const current=config.items[index];
 function change(p:Partial<Feeling>){
   edit({...config,items:config.items.map((f,i)=>index===i?{...f,...p}:f)});
 }
 return <div className="jd-feelings">
  <div className="jd-mode-line">
   <label className="jd-check"><input type="checkbox" checked={config.enabled} onChange={e=>edit({...config,enabled:e.target.checked})}/>จับอารมณ์ท้ายประโยค</label>
   <button onClick={replay}>↻ เล่นซ้ำ</button>
  </div>
  <div className="jd-feel-tabs">{feelings.map((f,i)=>
    <button key={f.name} aria-pressed={index===i} onClick={()=>select(i)}>
     <b style={{color:config.enabled&&config.items[i].on?config.items[i].color:'#decce1'}}>{f.marks[0]}</b>{f.name}
    </button>)}</div>
  {!config.enabled?<small>แตะดูตัวอย่าง แล้วเปิดสวิตช์เพื่อใช้สีและท่าทางตามเครื่องหมายก่อนปิดคำพูด</small>:<>
   <div className="jd-mode-line">
    <label className="jd-check"><input type="checkbox" checked={current.on} onChange={e=>change({on:e.target.checked})}/>{feelings[index].name} · {feelings[index].marks.join(' ')}</label>
    {current.on&&<label className="jd-check">สี<input type="color" value={current.color} onChange={e=>change({color:e.target.value})}/></label>}
   </div>
   {current.on&&<>
     <label>ท่าทาง<select className="field" value={current.motion} onChange={e=>change({motion:+e.target.value})}>{motionNames.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
     {current.motion!==0&&<>
       <label>ความแรง · {current.strength}/5<input type="range" min={1} max={5} value={current.strength} onChange={e=>change({strength:+e.target.value})}/></label>
       <label>ระยะเวลา · {current.seconds} วินาที<input type="range" min={0.4} max={4} step={0.1} value={current.seconds} onChange={e=>change({seconds:+e.target.value})}/></label>
       <label className="jd-check"><input type="checkbox" checked={current.loop} onChange={e=>change({loop:e.target.checked})}/>เล่นวนซ้ำ</label>
     </>}
     <label className="jd-check"><input type="checkbox" checked={current.bold} onChange={e=>change({bold:e.target.checked})}/>เน้นตัวหนา</label>
    </>}
    {!config.items.some(f=>f.on)&&<small>ปิดทุกอารมณ์อยู่ ระบบจะใช้กฎเดิม</small>}
    <button className="jd-recap" onClick={()=>change(defaultFeelings()[index])}>คืนค่าเฉพาะอารมณ์นี้</button>
   </>}
   {both&&<button className="jd-recap" onClick={()=>both({...config,enabled:true})}>ใช้ชุดอารมณ์นี้ทั้ง Char และ User</button>}
   <small>ใช้เฉพาะประเภทที่เลือกและฝั่งที่เปิด หมวดนี้ตั้งค่าแยกจากปุ่มซิงก์ สีอารมณ์มีผลเฉพาะประโยคที่ตรง ส่วนประโยคอื่นคงสีและเอฟเฟกต์เดิม</small>
 </div>
}
