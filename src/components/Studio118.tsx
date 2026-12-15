import React,{useState} from 'react'
import {kits118,kit118} from '../utils/kits118'
import {effects115,fx115,type Fx115} from '../utils/motion115'
import {modes116,default116,lengths116,style116,instruction116,type Policy116,type Studio116} from '../utils/rules116'
import {advance117,audit117,sample117,turn117} from '../utils/trial117'
import type {StickerPartConfig as Part} from '../data/stickerPartsCatalog'
import type {RubiiStylePackV1 as Pack} from '../utils/rubiiStylePack'
import {encodeRecipe} from '../utils/stickerRecipes'
export function Starter118({restore,snapshot}:{restore:(s:string)=>void,snapshot:string}){
 const [index,pick]=useState(0),[back,save]=useState('')
 const [name,icon,,,,apps,groups]=kits118[index]
 return <details className="lab118"><summary>🎁 เริ่มจากชุดสำเร็จ · 10 ชุด</summary>
 <div className="kits118">{kits118.map(([n,e],i)=><button key={n} type="button" aria-pressed={i===index} onClick={()=>pick(i)}>{e} {n}</button>)}</div>
 <h3>{icon} {name}</h3><p>{groups.replaceAll('|',' · ')}</p>
 {apps&&<small>แอปในเครื่อง · {apps.replaceAll(' ',' / ')}</small>}
 <p>ชุดใหม่จะแทนที่งานในตัวแก้ไข บันทึกงานเดิมก่อนหากต้องการเก็บไว้</p>
 <button type="button" onClick={()=>{if(!snapshot&&!confirm('งานปัจจุบันยังเก็บเป็นสูตรไม่ได้ ต้องการเปลี่ยนชุดหรือไม่'))return;save(snapshot);restore(encodeRecipe(kit118(index)))}}>ใช้ชุดนี้และแก้ต่อ</button>
 {back&&<button type="button" onClick={()=>{restore(back);save('')}}>ย้อนกลับก่อนเปลี่ยนชุด</button>}
 </details>
}
type Props={studio:Studio116,items:Part[],pack:Pack,update:(s:Studio116)=>void}
const clean=(s:string)=>s.replace(/[<>\r\n]/g,'').slice(0,360)
export function Studio118({studio:v,items,pack,update}:Props){
 const [picked,pick]=useState(''),[level,select]=useState(2)
 const parts=items.filter(x=>!x.hidden),s=parts.find(x=>x.id===picked)||parts[0]
 if(!s)return null
 const id=s.id,key=['box','open',id,'detail:'+id,'album115'][level]
 const f=v.fx[key]||fx115(0),r=v.rules[id]||default116()
 function effect(change:Partial<Fx115>){update({...v,fx:{...v.fx,[key]:{...f,...change}}})}
 function rule(change:Partial<Policy116>){update({...v,rules:{...v.rules,[id]:{...r,...change}}})}
 const issues=audit117(pack,parts,sample117(pack))
 return <details className="lab118"><summary>✨ แอนิเมชัน · พฤติกรรม · ทดลองหลายรอบ</summary>
 <label>ชิ้นที่แก้ไข<select value={id} onChange={e=>pick(e.target.value)}>{parts.map(x=><option key={x.id} value={x.id}>{x.emoji} {x.label} · {x.shortKey}</option>)}</select></label>
 <details open><summary>V115 · แอนิเมชัน</summary>
 <label><input type="checkbox" checked={v.paused} onChange={e=>update({...v,paused:e.target.checked})}/> พักการเคลื่อนไหวทั้งกล่อง</label>
 <label>ระดับ<select value={level} onChange={e=>select(+e.target.value)}>{['กล่องหลัก','ตอนแตะเปิด','สติ๊กเกอร์','รายละเอียดท้ายชิ้น','รูปในอัลบั้มจิบิ'].map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
 <label>ลูกเล่น<select value={v.fx[key]?f.id:-1} onChange={e=>{const n=+e.target.value;if(n>=0)effect({id:n});else{const fx={...v.fx};delete fx[key];update({...v,fx})}}}><option value="-1">ตามธีมเดิม</option>{effects115.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
 {f.id>0&&(['speed','power','delay'] as const).map((k,i)=><label key={k}>{['ระยะเวลา (วินาที)','ความแรง','หน่วง (วินาที)'][i]} · {f[k]}<input type="range" min={[.2,1,0][i]} max={i===1?5:10} step={i===1?1:.1} value={f[k]} onChange={e=>effect({[k]:+e.target.value})}/></label>)}
 </details>
 <details><summary>V116 · กฎประจำชิ้น</summary>
 <label>วิธีอัปเดต<select value={v.rules[id]?r.mode:-1} onChange={e=>{const n=+e.target.value;if(n>=0)rule({mode:n});else{const rules={...v.rules};delete rules[id];update({...v,rules})}}}><option value="-1">ตามกฎเดิม</option>{modes116.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
 {[5,6,7].includes(r.mode)&&<label>{r.mode===7?'จำนวนรายการ':'จำนวนต่อรอบ'}<input type="number" min="1" max={r.mode===7?10:100} value={r.mode===7?r.limit:r.step} onChange={e=>rule({[r.mode===7?'limit':'step']:Math.max(1,Math.min(r.mode===7?10:100,Math.floor(+e.target.value)))})}/></label>}
 <label>เงื่อนไขเหตุการณ์<input value={r.when} maxLength={360} onChange={e=>rule({when:clean(e.target.value)})}/></label>
 <label>คำสั่งเพิ่มเติม<textarea value={r.note} maxLength={360} onChange={e=>rule({note:clean(e.target.value)})}/></label>
 <small>{v.rules[id]?instruction116(r):s.promptRule}</small>
 </details>
 <details><summary>V117 · ทดลองและตรวจงาน ({issues.length})</summary>
 <label><input type="checkbox" checked={v.footer} onChange={e=>update({...v,footer:e.target.checked})}/> วางกล่องท้ายเรื่อง ก่อนสมุดสรุป</label>
 <label>ความยาวคำตอบ<select value={v.length} onChange={e=>update({...v,length:+e.target.value})}>{lengths116.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
 <p>{style116[v.length]} · จำนวนช่องเท่าเดิมแม้พับหมวด</p>
 <div className="stats118">พรอมต์ {pack.prompt.length.toLocaleString()} ตัวอักษร　·　กล่องตัวอย่าง {sample117(pack).length.toLocaleString()} ตัวอักษร</div>
 <small>นับจากตัวอย่างจริง ไม่รวมเนื้อเรื่อง ปรับโหมดเพื่อเปลี่ยนคำสั่งบอท หากต้องการลดความยาวให้ลดรายการในแอปหรือปิดชิ้นที่ไม่ใช้</small>
 {issues.length?issues.map(x=><p role="alert" key={x}>{x}</p>):<p>✓ โครงสร้างตัวอย่างผ่านการตรวจ</p>}
 <Trial117 key={pack.prompt+pack.sample} parts={parts} pack={pack} studio={v}/>
 </details></details>
}
function Trial117({parts,pack,studio}:{parts:Part[],pack:Pack,studio:Studio116}){
 const [history,save]=useState<{event:string,raw:string}[]>([])
 const [t,set]=useState(turn117),[override,write]=useState<string|null>(null)
 const prev=history.at(-1)?.raw||sample117(pack)
 const next=override??advance117(prev,parts,studio,t)
 const issues=audit117(pack,parts,next,prev,!!t.event.trim())
 const banks=parts.flatMap(x=>x.device111?.apps.filter(a=>a.daily113?.enabled&&a.id==='bank')||[])
 if(t.cash&&!override){
  if(!/^-?[0-9]{1,12}(?:\.[0-9]{1,2})?$/.test(t.cash))issues.push('ใส่จำนวนเงินที่มีทศนิยมไม่เกินสองตำแหน่ง')
  else if(banks.some(a=>!a.daily113!.items.some(x=>x.kind===(+t.cash>0?'credit':'debit'))))issues.push('เพิ่มช่องรับหรือจ่ายให้ตรงใน Banking ก่อน')
 }
 const change=(p:Partial<typeof t>)=>{set({...t,...p});write(null)}
 return <div className="turn118"><h3>ทดลองรอบ {history.length+1}</h3>
 <small>กรอกเหตุการณ์เมื่อเข้าเงื่อนไข ข้อความอิสระให้ใส่ผลที่คาดเอง ระบบจำลองตัวเลขและกฎตามตัวเลือก ไม่ตีความภาษาธรรมชาติ</small>
 <label>เหตุการณ์รอบนี้<input value={t.event} onChange={e=>change({event:clean(e.target.value).replace(/[|[\]]/g,'')})}/></label>
 <label>เวลาฉากและโทรศัพท์<input type="time" value={t.time} onChange={e=>change({time:e.target.value})}/></label>
 {banks.length>0&&<label>รับหรือจ่ายทุกบัญชี · เช่น 500 หรือ -85.50<input value={t.cash} onChange={e=>change({cash:e.target.value})}/><small>ใส่เหตุการณ์กำกับ ระบบเลื่อนรายการชนิดเดียวกันและรวมรายการเก่าเข้าในยอดยกมา</small></label>}
 <label>ย้ายไปสถานที่<input value={t.location} onChange={e=>change({location:clean(e.target.value)})}/></label>
 <label><input type="checkbox" checked={t.day} onChange={e=>change({day:e.target.checked})}/> ข้ามวัน</label>
 <label>ขอเปลี่ยนทุกเกจ · {t.delta}<input type="range" min="-100" max="100" value={t.delta} onChange={e=>change({delta:+e.target.value})}/></label>
 <details><summary>ข้อมูลใหม่ของแต่ละชิ้น</summary>{parts.filter(s=>!s.device111&&s.kind!=='bar'&&s.id!=='location').map(s=><label key={s.id}>{s.label}<input placeholder="เว้นว่างเพื่อคงค่าเดิม" value={t.values[s.id]||''} onChange={e=>change({values:{...t.values,[s.id]:clean(e.target.value)}})}/></label>)}</details>
 <label>กล่องรอบนี้ · {next.length} ตัวอักษร<textarea rows={8} value={next} onChange={e=>write(e.target.value)} maxLength={60000}/></label>
 <small>แก้ข้อความหรือวางเฉพาะกล่องจากแชตเพื่อตรวจ การปรับเหตุการณ์จะสร้างข้อความใหม่</small>
 {issues.map(x=><p key={x} role="alert">{x}</p>)}
 <button type="button" disabled={!!issues.length} onClick={()=>{save([...history,{raw:next,event:t.event}]);set(turn117());write(null)}}>บันทึกรอบและเล่นต่อ</button>
 {history.length>0&&<button type="button" onClick={()=>{save([]);set(turn117());write(null)}}>เริ่มใหม่</button>}
 {history.map((h,i)=><details key={i}><summary>รอบ {i+1} · {h.event||'คงฉากเดิม'} · {h.raw.length} ตัวอักษร</summary><pre>{h.raw}</pre></details>)}
 <p>ประวัติทดลองชั่วคราวจะเริ่มใหม่เมื่อเปลี่ยนพรอมต์หรือชุดตัวอย่าง</p>
 {['เสื้อผ้าเปลี่ยนตามเหตุการณ์','ของในกระเป๋าตรงกับฉาก','NPC รู้เฉพาะสิ่งที่มีทางรับรู้'].map(x=><label key={history.length+x}><input type="checkbox"/> {x}</label>)}
 </div>
}
