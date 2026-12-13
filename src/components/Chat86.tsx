import React,{useState} from 'react';
import {chats86,statuses86,speaker86,voice86,type Chat86,type Speaker86} from '../utils/chat86';
export function SecretPanel({value:s,initial,change}:{value:Chat86;initial:boolean;change:(v:Chat86,room?:number)=>void}){
 const [tab,setTab]=useState(0),[friend,pick]=useState(0);
 const i=Math.min(friend,s.friends.length-1);
 const active=s.enabled[tab]?tab:s.enabled.indexOf(true);
 const patch=(v:Partial<Chat86>)=>change({...s,...v});
 const actor=active===0?s.friends[i]:active===1?s.ai:s.dm;
 function edit(k:keyof Speaker86,v:string){
  const next={...actor,[k]:v};
  if(active===0)patch({friends:s.friends.map((a,j)=>i===j?next:a)});
  else if(active===1)patch({ai:next});
  else patch({dm:next});
 }
 return <details className="chat86" open={initial}>
 <summary>✉ Secret Chat · {s.enabled.filter(Boolean).length}/3 ห้อง</summary>
 <small>ติ๊กเพื่อส่งออก แตะชื่อห้องเพื่อแก้ไขและดูพรีวิว</small>
 {chats86.map((name,j)=><div className="chat86-tab" key={name}>
 <input type="checkbox" aria-label={'เปิด'+name} checked={s.enabled[j]} onChange={()=>{
  const enabled=s.enabled.map((v,k)=>k===j?!v:v);
  const next=enabled[j]?j:enabled.indexOf(true);setTab(next);change({...s,enabled},next);
 }}/>
 <button className="btn-glass" aria-pressed={active===j} disabled={!s.enabled[j]} onClick={()=>{setTab(j);change(s,j)}}>{name}</button></div>)}
 {active>=0&&<>
 {active===0&&<>
 <label>ชื่อกลุ่ม<input className="field" maxLength={36} value={s.group} onChange={e=>patch({group:e.target.value})}/></label>
 <label><input type="checkbox" checked={s.tease} onChange={()=>patch({tease:!s.tease})}/> ให้เพื่อนแซวตามสิ่งที่รู้ในฉาก</label>
 <div className="m81-list">{s.friends.map((v,j)=><button className="btn-glass" key={j} aria-pressed={j===i} onClick={()=>pick(j)}>{v.name||'เพื่อน '+(j+1)}</button>)}
 {s.friends.length<5&&<button className="btn-glass" onClick={()=>{
 const n=[1,2,3,4,5].find(k=>!s.friends.some(a=>a.name==='เพื่อน '+k));
 pick(s.friends.length);patch({friends:[...s.friends,speaker86('เพื่อน '+n,'เป็นกันเอง')]})}}>＋ เพิ่มเพื่อน</button>}
 </div></>}
 {active===1&&<p>คุยกัน 2 คู่ แล้วปิดด้วยโน้ตส่วนตัวที่ AI ไม่เห็น</p>}
 {active===2&&<label>สถานะฝั่งเจ้าของเครื่อง<select className="field" value={s.status} onChange={e=>patch({status:+e.target.value})}>{statuses86.map((v,j)=><option key={v} value={j}>{v}</option>)}</select></label>}
 <fieldset><legend>{active===0?'เพื่อนคนที่ '+(i+1):active===1?'ผู้ช่วย AI':'ผู้ส่งข้อความส่วนตัว'}</legend>
 {(Object.keys(voice86) as (keyof Speaker86)[]).map(k=><label key={k}>{voice86[k]}<input className="field" maxLength={k==='tone'||k==='knows'?180:32} value={actor[k]} onChange={e=>edit(k,e.target.value)}/></label>)}
 {active===0&&s.friends.length>1&&<button className="btn-glass" onClick={()=>{patch({friends:s.friends.filter((_,j)=>i!==j)});pick(0)}}>ลบเพื่อนคนนี้</button>}
 </fieldset>
 <small>บทสนทนาในพรีวิวเป็นตัวอย่าง น้ำเสียงและขอบเขตความรู้ใช้ในพรอมต์ บทของเจ้าของเครื่องตั้งที่ “เจ้าของห้อง” ทุกคนที่อ่านแชตเปิดดูได้</small>
 </>}
 </details>
}
