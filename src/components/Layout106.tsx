import React,{useState} from 'react'
import type {StickerPartConfig as Part} from '../data/stickerPartsCatalog'

export function Layout106({items,set,glass,onRename}:{onRename?:(a:string,b:string)=>void,items:Part[],set:(v:Part[])=>void,glass:()=>void}){
 const [name,rename]=useState(''),[target,choose]=useState(''),[selected,pick]=useState<string[]>([])
 const [source,select]=useState('outfit')
 function add(){
  const base=items.find(x=>x.id===source)!
  if(!base.enabled){set([...items.filter(x=>x!==base),{...base,enabled:true,hidden:false}]);return}
  if(base.kind==='bar')return
  let n=1;while(items.some(x=>x.id===source+'_copy'+n))n++
  set([...items,{...base,id:(source+'_copy'+n) as Part['id'],origin:base.id,shortKey:base.shortKey+'c'+n,section:'',hidden:false,expanded106:false,line106:0,span106:0}])
 }
 const live=items.filter(x=>x.enabled&&!x.hidden)
 const group=(x:Part)=>x.section?.trim()||''
 const names=Array.from(new Set(live.map(group).filter(Boolean)))
 const update=(test:(x:Part)=>boolean,patch:Partial<Part>)=>set(items.map(x=>test(x)?{...x,...patch}:x))
 function assign(section:string){
  const open=live.find(x=>group(x)===section)?.expanded106
  update(x=>live.includes(x)&&selected.includes(x.id),{section,expanded106:!!section&&!!open})
  pick([]);rename('');choose(section)
 }
 function move(n:string,step:number){
  const order=names.slice(),i=order.indexOf(n)
  order.splice(i,1);order.splice(i+step,0,n)
  const blocks=order.flatMap(k=>items.filter(x=>group(x)===k))
  let j=0
  set(items.map(x=>names.includes(group(x))?blocks[j++]:x))
 }
 return <details className="layout106"><summary>จัดวางอิสระ · หมวดพับ</summary>
 <p>ติ๊กชิ้นที่ต้องการ แล้วตั้งชื่อหมวดหรือย้ายไปหมวดเดิม ชื่อเดียวกันรวมที่ตำแหน่งแรก</p>
 <button type="button" className="btn-glass" onClick={glass}>กระจกฝ้า · แยกพับเฉพาะหมวด</button>
 <div className="actions106"><select className="field" value={source} aria-label="ชนิดชิ้นใหม่" onChange={e=>select(e.target.value)}>{items.filter(x=>!x.origin&&x.kind!=='bar').map(x=><option value={x.id} key={x.id}>{x.emoji} {x.defaultLabel||x.label}</option>)}</select><button type="button" className="btn-glass" onClick={add}>เพิ่มท้ายรายการ</button></div>
 <div className="rows106">{live.map(x=><div key={x.id}>
 <label><input type="checkbox" checked={selected.includes(x.id)} onChange={e=>pick(e.target.checked?[...selected,x.id]:selected.filter(k=>k!==x.id))}/>{x.emoji} {x.label||x.id}<small>{group(x)||'นอกหมวด'}</small></label>
 <select className="field" aria-label={'แถว '+x.id} value={x.line106||0} onChange={e=>update(t=>t===x,{line106:+e.target.value})}>
 <option value={0}>อัตโนมัติ</option>{Array.from({length:24},(_,i)=><option key={i} value={i+1}>แถว {i+1}</option>)}</select>
 <select className="field" aria-label={'กว้าง '+x.id} value={x.span106||0} onChange={e=>update(t=>t===x,{span106:+e.target.value})}>
 <option value={0}>ตามทรง</option>{[25,33,40,50,60,66,75,100].map(v=><option key={v} value={v}>{v}%</option>)}</select>
 <details style={{gridColumn:'1/-1'}}><summary>แก้ข้อความ</summary>
 {(['emoji','label','sampleValue'] as const).map((k,i)=><input key={k} className="field" aria-label={k+' '+x.id} placeholder={['ไอคอน','ชื่อ','ตัวอย่าง'][i]} value={x[k]} onChange={e=>update(t=>t===x,{[k]:e.target.value})}/>)}</details>
 </div>)}</div>
 <small>เลขเดียวกันในหมวดเดียวกันอยู่แถวเดียวกัน เรียงตามชิ้นแรก ถ้ารวมเกิน 100% จะตัดบรรทัด</small>
 <div className="actions106"><input className="field" placeholder="ชื่อหมวดใหม่" maxLength={40} value={name} onChange={e=>rename(e.target.value)}/>
 <button type="button" className="jelly" disabled={!name.trim()||!selected.length} onClick={()=>assign(name.trim())}>สร้างหมวด ({selected.length})</button>
 <select className="field" aria-label="ปลายทาง" value={target} onChange={e=>choose(e.target.value)}><option value="">นอกหมวด</option>{names.map(n=><option key={n}>{n}</option>)}</select>
 <button type="button" className="btn-glass" disabled={!selected.length} onClick={()=>assign(names.includes(target)?target:'')}>ย้ายที่เลือก</button></div>
 {names.map((n,i)=><fieldset key={n}><legend>{n} · {live.filter(x=>group(x)===n).length}</legend>
 <label><input type="checkbox" checked={!!live.find(x=>group(x)===n)?.expanded106} onChange={e=>update(x=>group(x)===n,{expanded106:e.target.checked})}/> กางเริ่มต้น</label>
 <button type="button" disabled={!i} onClick={()=>move(n,-1)}>↑</button><button type="button" disabled={i===names.length-1} onClick={()=>move(n,1)}>↓</button>
 <button type="button" onClick={()=>{const v=window.prompt('ชื่อหมวด',n)?.trim().slice(0,40);if(v&&!names.includes(v)){onRename?.(n,v);update(x=>group(x)===n,{section:v})}}}>เปลี่ยนชื่อ</button>
 <button type="button" onClick={()=>update(x=>group(x)===n,{section:'',expanded106:false})}>แยกชิ้นออก</button></fieldset>)}
 </details>
}
