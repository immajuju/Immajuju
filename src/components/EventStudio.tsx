import {PaperEditor} from './Paper103';
import {eventLooks,paper103} from '../utils/paper103';
import React,{useMemo,useState} from 'react';
import type {Vault} from '../lib/vault';
import {event98,evaluate98,initial98,preset98,presets98,gates98,skins98,type Event98} from '../utils/events98';
import {downloadRubiiStylePackJson as download} from '../utils/rubiiStylePack';
import {VaultPreview} from './VaultPreview';

export function EventStudio({vault,go}:{vault:Vault;go:(s:string)=>void}){
 const [s,set]=useState(()=>preset98(0)),[facts,test]=useState(initial98);
 const [msg,tell]=useState(''),[mini,fold]=useState(false),[preview,show]=useState(false);
 const result=useMemo(()=>{try{return {pack:event98(s),error:''}}catch(e){return {pack:undefined,error:(e as Error).message}}},[s]);
 const {pack,error}=result;
 const hasArt=s.image||s.paper.background;
 const state=evaluate98(s,facts);
 function change(x:Partial<Event98>){set({...s,...x});tell('')}
 function field(key:'name'|'reward'|'body'|'trigger'|'start'|'cancel'|'metric'|'prefix'|'image',label:string){
  return <label>{label}<input className="field" maxLength={key==='image'?500:key==='prefix'?10:180} value={s[key]} onChange={e=>{change({[key]:e.target.value});if(key==='image')show(false)}}/></label>
 }
 return <section className="mind81 fx91 ev98">
 <header><button className="btn-glass" onClick={()=>go('#/sticker-box')}>‹ ตู้สติ๊กเกอร์</button><button className="btn-glass" onClick={()=>go('#/vault')}>ตู้ของฉัน ›</button></header>
 <aside className="glass">
 <header><button onClick={()=>fold(!mini)}>{mini?'เปิดพรีวิว':'ย่อพรีวิว'}</button>
 <button disabled={!s.enabled} onClick={()=>{test({...initial98,started:true,matched:true,value:s.limit});fold(false)}}>ลองผ่าน</button>
 <button onClick={()=>test(initial98)}>เริ่มใหม่</button></header>
 {!mini&&(pack&&state==='ปลดล็อก'&&(!hasArt||preview)?<VaultPreview pack={pack} expand allowEvents/>:<div className="ev98blank">{error||state}{pack&&hasArt&&state==='ปลดล็อก'&&<button className="btn-glass" onClick={()=>show(true)}>โหลดภาพตัวอย่าง</button>}</div>)}
 <header><button disabled={!pack} className="btn-glass" onClick={()=>{if(pack)try{vault.save({slot:'event',pack});tell('เก็บเข้าตู้แล้ว ♡')}catch(e){tell((e as Error).message)}}}>💾 เก็บเข้าตู้</button>
 <button className="jelly" disabled={!pack} onClick={()=>pack&&download(pack,pack.name)}>ส่งออก .json</button></header>
 <small role="status">{msg||error||'ห้องซ้อม · '+state}</small></aside>
 <div className="glass m81-edit">
 <div><small>EVENT STUDIO　✧　103</small><h2>เหตุการณ์พิเศษ</h2>หนึ่งชิ้นต่อหนึ่งเหตุการณ์ เก็บหลายชิ้นแล้วรวมในโต๊ะประจำบอท</div>
 <label>ประเภทเหตุการณ์<select className="field" value={s.i} onChange={e=>{
  if(JSON.stringify({...s,enabled:false})!==JSON.stringify(preset98(s.i))&&!confirm('เปลี่ยนต้นแบบและล้างค่าที่แก้ไว้?'))return;
  set(preset98(+e.target.value));test(initial98);tell('');show(false)
 }}>{presets98.map(([icon,name],i)=><option key={i} value={i}>{icon} {name}</option>)}</select></label>
 <label><input type="checkbox" checked={s.enabled} onChange={()=>{change({enabled:!s.enabled});test(initial98);show(false)}}/> เปิดใช้การ์ดนี้</label>
 <label>พรีเซต · {s.kind}<select className="field" value={s.look} onChange={e=>{const look=+e.target.value;change({look,skin:-1,paper:{...paper103(look,true),photo:s.image,position:s.paper.position,height:s.paper.height,background:s.paper.background}})}}>{eventLooks.map((t,i)=><option key={i} value={i}>{i+1} · {t}</option>)}</select></label>
 <small>แตะเปิดใช้การ์ด แล้วกด “ลองผ่าน” เพื่อดูตัวอย่างเมื่อถึงเงื่อนไข</small>
 {field('name','ชื่อการ์ด')}{field('reward','รางวัลหรือหัวข้อ')}{field('body','ข้อความที่เปิดเผย')}
 <fieldset><legend>เงื่อนไขการปลดล็อก</legend>
 {field('start','เริ่มเมื่อ')}{field('trigger','เหตุการณ์ที่ต้องเกิดจริง')}{field('cancel','ยกเลิกเมื่อ')}
 <label>เกณฑ์เพิ่มเติม<select className="field" value={s.gate} onChange={e=>{change({gate:+e.target.value,limit:4});test(initial98)}}>{gates98.map((g,i)=><option key={i} value={i}>{g}</option>)}</select></label>
 {s.gate===1&&field('metric','ชื่อเกจที่ใช้')}
 {!!s.gate&&<label>{['','คะแนนขั้นต่ำ','รอบที่ต้องการ 1–8','จำนวนรอบนับจากเริ่ม'][s.gate]}<input className="field" type="number" min={1} max={s.gate===2?8:100} value={s.limit||''} onChange={e=>change({limit:+e.target.value})}/></label>}
 <label><input type="checkbox" checked={s.once} onChange={()=>change({once:!s.once})}/> รับครั้งเดียวตลอดเรื่อง</label></fieldset>
 <fieldset><legend>ซ้อมด้วยตัวเอง</legend>
 {(['started','matched','cancelled','claimed'] as const).map((k,i)=><label key={k}><input type="checkbox" checked={facts[k]} onChange={()=>test({...facts,[k]:!facts[k]})}/> {['เริ่มแล้ว','เกิดเหตุการณ์แล้ว','ถูกยกเลิก','ได้รับไปแล้ว'][i]}</label>)}
 {!!s.gate&&<label>{s.gate===1?'คะแนนตอนนี้':'รอบปัจจุบัน'}<input type="number" className="field" min={s.gate===1?0:1} value={facts.value} onChange={e=>test({...facts,value:+e.target.value})}/></label>}
 <button className="btn-glass" disabled={!pack||state!=='ปลดล็อก'} onClick={()=>test({...facts,claimed:true,matched:false})}>รับแล้ว · จำลองรอบถัดไป</button>
 <small>ผลซ้อมอยู่ในหน้านี้เท่านั้น บอทใน Rubii ใช้พรอมต์และประวัติที่มองเห็นเพื่อตัดสินใจ</small></fieldset>
 <label>โทนสี<select className="field" value={s.skin} onChange={e=>{const skin=+e.target.value;const [,bg,ink,accent]=skins98[skin];change({skin,paper:{...s.paper,bg,ink,accent,edge:accent}})}}><option value="-1" disabled>สีตามพรีเซตหรือกำหนดเอง</option>{skins98.map(([label],i)=><option key={i} value={i}>{label}</option>)}</select></label>
 <label><input type="checkbox" checked={s.fold} onChange={()=>change({fold:!s.fold})}/> แตะเปิดอ่าน</label>
 <PaperEditor event a={s.paper} set={paper=>{if(paper.photo!==s.image||paper.background!==s.paper.background)show(false);change({paper,image:paper.photo,skin:-1})}}/>
 <small>ผู้รับ JSON จะเห็นเนื้อหาและ URL ทั้งหมด แม้พับการ์ดไว้ ภาพอาจโหลดเมื่อการ์ดปรากฏใน Rubii</small>
 {field('prefix','Prefix')}
 {pack&&<><label>พรอมต์กำกับเหตุการณ์<textarea className="field" rows={7} readOnly value={pack.prompt}/></label>
 <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(pack.prompt);tell('คัดลอกแล้ว')}catch{tell('เลือกข้อความในช่องแล้วคัดลอก')}}}>คัดลอกพรอมต์</button></>}
 </div></section>
}
