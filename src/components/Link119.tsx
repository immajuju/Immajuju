import React,{useMemo,useState} from 'react'
import {assemble119,roles119,role119,starter119,type Parts119,type Role119} from '../utils/link119'
import {read120,project120,review120} from '../utils/release120'
import {decodeRecipe} from '../utils/stickerRecipes'
import {downloadRubiiStylePackJson as download,type RubiiStylePackV1 as Pack} from '../utils/rubiiStylePack'
import type {Vault} from '../lib/vault'
import {Scene93} from './Scene93'
import {levels} from '../utils/masterPrompt'
import {kit118} from '../utils/kits118'
type Props={pack:Pack,code:string,restore:(s:string)=>void,vault?:Vault,blocked:boolean,go?:(path:string)=>void}
function file120(data:unknown){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 a.download='Studio120.remix.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export function Link119(props:Props){
 const [open,set]=useState(false)
 return <details className="lab118 link119" onToggle={e=>{if(e.currentTarget.open)set(true)}}><summary>V119–120 · รวม 6 Studio ตรวจงาน และ Remix</summary>
 {open&&<Assembly {...props}/>}</details>
}
function Assembly({pack,code,restore,vault,blocked,go}:Props){
 const base=useMemo(starter119,[])
 const [parts,set]=useState<Parts119>(base),[rounds,count]=useState(4),[name,title]=useState(pack.name+' · ฉบับรวม')
 const [message,say]=useState(''),[level,choose]=useState<typeof levels[number]>('Balanced')
 const result=useMemo(()=>{
  try{
   if(blocked)throw Error('แก้ข้อมูลในกล่องก่อนรวม')
   const out=assemble119(name,{...parts,Footer:pack},rounds,{level})
   return {out,review:review120({slot:'footer',pack:out.pack})}
  }catch(e){return {error:(e as Error).message}}
 },[parts,pack,rounds,name,blocked,level])
 const {out,review}=result
 const entries=Object.entries(vault?.pieces||{})
 function run(f:()=>void){try{say('');f()}catch(e){say((e as Error).message)}}
 function select(r:Role119,key:string){set({...parts,[r]:key==='base'?base[r]:vault?.pieces[key]?.pack});say('')}
 async function load(file:File){
  try{
   if(file.size>5000000)throw Error('ไฟล์เกิน 5 MB')
   const x=read120(await file.text())
   decodeRecipe(x.code,kit118(0))
   if(!confirm('เปิดสำเนาแทนกล่องที่กำลังแก้ไขหรือไม่'))return
   restore(x.code);set(x.extras);title(x.name);count(x.rounds);choose(x.level);say('เปิดสำเนาแล้ว แก้กล่องในแท็บสติ๊กเกอร์ได้เลย')
  }catch(e){say((e as Error).message)}
 }
 return <>
 <p>ใช้กล่องปัจจุบันเป็น Footer เลือกชิ้นที่บันทึกในตู้แทนตัวอย่างได้ การรวมมีผลในแผงนี้เท่านั้น</p>
 <label>ชื่อชุดรวม<input value={name} maxLength={90} onChange={e=>title(e.target.value)}/></label>
 <div className="kits118">{roles119.map(r=>{
  if(r==='Footer')return <label key={r}>Footer · กล่องนี้<small>{pack.name}</small></label>
  const current=parts[r],key=!current?'':current===base[r]?'base':entries.find(([,p])=>p.pack===current)?.[0]||'loaded'
  return <label key={r}>{r}<select value={key} onChange={e=>select(r,e.target.value)}>
   <option value="">ไม่ใช้</option><option value="base">ตัวอย่าง · {base[r]?.name}</option>
   {key==='loaded'&&<option value="loaded">จากไฟล์ · {current?.name}</option>}
   {entries.filter(([,p])=>role119(p)===r).map(([id,p])=><option key={id} value={id}>{p.pack.name} · {id.slice(-4)}</option>)}
  </select></label>
 })}</div>
 {parts.Memory&&<label>สรุปทุกกี่รอบ<select value={rounds} onChange={e=>count(+e.target.value)}>{Array.from({length:8},(_,i)=><option key={i}>{i+1}</option>)}</select></label>}
 <label>ความละเอียดพรอมต์รวม<select value={level} onChange={e=>choose(e.target.value as typeof level)}>{levels.map(l=><option key={l}>{l}</option>)}</select></label>
 {result.error&&<p role="alert">{result.error}</p>}
 {out&&review&&<>
 <p className="stats118">{out.blocks.length} Studio · {out.pack.tags.length} แท็ก · {out.pack.regex_rules.length} Regex · {Math.ceil(review.bytes/1000)} KB</p>
 <small>{out.report?.flow}{parts.Memory?' → สมุดเมื่อครบรอบ':''}</small>
 {out.changes.map((v,i)=><small key={i}>{v}</small>)}
 {out.report?.warnings.map(x=><small key={x}>{x}</small>)}
 <Scene93 blocks={out.blocks} pack={out.pack} total={rounds}/>
 <details><summary>พรอมต์รวม · {out.pack.prompt.length} ตัวอักษร</summary><pre>{out.pack.prompt}</pre></details>
 <button type="button" onClick={()=>run(()=>download(out.pack,name))}>ดาวน์โหลดชุดรวม Rubii</button>
 <button type="button" disabled={!code} onClick={()=>run(()=>file120(project120(code,parts,name,rounds,level)))}>ดาวน์โหลดสำเนา Remix</button>
 <small>ไฟล์ Remix เก็บสูตรและข้อมูลส่วนตัวรวมถึงชิ้นที่ปิดไว้ ตรวจเนื้อหาก่อนส่งให้ผู้อื่น</small>
 <h3>ตรวจความพร้อมเผยแพร่</h3>
 {[...review.errors,...review.notes].map(x=><small key={x}>{x}</small>)}
 {review.origin&&<p>มีผลงานจากชุมชน ให้เปิด Remix จากโพสต์ต้นทางเพื่อรักษาสายเครดิต</p>}
 {vault&&<button type="button" onClick={()=>run(()=>{vault.save({slot:'footer',pack:out.pack});say('เก็บชุดรวมในตู้แล้ว')})}>เก็บชุดรวมเข้าตู้</button>}
 {vault&&go&&!review.origin&&<button type="button" disabled={!!review.errors.length} onClick={()=>run(()=>{const key=vault.save({slot:'footer',pack:out.pack});go('#/community/publish/'+key)})}>เตรียมเผยแพร่ใน Creator Hub</button>}
 <small>เปิดหน้าตรวจโพสต์ก่อน เลือกสิทธิ์ Remix และยืนยันเผยแพร่ในหน้าถัดไป</small>
 </>}
 <label>เปิดสำเนา .remix.json<input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value=''}}/></label>
 <small role="status">{message}</small>
 </>
}
