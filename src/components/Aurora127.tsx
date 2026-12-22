import React,{useState,useEffect,useMemo} from 'react'
import {build,fields,groups,initial,moods,render,themes,validUrl,type Draft} from '../utils/aurora127'
import {downloadRubiiStylePackJson} from '../utils/rubiiStylePack'
import type {Vault} from '../lib/vault'
import '../styles/glass160.css'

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
 const html=useMemo(()=>render(pack).replace(/src="URL_(CHIBI|IG_POST|ALBUM_[123]|FB_POST_[12])"/g,
  (_,slot)=>'src="/juju-v160/'+(slot==='CHIBI'?'ju':'globe')+'.webp"'),[pack])
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(d))}catch{tell('บันทึกร่างไม่ได้ กรุณาดาวน์โหลด JSON')}} ,[d,key])
 function change(p:Partial<Draft>){set({...d,...p});tell('')}
 function update(k:'values'|'pics'|'colors',i:number,v:string){const a=d[k].slice();a[i]=v;change({[k]:a})}
 function shuffle(){
  const order=d.order.slice()
  for(let i=7;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  change({order})
 }
 const doc=`<!doctype html><meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' https:; style-src 'unsafe-inline' https:; font-src https:; base-uri 'none'; form-action 'none'"><style>${pack.css} body{margin:0 6px 50px;background:#151123;color:white} @media(prefers-reduced-motion:reduce){.gs-wrap.gs-wrap,.gs-wrap.gs-wrap *{animation:none!important}} .gs-wrap.gs-wrap{margin:6px auto!important}.gs-portrait:has(img[src^="URL_"]){background:radial-gradient(circle at 35% 25%,#ffc7d8,#8756b8)!important;display:grid!important;place-items:center}.gs-portrait:has(img[src^="URL_"]):after{content:'♡';font-size:32px}</style>${html}`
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
  return <label key={i}>{f.label}<input data-field={f.key} value={d.values[i]} onChange={e=>update('values',i,e.target.value)}/></label>
 }
 const [mode,display]=useState<'globe'|'full'|'edit'>('globe')
 const [advanced,more]=useState(false)
 const [spark,burst]=useState(0)
 const [ready,loaded]=useState('')
 const stage=React.useRef<HTMLDivElement>(null)
 const globe=React.useRef<HTMLButtonElement>(null)
 const close=React.useRef<HTMLButtonElement>(null)
 const opened=mode!=='globe'
 const art='/juju-v160/'
 function reveal(){
  loaded('');display('full')
  requestAnimationFrame(()=>close.current?.focus({preventScroll:true}))
 }
 function hide(){
  display('globe');burst(n=>n+1)
  requestAnimationFrame(()=>globe.current?.focus({preventScroll:true}))
 }
 function pour(el:HTMLButtonElement,i:number){
  const colors=themes[i].slice(1)
  change({theme:i,colors})
  if(!stage.current||!d.motion||matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const a=el.getBoundingClientRect(),b=stage.current.getBoundingClientRect()
  const x=a.left+a.width/2,y=a.top+a.height/2
  for(let j=0;j<9;j++){
   const dot=document.createElement('i')
   dot.className='drop160'
   Object.assign(dot.style,{left:x+'px',top:y+'px',color:colors[j%4]})
   stage.current.parentElement?.appendChild(dot)
   const dx=b.left+b.width/2-x,dy=b.top+b.height*.38-y
   const anim=dot.animate([{transform:'scale(.25)'},{transform:'translate('+(dx*.45+j*5-21)+'px,'+dy*.65+'px) scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.2)',opacity:0}],{duration:540,delay:22*j,easing:'ease-out',fill:'both'})
   anim.onfinish=anim.oncancel=()=>dot.remove()
  }
 }
 const tint=({ '--sky':d.colors[1],'--ray':d.colors[2],'--pink':d.colors[3],'--light':d.theme===0?'#74ffe4':d.colors[2]} as React.CSSProperties)
 return <section className="glass160" style={tint} data-motion={!!d.motion} onKeyDown={e=>{if(e.key==='Escape'&&opened)hide()}}>
 <div className="room160" data-mode={mode}>
 <header><button onClick={()=>go('#/sticker-box/tools')}>‹ กลับ</button><h1>Aurora Glass</h1><button className="ruby160" onClick={()=>go('#/vault')}>ตู้ของฉัน</button></header>
 <div className="stage160" ref={stage}>
 <div className="ju160"><img alt="" src={art+'ju.webp'}/><img className="wand160" alt="" src={art+'wand.webp'}/></div>
 <img className="goat160" alt="" src={art+'goat.webp'}/>
 <button className="sphere160" ref={globe} onClick={reveal} aria-label="เปิดพรีวิวลูกแก้ว" disabled={opened}>
 <img src={art+'globe.webp'} alt=""/>
 <span className="sky160"><i className="rays160"/><i className="snow160"/><i className="lamp160"/></span>
 {spark>0&&!opened&&<span key={spark} className="burst160">✧　✦　✧</span>}
 </button>
 {!opened?<button className="ruby160 tap160" onClick={reveal}>แตะลูกแก้วดูพรีวิว</button>:<>
 <div className="mirror160">
 {error?<p role="alert">{error}</p>:<>
 {ready!==doc+view&&<span className="wait160" role="status">กำลังเปิดพรีวิว…</span>}
 <iframe title="พรีวิว Aurora Glass" key={view} sandbox="allow-same-origin" referrerPolicy="no-referrer" srcDoc={doc}
 onLoad={e=>{preview(e.currentTarget);loaded(doc+view)}}/></>}
 </div>
 <div className="modes160"><nav aria-label="รูปแบบพรีวิว">{['ดูตามจริง','โทรศัพท์','เปิดทุกหมวด'].map((t,i)=><button key={i} aria-pressed={view===i} onClick={()=>focus(i)}>{t}</button>)}</nav>
 <div><button onClick={()=>display(mode==='full'?'edit':'full')}>{mode==='full'?'ปรับแต่ง':'ขยายพรีวิว'}</button>
 <button ref={close} className="ruby160" onClick={hide}>ปิดพรีวิว</button></div></div></>}
 </div>
 <div className="controls160" hidden={mode==='full'}>
 <nav aria-label="เครื่องมือ">{['แต่งลุค','ข้อมูล','จิบิ','คลังภาพ','ส่งออก'].map((t,i)=><button key={i} aria-pressed={i===tab} onClick={()=>{page(i);tell('');more(false)}}>{t}</button>)}</nav>
 <article key={tab+'-'+advanced} className={tab===0&&!advanced?'palette160':''}>
 {tab===0&&!advanced&&<>
 <h3>โทนแสงออโรรา</h3>
 <div className="potions160">{themes.map(([name],i)=><button key={name} aria-pressed={i===d.theme} onClick={e=>pour(e.currentTarget,i)}><img src={art+i+'.webp'} alt=""/><span>{name}</span></button>)}</div>
 <div className="colors160">ผสมสีเอง
 {d.colors.map((c,i)=><input key={i} aria-label={'สีที่ '+(i+1)} type="color" value={c} onChange={e=>{const a=d.colors.slice();a[i]=e.target.value;change({colors:a,theme:-1})}}/>)}
 <button className="ruby160" onClick={()=>more(true)}>ปรับสี</button></div></>}
 {tab===0&&advanced&&<>
 <button onClick={()=>more(false)}>‹ ขวดสี</button>
 <h3>ปรับสีและตัวอักษร</h3>
 {d.colors.map((c,i)=><label key={i}>สีที่ {i+1} · {c}<input type="color" value={c} onChange={e=>{const a=d.colors.slice();a[i]=e.target.value;change({colors:a,theme:-1})}}/></label>)}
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
{tab===4&&<button className="ruby160" disabled={!!error} onClick={()=>downloadRubiiStylePackJson(pack,pack.name)}>ดาวน์โหลด JSON ↓</button>}
{(error||msg)&&<p role="status">{error||msg}</p>}</article></div></div></section>}
