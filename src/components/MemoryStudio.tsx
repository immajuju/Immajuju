import React,{useMemo,useState} from 'react';
import {default92,memory92,pad92,themes92} from '../utils/memory92';
import {checkRubii,readPack} from '../utils/vaultPack';
import {VaultPreview} from './VaultPreview';
import type {Vault} from '../lib/vault';
import {downloadRubiiStylePackJson as download} from '../utils/rubiiStylePack';
export function MemoryStudio({vault,go}:{vault:Vault;go:(path:string)=>void}){
 const [s,set]=useState(default92),[last,end]=useState(true),[msg,tell]=useState('');
 function patch(v:Partial<typeof s>){set({...s,...v});tell('')}
 const result=useMemo(()=>{try{
  const pack=readPack(memory92(s));checkRubii(pack);
  return {pack,preview:last?pack:{...pack,sample:'<'+s.prefix+'_turn>'+pad92(s.rounds-1)+'</'+s.prefix+'_turn>'}};
 }catch(e){return {error:(e as Error).message}}},[s,last]);
 const {pack,preview}=result;
 return <section className="mind81 fx91 mem92">
 <header><button className="btn-glass" onClick={()=>go('#/sticker-box')}>‹ ตู้สติ๊กเกอร์</button><button className="btn-glass" onClick={()=>go('#/vault')}>ตู้ของฉัน ›</button></header>
 <aside className="glass">
 <header><button onClick={()=>end(!last)}>{last?'ดูรอบก่อนสรุป':'ดูรอบสรุป'}</button><small>รอบ {pad92(last?s.rounds:s.rounds-1)} / {pad92(s.rounds)}</small></header>
 {preview?<VaultPreview pack={preview} expand={false}/>:<p role="alert">{result.error}</p>}
 <header><button className="btn-glass" disabled={!pack} onClick={()=>{if(pack)try{vault.save({slot:'summary',pack});tell('เก็บในหมวดสรุปแล้ว ♡')}catch(e){tell((e as Error).message)}}}>💾 เก็บเข้าตู้</button>
 <button className="jelly" disabled={!pack} onClick={()=>pack&&download(pack,pack.name)}>ส่งออก .json</button></header>
 <small role="status">{msg||'แตะบันทึกท้ายฉากเพื่อพับหรือกาง'}</small></aside>
 <div className="glass m81-edit">
 <div><small>MEMORY　✧　92</small><h2>สมุดท้ายฉาก</h2>แสดงเลขรอบทุกคำตอบ สรุปเมื่อครบแล้วเริ่ม 01 ใหม่</div>
 <label>ชื่อชิ้นงาน<input className="field" maxLength={60} value={s.name} onChange={e=>patch({name:e.target.value})}/></label>
 <label>สรุปทุก<select className="field" value={s.rounds} onChange={e=>{patch({rounds:+e.target.value});end(true)}}>{[4,5,6,7,8].map(n=><option key={n} value={n}>{n} รอบ</option>)}</select></label>
 <label>ธีม<select className="field" value={s.theme} onChange={e=>patch({theme:+e.target.value})}>{themes92.map(([v],i)=><option key={v} value={i}>{v}</option>)}</select></label>
 <fieldset><legend>บันทึกเหตุการณ์ทุกรอบ พร้อมกับ</legend>
 {(['bond','thread','open'] as const).map((k,i)=><label key={k}><input type="checkbox" checked={s[k]} onChange={()=>patch({[k]:!s[k]})}/> {['ความสัมพันธ์','ปมค้าง','กางสมุดตั้งแต่แรก'][i]}</label>)}</fieldset>
 <label>Prefix<input className="field" maxLength={10} value={s.prefix} onChange={e=>patch({prefix:e.target.value})}/></label>
 {pack&&<><label>พรอมต์สำหรับบอท<textarea className="field" readOnly rows={7} value={pack.prompt}/></label>
 <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(pack.prompt);tell('คัดลอกแล้ว')}catch{tell('เลือกข้อความแล้วคัดลอกได้เลย')}}}>คัดลอกพรอมต์</button></>}
 <small>เมื่อรวมในตู้ ให้ใช้จำนวนรอบและ Master Prompt ของชุด การนับจริงขึ้นกับคำตอบของบอท</small>
 </div></section>
}
