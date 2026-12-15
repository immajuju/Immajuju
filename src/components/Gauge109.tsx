import React,{useState} from 'react'
import {defaults109,level109,presets109,prompt109,relations109,step109,validate109,type Gauge109,type Options109} from '../utils/gauge109'
export function MeterEditor109({g,set,token}:{g:Gauge109,set:(v:Gauge109)=>void,token:string}){
 const [turns,write]=useState<number[]>([]),[amount,ask]=useState('5')
 const d=g.detail
 function update(change:Partial<Options109>){set({...g,detail:{...defaults109,...d,...change}})}
 if(!d)return <button className="btn-glass" type="button" onClick={()=>update({})}>♡ เปิดกฎ V109 · ระดับและเหตุผล</button>
 let error=''
 try{validate109(g)}catch(e){error=(e as Error).message}
 let previous=+g.start
 const log=error?[]:turns.map(x=>{const r=step109(g,previous,x);previous=r.value;return r})
 const num=(k:'min'|'max'|'start'|'up'|'down',label:string)=><label>{label}<input className="field" type="number" inputMode="numeric" min={0} max={100} value={g[k]} onChange={e=>{
  const v=e.target.value
  set({...g,[k]:v,...(k==='min'?{detail:{...d,levels:d.levels.map((l,i)=>i?l:{...l,from:v})}}:{})})
 }}/></label>
 return <section className="meter109">
 <div className="inputs109">{num('min','ต่ำสุด')}{num('start','เริ่มต้น')}{num('max','สูงสุด')}</div>
 <div className="inputs109">{num('up','เพิ่มสูงสุดต่อรอบ')}{num('down','ลดสูงสุดต่อรอบ')}</div>
 <label>เพิ่มเมื่อ<input className="field" value={d.rise} maxLength={160} placeholder="เช่น ถูกท้าทาย" onChange={e=>update({rise:e.target.value})}/></label>
 <label>ลดเมื่อ<input className="field" value={d.fall} maxLength={160} placeholder="เช่น กลัวสูญเสียอีกฝ่าย" onChange={e=>update({fall:e.target.value})}/></label>
 <label><input type="checkbox" checked={d.remember} onChange={e=>update({remember:e.target.checked})}/> จำค่ารอบก่อน</label>
 <label><input type="checkbox" checked={d.reason} onChange={e=>update({reason:e.target.checked})}/> แสดงผลต่างและเหตุผล</label>
 <details open={d.levels.length>0}><summary>ระดับความสัมพันธ์ · {d.levels.length} ระดับ</summary>
 <small>ใส่คะแนนเริ่มของแต่ละขั้น ระบบจะแสดงระดับสูงสุดที่ถึงแล้ว</small>
 {d.levels.map((l,i)=><div className="step109" key={i}>
 <input aria-label={'เริ่มระดับ '+(i+1)} className="field" type="number" min={0} max={100} readOnly={!i} value={l.from} onChange={e=>update({levels:d.levels.map((x,j)=>j===i?{...x,from:e.target.value}:x)})}/>
 <input aria-label={'ชื่อระดับ '+(i+1)} className="field" value={l.label} maxLength={38} onChange={e=>update({levels:d.levels.map((x,j)=>j===i?{...x,label:e.target.value}:x)})}/>
 <button type="button" aria-label={'ลบระดับ '+(i+1)} disabled={!i&&d.levels.length>1} onClick={()=>update({levels:d.levels.filter((_,j)=>j!==i)})}>×</button>
 </div>)}
 <button type="button" disabled={!!d.levels.length&&+d.levels.at(-1)!.from>=+g.max} onClick={()=>update({levels:[...d.levels,{from:d.levels.length?String(Math.min(+g.max,+d.levels.at(-1)!.from+10)):g.min,label:'ระดับ '+(d.levels.length+1)}]})}>＋ ระดับ</button>
 <button type="button" disabled={+g.max-+g.min<4} onClick={()=>update({levels:relations109.map((l,i)=>({...l,from:String(+g.min+Math.floor(i*(+g.max-+g.min+1)/5))}))})}>ใช้ 5 ระดับ</button>
 <button type="button" onClick={()=>update({levels:[]})}>ไม่ใช้ระดับ</button></details>
 <div className="inputs109"><label>ทรงหลอด<select className="field" value={d.style} onChange={e=>update({style:e.target.value as Options109['style']})}><option value="soft">ไล่สี</option><option value="thin">เส้นบาง</option><option value="block">แท่งหนา</option></select></label>
 <label>สีหลอด<input type="color" value={d.color||'#be7196'} onChange={e=>update({color:e.target.value})}/></label><button type="button" onClick={()=>update({color:''})}>ตามธีม</button></div>
 {g.when&&<label>เงื่อนไขจากเกจเดิม<input className="field" value={g.when} onChange={e=>set({...g,when:e.target.value})}/></label>}
 <label>คำสั่งเพิ่มเฉพาะเกจ<input className="field" value={d.extra} maxLength={300} onChange={e=>update({extra:e.target.value})}/></label>
 {error?<p role="alert">{error}</p>:<>
 <details><summary>พรอมต์อัตโนมัติ</summary><small>{prompt109(g,token)}</small></details>
 <details><summary>จำลองคะแนน · {previous}% {level109(g,previous)}</summary>
 <small>ลองเปลี่ยนคะแนนทีละรอบโดยไม่เปลี่ยนค่าเริ่มต้น</small>
 <input aria-label="ผลต่างที่ขอ" className="field" type="number" value={amount} onChange={e=>ask(e.target.value)}/>
 <button type="button" disabled={!/^-?\d{1,3}$/.test(amount)} onClick={()=>write([...turns,+amount])}>ลองรอบถัดไป</button>
 <button type="button" onClick={()=>write(turns.slice(0,-1))}>ย้อนรอบ</button>
 <button type="button" onClick={()=>write([])}>เริ่มใหม่</button>
 <progress max={100} value={previous}/>
 {log.map((t,i)=><small key={i}>รอบ {i+1} · {t.before} → {t.value} ({t.delta>0?'+':''}{t.delta}) {t.level}{t.delta!==turns[i]?' · ชนเพดาน':''}</small>)}</details></>}
 <button type="button" onClick={()=>set({...g,detail:undefined,min:'0',max:'100'})}>กลับเป็นเกจพื้นฐาน</button>
 </section>
}
export function Presets109({add}:{add:(v:Gauge109)=>void}){
 return <select className="field" aria-label="เพิ่มเกจ V109" value="" onChange={e=>{if(e.target.value!=='')add(presets109[+e.target.value])}}>
 <option value="">＋ เลือกเกจสำเร็จรูป 20 แบบ</option>{presets109.map((g,i)=><option key={i} value={i}>{g.title}</option>)}</select>
}
