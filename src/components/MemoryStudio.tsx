import {BG_PATTERN_THEMES} from '../data/bgPatternThemes';
import {PaperEditor} from './Paper103';
import {paper103} from '../utils/paper103';
import React,{useMemo,useState} from 'react';
import {advice103,default92,memory92,pad92,themes92} from '../utils/memory92';
import {checkRubii,readPack} from '../utils/vaultPack';
import {VaultPreview} from './VaultPreview';
import type {Vault} from '../lib/vault';
import {downloadRubiiStylePackJson as download} from '../utils/rubiiStylePack';
import '../styles/music155.css'
import '../styles/journal158.css'

const art='/juju-v158/'
const topics=['เหตุการณ์','ความสัมพันธ์','ปมค้างคา','คำสัญญา','จุดสำคัญที่ต้องจำ','กำหนดเอง']
const options=['bond','thread','promise','remember','other'] as const
const initial={...default92,instructions:advice103,name:'คชา · รถไฟเที่ยวสุดท้าย'}
type Config=typeof initial

function restore(key:string){
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null')
  if(saved?.rows?.length===6&&saved.paper){checkRubii(memory92(saved));return saved as Config}
 }catch{}
 return initial
}

export function MemoryStudio({vault,go,uid}:{vault:Vault;go:(path:string)=>void;uid:string|null}){
 const key='immajuju:journal158:'+(uid||'guest')
 const [history,record]=useState(()=>[restore(key)]),[index,seek]=useState(0)
 const s=history[index]
 const [tab,select]=useState(0),[offset,shift]=useState(0),[msg,tell]=useState('')
 const [round,turn]=useState(s.rounds),[sequence,replay]=useState(0)
 const drawer=React.useRef<HTMLDivElement>(null),modal=React.useRef<HTMLDialogElement>(null)
 const [zoom,show]=useState<'read'|'preview'|null>(null)
 const active=[true,...options.map(k=>s[k])]
 const opened=tab===3,final=round===s.rounds
 function patch(v:Partial<Config>){
  const next=[...history.slice(0,index+1),{...s,...v}].slice(-60)
  record(next);seek(next.length-1);tell('')
  if(v.rounds)turn(v.rounds)
 }
 function move(i:number){seek(i);turn(history[i].rounds);tell('')}
 function visit(i:number){
  select(i);turn(s.rounds);tell('');drawer.current?.scrollTo(0,0)
  if(i===3)replay(x=>x+1)
 }
 function toggle(i:number){
  if(!i){tell('เก็บเหตุการณ์ทุกรอบเสมอ');return}
  const k=options[i-1]
  patch({[k]:!s[k]})
 }
 const result=useMemo(()=>{try{
  const pack=readPack(memory92(s));checkRubii(pack)
  return {pack,preview:final?pack:{...pack,sample:'<'+s.prefix+'_turn>'+pad92(round)+'</'+s.prefix+'_turn>'}}
 }catch(e){return {error:(e as Error).message}}},[s,round])
 const {pack,preview}=result
 function save(){
  try{localStorage.setItem(key,JSON.stringify(s));tell('บันทึกร่างในเครื่องแล้ว ♡')}
  catch{tell('บันทึกไม่ได้ ลองตรวจพื้นที่เก็บข้อมูล')}
 }
 const sample=pack?.sample||''
 function values(tag:string){
  if(!pack)return []
  const name=s.prefix+'_'+tag
  return sample.split('<'+name+'>').slice(1).map(x=>x.split('</'+name+'>')[0])
 }
 const count=pad92(round)+' / '+pad92(s.rounds)
 const caption=(i:number)=>i===5?s.custom:s.rows[i].label===default92.rows[i].label?topics[i]:s.rows[i].label
 const rendered=preview?<VaultPreview pack={preview} expand={false} ivory loadingHint/>:<p role="alert">{result.error}</p>
 return <section className="music155 journal158">
 <div className="cab155">
 <header><button aria-label="กลับสมุดสติ๊กเกอร์" onClick={()=>go('#/sticker-box')}>‹ <span>สมุดสติ๊กเกอร์</span></button>
 <h1>ห้องบันทึกความทรงจำ</h1><button className="ruby" disabled={!pack} onClick={save}>บันทึก</button></header>
 <div className="name155"><input aria-label="ชื่อชิ้นงาน" maxLength={60} value={s.name} onChange={e=>patch({name:e.target.value})}/>
 <button aria-label="ย้อนกลับ" disabled={!index} onClick={()=>move(index-1)}>↶</button>
 <button aria-label="ทำซ้ำ" disabled={index===history.length-1} onClick={()=>move(index+1)}>↷</button></div>
 <div className="stage155" data-reading={opened}>
 {tab===2?<div className="proof158">{rendered}</div>:<>
 <div className="binder158"><img src={art+'ju.webp'} alt=""/><img className="sprig158" src={art+'sprig.webp'} alt=""/></div>
 <div className="kid158"><img src={art+'goat.webp'} alt=""/><img className="ticket158" src={art+'ticket.webp'} alt=""/></div>
 <div key={sequence} className="folio158">
 {opened&&<div className="spread158" key={round} aria-live="polite">
 {final&&pack?<><div className="leaf158"><h2>{caption(0)}</h2>
 {values('line').map((line,i)=><div className="ink158" style={{animationDelay:(.85+i*.09)+'s'}} key={i}>{line}</div>)}</div>
 <div className="leaf158"><div className="photo158"/>
 {options.map((k,i)=>s[k]&&<div className="ink158" key={k}><h2>{caption(i+1)}</h2>{values(k)[0]}</div>)}
 {active.filter(Boolean).length===1&&s.title}</div>
 <div className="stamp158">{count}</div></>:<div className="counter158">{pack?'รอบ '+count:result.error}</div>}
 <div className="flip158"/></div>}
 <div className="cover158" aria-hidden={opened}>
 <img src={art+'cover.webp'} alt=""/><span>{s.title}</span><small>{count}</small>
 <div className="ribbon158">♥</div><img className="clasp158" src={art+'lock.webp'} alt=""/></div>
 </div></>}
 <div className="play155">{opened?<><button onClick={()=>replay(x=>x+1)}>↻ เล่นซ้ำ</button><button onClick={()=>visit(0)}>ปิดสมุด</button></>:<button className="ruby" onClick={()=>visit(3)}>เปิดสมุด</button>}</div>
 </div>
 <nav>{['หัวข้อ','รอบสรุป','ดีไซน์','ทดลอง','รับโค้ด'].map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>visit(i)}>{name}</button>)}</nav>
 <div ref={drawer} className="drawer155"><div key={tab} className="pane155">
 {tab===0&&<>
 <div className="choose155"><button aria-label="หัวข้อก่อนหน้า" disabled={!offset} onClick={()=>shift(0)}>‹</button>เลือกหัวข้อบันทึก <small>{active.filter(Boolean).length} / 6</small><button aria-label="หัวข้อถัดไป" disabled={!!offset} onClick={()=>shift(4)}>›</button></div>
 <div className="cards155" key={offset}>{topics.map((t,i)=>i>=offset&&i<offset+4&&<button key={t} aria-pressed={active[i]} onClick={()=>toggle(i)}><img alt="" src={art+i+'.webp'}/><span>{t}</span></button>)}</div>
 {offset>0&&s.other&&<label>ชื่อหัวข้อ<input aria-label="ชื่อหัวข้อ" maxLength={60} placeholder="เช่น เบาะแส" value={s.custom} onChange={e=>patch({custom:e.target.value})}/></label>}</>}
 {tab===3&&<>
 <h2>ทดลองรอบสรุป</h2>
 <div className="timeline158">{Array.from({length:s.rounds},(_,i)=><button key={i} className={round===i+1?'ruby':''} aria-pressed={round===i+1} onClick={()=>turn(i+1)}>{pad92(i+1)}</button>)}</div>
 <div className="row155"><button disabled={s.rounds===1} onClick={()=>turn(s.rounds-1)}>รอบก่อนสรุป</button>
 <button onClick={()=>{turn(1);replay(x=>x+1)}}>เริ่มรอบใหม่</button>
 <button onClick={()=>{show("preview");modal.current?.showModal()}}>ดูพรีวิวจริง</button>
 {final&&pack&&<button className="ruby" onClick={()=>{show('read');modal.current?.showModal()}}>อ่านเต็มจอ</button>}</div></>}
 {[1,2,4].includes(tab)&&<div className="mind81 mem92 settings158"><div className="m81-edit">
 {tab===1&&<>
 <label>สรุปทุก<select className="field" value={s.rounds} onChange={e=>{patch({rounds:+e.target.value})}}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n} รอบ</option>)}</select></label>
<p>ก่อนครบรอบจะแสดงเฉพาะเลขรอบ เมื่อครบจึงสรุปแล้วเริ่ม 01 ใหม่</p></>}
{tab===2&&<>
 <details className="paper103"><summary>ธีม · {themes92[s.theme][0]}</summary>
 <div className="looks106">{themes92.map(([v],i)=>{
 const a=paper103(i),pattern=BG_PATTERN_THEMES.find(t=>t.id===a.pattern);
 return <button type="button" key={v} aria-pressed={s.theme===i} onClick={()=>patch({theme:i,paper:{...a,photo:s.paper.photo,position:s.paper.position,height:s.paper.height,background:s.paper.background}})}>
 <span style={{background:pattern?'linear-gradient('+a.bg+'db,'+a.bg+'db),'+pattern.background:a.bg,backgroundSize:pattern?.backgroundSize,color:a.ink,borderRadius:a.radius,border:a.border===1||a.border===2?a.width+'px '+(a.border===2?'double':'solid')+' '+a.edge:'none',borderLeft:a.border===3?'4px solid '+a.edge:undefined,textAlign:a.align==='center'?'center':'left',boxShadow:'0 2px '+a.shadow+'px '+a.edge+'33'}}><b style={{color:a.accent}}>✧ บันทึกท้ายฉาก</b><br/>01 · พบกันวันฝนตก</span>
 {s.theme===i?'✓ ':''}{v}</button>})}</div></details>
 <details className="paper103"><summary>ชื่อ ไอคอน และการพับ</summary>
 <label>ชื่อบนสมุด<input className="field" value={s.title} maxLength={50} onChange={e=>patch({title:e.target.value})}/></label>
 <label>ไอคอน<input className="field" value={s.icon} maxLength={12} onChange={e=>patch({icon:e.target.value})}/></label>
 <label><input type="checkbox" checked={s.fold} onChange={()=>patch({fold:!s.fold})}/> พับสมุดได้</label>
 {s.fold&&<label><input type="checkbox" checked={s.open} onChange={()=>patch({open:!s.open})}/> กางสมุดตั้งแต่แรก</label>}</details>
 <PaperEditor a={s.paper} set={paper=>patch({paper})}/>
 <details className="paper103"><summary>แต่งบันทึกแยกรายหัวข้อ</summary>
 {s.rows.map((row,i)=>{
  if(![true,s.bond,s.thread,s.promise,s.remember,s.other][i])return null;
  const change=(values:Partial<typeof row>)=>patch({rows:s.rows.map((r,j)=>i===j?{...row,...values}:r)});
  return <fieldset key={i}><legend>{['เหตุการณ์','พัฒนาการความสัมพันธ์','ปมค้างคา','คำสัญญา','จุดสำคัญที่ต้องจำ',s.custom][i]}</legend>
  {i!==5&&<label>ชื่อที่แสดง<input className="field" maxLength={50} value={row.label} placeholder="ซ่อนชื่อ" onChange={e=>change({label:e.target.value})}/></label>}
  <label>สีเนื้อหา<input type="color" value={row.color||s.paper.ink} onChange={e=>change({color:e.target.value})}/></label>
  <label>ขนาด · {row.size||s.paper.size} px<input type="range" min={11} max={24} value={row.size||s.paper.size} onChange={e=>change({size:+e.target.value})}/></label>
  <button className="btn-glass" onClick={()=>change(default92.rows[i])}>คืนค่าตามธีม</button></fieldset>
 })}</details>
</>}{tab===4&&<><button onClick={()=>go("#/vault")}>ตู้ของฉัน</button>
 <label>Prefix<input className="field" maxLength={10} value={s.prefix} onChange={e=>patch({prefix:e.target.value})}/></label>
 <details className="paper103"><summary>แก้ไขพรอมต์สำหรับบอท</summary>
 <label>วิธีสรุป<textarea className="field" rows={6} maxLength={2200} value={s.instructions} placeholder={advice103} onChange={e=>patch({instructions:e.target.value})}/></label>
 <small>ระบบเติมกติกานับรอบและแท็กตามช่องที่เลือกให้เอง เว้นว่างเพื่อใช้วิธีสรุปเดิม</small>
 <button className="btn-glass" onClick={()=>patch({instructions:advice103})}>คืนค่าเริ่มต้น</button></details>
 {pack&&<><label>พรอมต์ฉบับส่งออก<textarea className="field" readOnly rows={7} value={pack.prompt}/></label>
 <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(pack.prompt);tell('คัดลอกแล้ว')}catch{tell('เลือกข้อความแล้วคัดลอกได้เลย')}}}>คัดลอกพรอมต์</button></>}
 <small>เมื่อรวมในตู้ ให้ใช้จำนวนรอบและ Master Prompt ของชุด การนับจริงขึ้นกับคำตอบของบอท</small>
 {pack&&<details><summary>แท็ก · CSS · Regex ({pack.regex_rules.length})</summary>
 <textarea className="field" rows={9} readOnly value={JSON.stringify({tags:pack.tags,css:pack.css,regex_rules:pack.regex_rules},null,2)}/></details>}</>}
 </div></div>}
 </div></div>
 <footer><button disabled={!pack} onClick={()=>{if(pack)try{vault.save({slot:'summary',pack});tell('เก็บในหมวดสรุปแล้ว ♡')}catch(e){tell((e as Error).message)}}}>เก็บเข้าตู้</button>
 <button className="ruby" disabled={!pack} onClick={()=>pack&&download(pack,pack.name)}>ส่งออก JSON</button></footer>
 <small role="status">{result.error||msg||(opened&&final?'เลื่อนอ่านแต่ละหน้าได้ · ข้อมูลตัวอย่าง':'บันทึกร่างในเครื่อง · พรีวิวใช้เหตุการณ์ตัวอย่าง')}</small>
 </div>
 <dialog ref={modal} className={zoom==="read"?"reading159":""} onClose={()=>show(null)} onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
 <button onClick={()=>modal.current?.close()}>{zoom==='read'?'ปิดโหมดอ่าน':'ปิดพรีวิว'}</button>
 {zoom==='preview'&&rendered}
 {zoom==='read'&&<article><h1>{s.title} · {count}</h1><h2>{caption(0)}</h2>
 {values('line').map((line,i)=><p key={i}>{line}</p>)}
 {options.map((k,i)=>s[k]&&<section key={k}><h2>{caption(i+1)}</h2><p>{values(k)[0]}</p></section>)}</article>}</dialog>
 </section>
}
