import {BG_PATTERN_THEMES} from '../data/bgPatternThemes';
import {PaperEditor} from './Paper103';
import {paper103} from '../utils/paper103';
import React,{useMemo,useState} from 'react';
import {advice103,default92,memory92,pad92,themes92} from '../utils/memory92';
import {checkRubii,readPack} from '../utils/vaultPack';
import {VaultPreview} from './VaultPreview';
import type {Vault} from '../lib/vault';
import {downloadRubiiStylePackJson as download} from '../utils/rubiiStylePack';
export function MemoryStudio({vault,go}:{vault:Vault;go:(path:string)=>void}){
 const [s,set]=useState({...default92,instructions:advice103}),[last,end]=useState(true),[msg,tell]=useState('');
 function patch(v:Partial<typeof s>){set({...s,...v});tell('')}
 const result=useMemo(()=>{try{
  const pack=readPack(memory92(s));checkRubii(pack);
  return {pack,preview:last?pack:{...pack,sample:'<'+s.prefix+'_turn>'+pad92(s.rounds-1)+'</'+s.prefix+'_turn>'}};
 }catch(e){return {error:(e as Error).message}}},[s,last]);
 const {pack,preview}=result;
 return <section className="mind81 fx91 mem92">
 <header><button className="btn-glass" onClick={()=>go('#/sticker-box')}>‹ ตู้สติ๊กเกอร์</button><button className="btn-glass" onClick={()=>go('#/vault')}>ตู้ของฉัน ›</button></header>
 <aside className="glass">
 <header><button disabled={s.rounds===1} onClick={()=>end(!last)}>{s.rounds===1?"สรุปทุกคำตอบ":last?'ดูรอบก่อนสรุป':'ดูรอบสรุป'}</button><small>รอบ {pad92(last?s.rounds:s.rounds-1)} / {pad92(s.rounds)}</small></header>
 {preview?<VaultPreview pack={preview} expand/>:<p role="alert">{result.error}</p>}
 <header><button className="btn-glass" disabled={!pack} onClick={()=>{if(pack)try{vault.save({slot:'summary',pack});tell('เก็บในหมวดสรุปแล้ว ♡')}catch(e){tell((e as Error).message)}}}>💾 เก็บเข้าตู้</button>
 <button className="jelly" disabled={!pack} onClick={()=>pack&&download(pack,pack.name)}>ส่งออก .json</button></header>
 <small role="status">{msg||'พรีวิวกางให้ดู · ตั้งค่าการพับในเมนูชื่อและไอคอน'}</small></aside>
 <div className="glass m81-edit">
 <div><small>MEMORY　✧　106</small><h2>บันทึกท้ายฉาก</h2>แสดงเลขรอบทุกคำตอบ สรุปเมื่อครบแล้วเริ่ม 01 ใหม่</div>
 <label>ชื่อชิ้นงาน<input className="field" maxLength={60} value={s.name} onChange={e=>patch({name:e.target.value})}/></label>
 <label>สรุปทุก<select className="field" value={s.rounds} onChange={e=>{patch({rounds:+e.target.value});end(true)}}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n} รอบ</option>)}</select></label>
 <details className="paper103"><summary>ธีม · {themes92[s.theme][0]}</summary>
 <div className="looks106">{themes92.map(([v],i)=>{
 const a=paper103(i),pattern=BG_PATTERN_THEMES.find(t=>t.id===a.pattern);
 return <button type="button" key={v} aria-pressed={s.theme===i} onClick={()=>patch({theme:i,paper:{...a,photo:s.paper.photo,position:s.paper.position,height:s.paper.height,background:s.paper.background}})}>
 <span style={{background:pattern?'linear-gradient('+a.bg+'db,'+a.bg+'db),'+pattern.background:a.bg,backgroundSize:pattern?.backgroundSize,color:a.ink,borderRadius:a.radius,border:a.border===1||a.border===2?a.width+'px '+(a.border===2?'double':'solid')+' '+a.edge:'none',borderLeft:a.border===3?'4px solid '+a.edge:undefined,textAlign:a.align==='center'?'center':'left',boxShadow:'0 2px '+a.shadow+'px '+a.edge+'33'}}><b style={{color:a.accent}}>✧ บันทึกท้ายฉาก</b><br/>01 · พบกันวันฝนตก</span>
 {s.theme===i?'✓ ':''}{v}</button>})}</div></details>
 <fieldset><legend>บันทึกเหตุการณ์ทุกรอบ พร้อมกับ</legend>
 {(['bond','thread','promise','remember','other'] as const).map((k,i)=><label key={k}><input type="checkbox" checked={s[k]} onChange={()=>patch({[k]:!s[k]})}/> {['พัฒนาการความสัมพันธ์','ปมค้างคา','คำสัญญา','จุดสำคัญที่ต้องจำ','อื่น ๆ (ระบุเอง)'][i]}</label>)}
 {s.other&&<label>หัวข้อที่อยากบันทึก<input className="field" placeholder="เช่น เบาะแสที่พบ" maxLength={60} value={s.custom} onChange={e=>patch({custom:e.target.value})}/></label>}</fieldset>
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
 <label>Prefix<input className="field" maxLength={10} value={s.prefix} onChange={e=>patch({prefix:e.target.value})}/></label>
 <details className="paper103"><summary>แก้ไขพรอมต์สำหรับบอท</summary>
 <label>วิธีสรุป<textarea className="field" rows={6} maxLength={2200} value={s.instructions} placeholder={advice103} onChange={e=>patch({instructions:e.target.value})}/></label>
 <small>ระบบเติมกติกานับรอบและแท็กตามช่องที่เลือกให้เอง เว้นว่างเพื่อใช้วิธีสรุปเดิม</small>
 <button className="btn-glass" onClick={()=>patch({instructions:advice103})}>คืนค่าเริ่มต้น</button></details>
 {pack&&<><label>พรอมต์ฉบับส่งออก<textarea className="field" readOnly rows={7} value={pack.prompt}/></label>
 <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(pack.prompt);tell('คัดลอกแล้ว')}catch{tell('เลือกข้อความแล้วคัดลอกได้เลย')}}}>คัดลอกพรอมต์</button></>}
 <small>เมื่อรวมในตู้ ให้ใช้จำนวนรอบและ Master Prompt ของชุด การนับจริงขึ้นกับคำตอบของบอท</small>
 </div></section>
}
