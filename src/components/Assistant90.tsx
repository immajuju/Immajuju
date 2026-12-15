import React,{useMemo,useState} from 'react';
import type {Recipe88} from './Design88';
import type {RubiiStylePackV1 as Pack} from '../utils/rubiiStylePack';
import {compare110,compare109,inspect90,simulate90,turns90,type Event90,type review90} from '../utils/assistant90';
import {tabs89} from '../utils/studio89';
export function Assistant90({pack,recipe,notes,open,preview}:{pack:Pack;recipe:Recipe88;notes:ReturnType<typeof review90>;open:(i:number)=>void;preview:(s:string)=>void}){
 const [,board,,,wallet,,life]=recipe;
 const [events,set]=useState(turns90),[round,pick]=useState(0),[source,write]=useState(''),[compare,toggle]=useState(false),[budget,limit]=useState('2000');
 const results=useMemo(()=>simulate90(recipe,pack,events),[pack,events]);
 const result=results[round];
 const [previous,putPrevious]=useState(''),[checkChange,check]=useState(false)
 const problems=useMemo(()=>[...inspect90(pack,source,compare?result.sample:''),...(checkChange?[...compare109(recipe,source,previous),...compare110(recipe,source,previous)]:[])],[recipe,pack,source,compare,result,checkChange,previous]);
 const day=life.enabled[4],days=life.enabled[5],gauge=board.gauges[board.primary];
 const fields:[Exclude<keyof Event90,'changes'>,string,boolean][]=[['money','เงินเข้า + / ออก −',wallet.enabled],['delta',(gauge?.title||'เกจหลัก')+' + / −',!!gauge],['days','ข้ามวัน',day||days],['count','เพิ่มในวันสุดท้าย',day]];
 const show=fields.some(x=>x[2]);
 const short='คงทุกแท็กและจำนวนช่องเดิม ย่อข้อความทั่วไปเหลือวลีเดียว คงชื่อ เวลา ตัวเลข และ URL ครบ ตัดการเล่าเหตุการณ์ซ้ำก่อน ห้ามย่อรหัสหรือทิ้งส่วนท้าย';
 function edit(k:Exclude<keyof Event90,'changes'>,value:string){
  const next=events.map((t,i)=>i===round?{...t,[k]:value}:t);set(next);
  preview(simulate90(recipe,pack,next)[round].sample);
 }
 return <div className="assistant90">
 <h2>ตรวจ Footer ก่อนส่งออก</h2>
 <small>ตรวจจากรูปแบบและกฎที่รู้จัก ตรวจความหมายของพรอมต์ได้บางกรณี</small>
 {notes.length?notes.map((n,i)=><div key={i} className="note90">{n.text}<button className="btn-glass" onClick={()=>open(n.tab)}>{tabs89[n.tab]} ›</button></div>):<p>✓ ยังไม่พบข้อขัดแย้งตามกฎที่ตรวจ</p>}
 <details open><summary>เผื่อพื้นที่ท้ายคำตอบ</summary>
 <p>ตัวอย่าง {pack.sample.length.toLocaleString()} อักขระ · พรอมต์ {pack.prompt.length.toLocaleString()} อักขระ</p>
 <label>พื้นที่ที่อยากเผื่อให้ Footer (อักขระ)<input className="field" type="number" min="1" value={budget} onChange={e=>limit(e.target.value)}/></label>
 <small>{+budget>0?(pack.sample.length>+budget?'ตัวอย่างเกินเป้า '+(pack.sample.length-Number(budget))+' อักขระ':'ยังเหลือ '+(+budget-pack.sample.length)+' อักขระตามเป้า'):'ใส่เป้าหมายมากกว่า 0'} · ค่าประมาณจากตัวอย่าง ไม่ใช่โควตาของ Rubii คำตอบจริงอาจยาวกว่า</small>
 <p>คำสั่งเสริมสำหรับย่อเนื้อหาโดยคงทุกช่อง</p>
 <textarea readOnly rows={4} className="field" value={short} onFocus={e=>e.target.select()}/>
 </details>
 <details open><summary>จำลองต่อเนื่อง 4 รอบ</summary>
 <small>แตะเลขรอบเพื่อดูพรีวิว การส่งออกยังใช้ค่าตั้งต้นเสมอ · ทดลองในเครื่อง ไม่เรียกบอท ไม่แก้สูตร ตัวเลขเปลี่ยนตามเหตุการณ์ ส่วนบทพูดใช้ตัวอย่างเดิม</small>
 {!show&&<p>เปิดเกจ บัญชี ตัวนับรายวัน หรือวันนับถอยหลังเพื่อทดลองเปลี่ยนค่า</p>}
 <div className="m81-list">{events.map((_,i)=><button key={i} aria-pressed={i===round} onClick={()=>{pick(i);preview(results[i].sample)}}>รอบ {i+1}</button>)}</div>
 {fields.map(([k,text,enabled])=>enabled&&<label key={k}>{text}<input className="field" value={events[round][k]} maxLength={18} onChange={e=>edit(k,e.target.value)}/></label>)}
 {board.gauges.map((g,k)=>k!==board.primary&&<label key={k}>{g.title} + / −<input className="field" value={events[round].changes?.[k]??'0'} onChange={e=>{
  const next=events.map((x,j)=>j===round?{...x,changes:{...x.changes,[k]:e.target.value}}:x)
  set(next);preview(simulate90(recipe,pack,next)[round].sample)
 }}/></label>)}
 {results.map((r,i)=><div className="note90" key={i}><b>รอบ {i+1}</b> {[
 wallet.enabled?'฿ '+r.balance:'',board.gauges.map((g,k)=>g.title+' '+r.scores[k]+'%').join(' · '),day?life.data[4][0][0]+' '+r.count+' '+life.data[4][0][2]:'',days?'เหลือ '+r.left+' วัน':''].filter(Boolean).join(' · ')}
 {r.warnings.map(x=><small key={x}>⚠ {x}</small>)}</div>)}
 <div className="m81-list"><button className="btn-glass" onClick={()=>preview(result.sample)}>ดูผลรอบ {round+1}</button><button className="btn-glass" onClick={()=>{set(turns90);pick(0);preview('')}}>รีเซ็ตการทดลอง</button></div>
 <textarea aria-label="ตัวอย่างรอบจำลอง" className="field" rows={4} readOnly value={result.sample}/>
 </details>
 <details open><summary>ตรวจข้อความที่บอทตอบ</summary>
 <small>วางเฉพาะ Footer ดิบจากแท็กเปิดถึงแท็กปิด ไม่ต้องวางบทบรรยาย ข้อความตรวจในเครื่อง ไม่เก็บในร่าง</small>
 <textarea className="field" rows={5} maxLength={30000} aria-label="ข้อความจริง" value={source} onChange={e=>write(e.target.value)}/>
 <label><input type="checkbox" checked={compare} onChange={e=>toggle(e.target.checked)}/> เทียบตัวเลขกับรอบจำลอง {round+1}</label>
 {(!!gauge||!!life.search110?.length)&&<><label><input type="checkbox" checked={checkChange} onChange={e=>check(e.target.checked)}/> เทียบคะแนนและข้อมูลค้นตัวกับรอบก่อน</label>
 {checkChange&&<label>ข้อความรอบก่อน · เว้นว่างเพื่อเทียบค่าเริ่มต้น<textarea className="field" rows={3} maxLength={30000} value={previous} onChange={e=>putPrevious(e.target.value)}/></label>}</>}
 <div role="status">{problems.length?problems.map((x,i)=><p key={i}>{x}</p>):'✓ ผ่านรายการตรวจโครงสร้าง'+(checkChange?'และความต่อเนื่อง':'')+(compare?'และตัวเลขที่เทียบ':'')}</div>
 <button className="btn-glass" onClick={()=>write(result.sample)}>ลองด้วยตัวอย่างรอบ {round+1}</button>
 </details></div>
}
