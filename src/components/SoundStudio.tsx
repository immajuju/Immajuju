import React,{useEffect,useMemo,useState} from 'react';
import type {Vault} from '../lib/vault';
import {downloadRubiiStylePackJson} from '../utils/rubiiStylePack';
import {effects91,frequency91,sound91,soundFonts,start91,tones91,type Sound91} from '../utils/sound91';
export function SoundStudio({scope,vault,go}:{scope:string;vault:Vault;go:(path:string)=>void}){
 const storage='immajuju.sound91.'+scope;
 const [s,set]=useState<Sound91>(()=>{
  try{
   const v=JSON.parse(localStorage.getItem(storage)||'null');
   if(v?.items?.length===effects91.length){sound91(v);return v}
  }catch{}
  return start91;
 });
 const [i,pick]=useState(0),[all,show]=useState(false),[light,day]=useState(false),[repeat,replay]=useState(0),[msg,tell]=useState(''),[saved,status]=useState('');
 const a=s.items[i],key=s.prefix+'_'+effects91[i][0];
 const result=useMemo(()=>{try{return {...sound91(s),error:''}}catch(e){return {pack:undefined,cards:[],error:(e as Error).message}}},[s]);
 const {pack,cards}=result;
 useEffect(()=>{if(!pack){status('ร่างยังไม่บันทึก');return}
  try{localStorage.setItem(storage,JSON.stringify(s));status('บันทึกร่างในเครื่องแล้ว')}catch{status('บันทึกร่างไม่ได้')}
 },[s,pack,storage]);
 function patch(v:Partial<Sound91>){set({...s,...v});tell('')}
 function edit(v:Partial<typeof a>){patch({items:s.items.map((item,n)=>n===i?{...item,...v}:item)})}
 const active=s.items.slice(0,i).filter(x=>x.on).length;
 const doc=pack?'<style>'+pack.css+'</style><style>body{padding:10px;margin:0;font:15px/1.9 system-ui;overflow-wrap:anywhere;background:'+(light?'#fffaf6;color:#38293a':'#292536;color:#fff5fc')+'}article{padding:9px 12px;border-radius:16px;margin-bottom:6px;background:#a181ab1c}</style>'+
 (all?cards:a.on?[cards[active]]:['ปิดเอฟเฟกต์นี้อยู่']).map(c=>'<article>'+c+'</article>').join(''):'';
 async function copy(text:string){try{await navigator.clipboard.writeText(text);tell('คัดลอกแล้ว ♡')}catch{tell('เลือกข้อความในช่องแล้วคัดลอกเองได้เลย')}}
 return <section className="mind81 fx91">
 <header><button className="btn-glass" onClick={()=>go('#/sticker-box')}>‹ ตู้สติ๊กเกอร์</button><button className="btn-glass" onClick={()=>go('#/vault')}>ตู้ของฉัน ›</button></header>
 <aside className="glass">
 <header><button onClick={()=>show(!all)}>{all?'ดูชิ้นเดียว':'ดูทั้งหมด'}</button><button onClick={()=>replay(repeat+1)}>↻ เล่นซ้ำ</button><button onClick={()=>day(!light)}>{light?'☾ มืด':'☀ สว่าง'}</button></header>
 {pack?<iframe title="ตัวอย่าง Sound FX" sandbox="" referrerPolicy="no-referrer" key={repeat} srcDoc={doc}/>:<p role="alert">{result.error}</p>}
 <header><button className="btn-glass" disabled={!pack} onClick={()=>{if(pack)try{vault.save({slot:'dialog',pack});tell('เก็บในหมวดบทพูดแล้ว ♡')}catch(e){tell((e as Error).message)}}}>💾 เก็บเข้าตู้</button>
 <button className="jelly" disabled={!pack} onClick={()=>pack&&downloadRubiiStylePackJson(pack,pack.name)}>ส่งออก .json</button></header>
 <small role="status">{msg||saved}</small>
 </aside>
 <div className="glass m81-edit">
 <div><small>SOUND FX　✧　{pack?.tags.length||0} / 7</small><h2>เสียงระหว่างบรรทัด</h2>
 <small>เอฟเฟกต์ข้อความฝั่งบอท ไม่มีเสียงจริง แตะชื่อเพื่อแต่ง ติ๊กเพื่อส่งออก</small></div>
 <div className="fx91-choices">{effects91.map(([id,label],j)=><div className="chat86-tab" key={id}>
 <input type="checkbox" checked={s.items[j].on} aria-label={'เปิด'+label} onChange={()=>{patch({items:s.items.map((t,n)=>j===n?{...t,on:!t.on}:t)});pick(j);show(false)}}/>
 <button className="btn-glass" aria-pressed={i===j} onClick={()=>{pick(j);show(false);tell('')}}>{label}</button></div>)}</div>
 <fieldset><legend>{effects91[i][1]}</legend>
 <label>วลีในตัวอย่างและพรอมต์<input className="field" value={a.text} maxLength={80} onChange={e=>edit({text:e.target.value})}/></label>
 <label>สีข้อความ · {a.color}<input type="color" value={a.color} onChange={e=>edit({color:e.target.value})}/></label>
 <label>ขนาด {a.size} px<input type="range" min="12" max="28" value={a.size} onChange={e=>edit({size:+e.target.value})}/></label>
 <label><input type="checkbox" checked={a.motion} disabled={s.still} onChange={()=>edit({motion:!a.motion})}/> เคลื่อนไหว</label>
 {a.motion&&!s.still&&<label>ระยะเวลาต่อจังหวะ {a.speed} ms<input type="range" min="60" max="2000" step="10" value={a.speed} onChange={e=>edit({speed:+e.target.value})}/></label>}
 {a.on&&pack&&<><textarea aria-label="แท็กตัวอย่าง" className="field" readOnly rows={2} value={'<'+key+'>'+a.text.trim()+'</'+key+'>'}/>
 <button className="btn-glass" onClick={()=>copy('<'+key+'>'+a.text.trim()+'</'+key+'>')}>คัดลอกแท็ก</button></>}
 </fieldset>
 <h3>ใช้กับทั้งชุด</h3>
 <div className="m81-list">{tones91.map(([label,...colors],n)=><button key={label} className="btn-glass" onClick={()=>{patch({items:s.items.map((x,j)=>({...x,color:colors[j]}))});day(n===2);show(true)}}>{label}</button>)}</div>
 <label><input type="checkbox" checked={s.still} onChange={()=>patch({still:!s.still})}/> ปิดการเคลื่อนไหวทั้งชุด</label>
 <label>ฟอนต์<select className="field" value={s.font} onChange={e=>patch({font:e.target.value})}>{soundFonts.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
 <label>ชื่อผลงาน<input className="field" maxLength={60} value={s.name} onChange={e=>patch({name:e.target.value})}/></label>
 <label>Prefix<input className="field" value={s.prefix} maxLength={10} onChange={e=>patch({prefix:e.target.value})}/></label>
 <label>ความถี่ในพรอมต์<select className="field" value={s.frequency} onChange={e=>patch({frequency:+e.target.value})}>{frequency91.map((v,n)=><option key={v} value={n}>{v}</option>)}</select></label>
 {pack&&<details open><summary>พรอมต์กำกับ Sound FX</summary>
 <textarea className="field" rows={7} readOnly value={pack.prompt}/>
 <button className="btn-glass" onClick={()=>copy(pack.prompt)}>คัดลอกพรอมต์</button>
 <small>ถ้ารวมชิ้นงานในตู้ ให้ใช้ Master Prompt ของชุดเพื่อให้ชื่อแท็กตรงกับ Prefix ล่าสุด</small></details>}
 </div></section>
}
