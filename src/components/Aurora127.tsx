import React,{useState,useEffect,useMemo} from 'react'
import {build,fields,groups,initial,moods,render,themes,validUrl,type Draft} from '../utils/aurora127'
import {downloadRubiiStylePackJson} from '../utils/rubiiStylePack'
import type {Vault} from '../lib/vault'
import '../styles/aurora127.css'

export default function Aurora({vault,scope,go}:{vault:Vault;scope:string;go:(s:string)=>void}){
 const key='juju.aurora127.'+scope
 const [d,set]=useState<Draft>(()=>{
  try{
   const x=JSON.parse(localStorage.getItem(key)||'null')
   if(x&&[x.values,x.pics].every(a=>Array.isArray(a)&&a.every(v=>typeof v==='string'))&&x.values.length===fields.length&&x.pics.length===16&&x.colors.length===4&&x.colors.every((s:string)=>/^#[a-f0-9]{6}$/i.test(s))&&x.order.length===8&&[13,14,15,16].includes(x.size))return x
  }catch{}
  return initial
 })
 const [tab,page]=useState(0),[msg,tell]=useState(''),[view,focus]=useState(0)
 const {pack,error}=useMemo(()=>build(d),[d])
 const html=useMemo(()=>render(pack),[pack])
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(d))}catch{tell('บันทึกร่างไม่ได้ กรุณาดาวน์โหลด JSON')}} ,[d,key])
 function change(p:Partial<Draft>){set({...d,...p});tell('')}
 function update(k:'values'|'pics'|'colors',i:number,v:string){const a=d[k].slice();a[i]=v;change({[k]:a})}
 function shuffle(){
  const order=d.order.slice()
  for(let i=7;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  change({order})
 }
 const doc=`<!doctype html><meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https:; style-src 'unsafe-inline' https:; font-src https:; base-uri 'none'; form-action 'none'"><style>body{margin:0 6px 50px;background:#151123;color:white} ${pack.css} .gs-wrap.gs-wrap{margin:6px auto!important}.gs-portrait:has(img[src^="URL_"]){background:radial-gradient(circle at 35% 25%,#ffc7d8,#8756b8)!important;display:grid!important;place-items:center}.gs-portrait:has(img[src^="URL_"]):after{content:'♡';font-size:32px}</style>${html}`
 function preview(frame:HTMLIFrameElement){
  const doc=frame.contentDocument
  if(!doc)return
  const all=[...doc.querySelectorAll('details')]
  if(view===1){const phone=doc.querySelector('.gs-apps')?.closest('details');if(phone){phone.open=true;phone.scrollIntoView({block:'start'})}}
  if(view===2)all.forEach(e=>e.open=true)
 }
 const imagePanel=(start:number)=><>
 <h3>{start?'คลังสุ่มภาพและ GIF':'จิบิ 8 อารมณ์'}</h3>
 <p>{start?'สุ่มรูปให้ IG 1 รูป อัลบั้ม 3 รูป และ Facebook 2 รูป ถ้ามีไม่ถึง 6 รูปจะวนใช้ซ้ำ':'แตะชื่ออารมณ์เพื่อทดลองเปลี่ยนรูป หากช่องนั้นว่างจะใช้ภาพปกติหรือภาพแรกที่มี'}</p>
 {start>0&&<button onClick={()=>{shuffle();focus(2)}}>⤨ สุ่มภาพตัวอย่างใหม่</button>}
 <small>วางลิงก์ตรง HTTPS ที่ไม่มี & หรือเว้นว่างไว้ได้</small>
 {d.pics.slice(start,start+8).map((url,i)=>{
 const name=start?'ภาพ '+(i+1):moods[i]
 return <div className="au-photo" key={i+start}>
 <button disabled={!!start} aria-pressed={!start&&i===d.mood} onClick={()=>{change({mood:i});focus(0)}}>{validUrl(url)&&<img referrerPolicy="no-referrer" src={url} alt=""/>}{name}</button>
 <input type="url" aria-label={'ลิงก์'+name} aria-invalid={!!url&&!validUrl(url)} placeholder="https://…" value={url} onChange={e=>update('pics',start+i,e.target.value.trim())}/></div>
 })}</>
 function input(i:number){
  const f=fields[i]
  return <label key={i}>{f.label}<input value={d.values[i]} onChange={e=>update('values',i,e.target.value)}/></label>
 }
 return <section className="au127">
 <header><button onClick={()=>go('#/sticker-box/design')}>‹ ตู้เดิม</button><b>Aurora Glass ✧ 03</b><button onClick={()=>go('#/vault')}>ตู้ของฉัน</button></header>
 <div className="au-layout">
 <aside><nav>{['ดูตามจริง','โทรศัพท์','เปิดทุกหมวด'].map((t,i)=><button key={i} aria-pressed={view===i} onClick={()=>focus(i)}>{t}</button>)}</nav>
 <iframe title="พรีวิว Aurora Glass" key={view} sandbox="allow-same-origin" referrerPolicy="no-referrer" srcDoc={doc} onLoad={e=>preview(e.currentTarget)}/>
 </aside>
 <section className="au-tools"><nav>{['แต่งลุค','ข้อมูล','จิบิ','คลังภาพ','ส่งออก'].map((t,i)=><button key={i} aria-pressed={i===tab} onClick={()=>{page(i);tell('')}}>{t}</button>)}</nav>
 <article key={tab}>
 {tab===0&&<>
 <h3>โทนแสงออโรรา</h3>
 <div className="au-pal">{themes.map(([name,...colors],i)=><button key={name} aria-pressed={i===d.theme} onClick={()=>change({theme:i,colors})}><i style={{background:'linear-gradient(120deg,'+colors.join(',')+')'}}/>{name}</button>)}</div>
 <h4>ผสมสีเอง</h4>
 <div className="au-col">{d.colors.map((c,i)=><input key={i} aria-label={'สีที่ '+(i+1)} type="color" value={c} onChange={e=>{const a=d.colors.slice();a[i]=e.target.value;change({colors:a,theme:-1})}}/>)}</div>
 <label>ขนาดตัวอักษรหลัก · {d.size} px<input type="range" min="13" max="16" value={d.size} onChange={e=>change({size:+e.target.value})}/></label>
 <button aria-pressed={d.motion} onClick={()=>change({motion:!d.motion})}>{d.motion?'✓ เปิด':'ปิด'} แอนิเมชัน</button>
 <h4>ตัวละครในตัวอย่าง</h4>{input(0)}
 <p>แตะหมวดในพรีวิวเพื่อลองเปิดมือถือ อ่านแชท และดูเรดาร์เพื่อน</p>
 </>}
 {tab===1&&<><h3>ข้อมูลท้ายฉาก</h3><p>ข้อมูลนี้ใช้ในตัวอย่างและพรอมต์ เวลาเล่นจริงให้ AI อัปเดตตามฉาก</p>
 {groups.map((g,i)=><details key={g} open={i===0}><summary>{g}</summary>{fields.map((f,j)=>f.group===i&&input(j))}</details>)}</>}
 {tab===2&&imagePanel(0)}{tab===3&&imagePanel(8)}
 {tab===4&&<><h3>{pack.name}</h3><p>{pack.tags.length} แท็ก · {pack.regex_rules.length} Regex · CSS และพรอมต์</p>
 <p>นำเข้า JSON ใน Rubii แล้วตรวจว่าช่องคำสั่งมีพรอมต์นี้ครบก่อนเริ่มแชท</p>
 <button disabled={!!error} onClick={()=>{try{vault.save({slot:'footer',pack});tell('เก็บในตู้แล้ว ♡')}catch(e){tell((e as Error).message)}}}>＋ เก็บเข้าตู้</button>
 <button disabled={!!error} onClick={async()=>{try{await navigator.clipboard.writeText(pack.prompt);tell('คัดลอกพรอมต์แล้ว')}catch{tell('เลือกข้อความในช่องพรอมต์แล้วคัดลอกได้เลย')}}}>คัดลอกพรอมต์</button>
 <textarea aria-label="พรอมต์" readOnly value={pack.prompt} rows={9}/>
 <button onClick={()=>{if(confirm('คืนค่าเริ่มต้นและล้างร่าง Aurora นี้?'))change(initial)}}>คืนค่าเริ่มต้น</button></>}
 </article>
 <footer><small role="status">{error||msg||'ร่างในเครื่อง · '+d.pics.filter(Boolean).length+'/16 รูป'}</small><button className="jelly" disabled={!!error} onClick={()=>downloadRubiiStylePackJson(pack,pack.name)}>ดาวน์โหลด JSON ↓</button></footer>
 </section></div></section>
}
