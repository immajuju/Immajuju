import React from 'react'
import type {App111} from '../utils/device111'
import {kinds113,row113,specs113,start113,totals113,type Daily113} from '../utils/daily113'
export function DailyEditor113({app,edit}:{app:App111,edit:(p:Partial<App111>)=>void}){
 const d=app.daily113||{...start113(app.id),enabled:false}
 const patch=(p:Partial<Daily113>)=>edit({daily113:{...d,...p}})
 const move=(i:number,j:number)=>{
  const items=d.items.slice()
  items.splice(j,0,...items.splice(i,1))
  patch({items})
 }
 const [balance,income,cost]=totals113(d)
 return <div className="daily113">
 <label><input type="checkbox" checked={d.enabled} onChange={e=>patch({enabled:e.target.checked})}/> ใช้หน้าจอ V113 · เก็บแถวเดิมแยกไว้</label>
 {d.enabled&&<>
 <label>ธีมแอป<select value={d.theme} onChange={e=>patch({theme:+e.target.value})}><option value="0">สีประจำแอป</option><option value="1">โหมดกลางคืน</option><option value="2">ชมพูกุหลาบ</option></select></label>
 {app.id==='bank'&&<>
 <label>ชื่อบัญชีสมมติ<input type="text" value={d.account} maxLength={80} onChange={e=>patch({account:e.target.value})}/></label>
 <label>ยอดยกมา<input type="text" inputMode="decimal" value={d.opening} onChange={e=>patch({opening:e.target.value})}/></label>
 <div className="ledger113" aria-live="polite">คงเหลือ ฿{balance}<br/>รับ {income}　จ่าย {cost}</div>
 <small>คำนวณจากรายการด้านล่างในพรีวิว ใช้ตัวเลขไม่ใส่จุลภาค ในแชตบอทคำนวณตามพรอมต์</small>
 </>}
 {d.items.map((t,i)=><fieldset key={i}><legend>{i+1} · {specs113[t.kind][0]}</legend>
 {specs113[t.kind][1].split('|').map((label,j)=><label key={j}>{label}<input type="text" maxLength={240} value={t.values[j]} onChange={e=>patch({items:d.items.map((r,n)=>n!==i?r:{...r,values:r.values.map((v,m)=>m===j?e.target.value:v)})})}/></label>)}
 <label><input type="checkbox" checked={t.fold} onChange={e=>patch({items:d.items.map((r,n)=>n===i?{...r,fold:e.target.checked}:r)})}/> แตะเปิดอ่าน</label>
 <div className="tools108"><button type="button" disabled={!i} onClick={()=>move(i,i-1)}>↑ ขึ้น</button><button type="button" disabled={i===d.items.length-1} onClick={()=>move(i,i+1)}>↓ ลง</button><button type="button" disabled={d.items.length===1} onClick={()=>patch({items:d.items.filter((_,n)=>i!==n)})}>ลบรายการ</button></div>
 </fieldset>)}
 <small>{d.items.length} / 30 รายการ · เพิ่มทีละชนิด</small>
 <div className="tools108">{kinds113[app.id].map(k=><button key={k} type="button" disabled={d.items.length>=30} onClick={()=>patch({items:[...d.items,row113(k)]})}>＋ {specs113[k][0]}</button>)}</div>
 </>}
 </div>
}
