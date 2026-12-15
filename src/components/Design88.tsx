import {Look107} from './Look107'
import {ruleKey107} from '../utils/look107'
import {rooms} from '../utils/mind81'
import React,{useState} from 'react';
import {themes,categories,layouts,motions,base88,type Paint,type Design} from '../utils/design88';
import {mind,mindFonts} from '../utils/mind81';
export type Recipe88=Required<Parameters<typeof mind>>;
type Saved={name:string;recipe:Recipe88};
function read(key:string):Saved[]{
 const rows=JSON.parse(localStorage.getItem(key)||'[]');
 if(!Array.isArray(rows))throw Error('อ่านสูตรไม่ได้');
 return rows;
}
export function DesignPanel({pack,recipe,scope,enabled,change,restore,ready,initial}:{pack?:ReturnType<typeof mind>['pack'];recipe:Recipe88;scope:string;enabled:boolean[];change:(v:Design,theme?:number)=>void;restore:(r:Recipe88)=>void;ready:boolean;initial:boolean}){
 const [s,,,,,,,d]=recipe;
 const [selected,pick]=useState(-1),[name,title]=useState(''),[msg,tell]=useState('');
 const key='immajuju.footer88.'+scope;
 const [saved,show]=useState<Saved[]>(()=>{try{return read(key)}catch{return []}});
 const order=d.order.filter(n=>enabled[n]),i=enabled[selected]?selected:order[0];
 const targets:[string,string][]=[]
 for(const tag of pack?.tags.slice(1)||[]){
  const k=tag.name.slice(s.prefix.length+1)
  targets.push(['t:'+k,rooms.find(x=>x[0]===k)?.[1]||tag.html.match(/<summary[^>]*>([^<]+)/)?.[1]||k])
 }
 for(const r of pack?.regex_rules||[]){
  const k=ruleKey107(r.name)
  if(!targets.some(x=>x[0]===k))targets.push([k,r.replacement.replace(/<[^>]+>/g,' ').replace(/\$\d+/g,'').trim().slice(0,30)||k.slice(2)])
 }
 const [,bg,accent,ink]=themes[s.palette];
 const paint=d.styles[i]||{bg,accent,ink,font:'',border:1,shadow:0};
 const patch=(v:Partial<Design>)=>change({...d,...v});
 const style=(v:Partial<Paint>)=>patch({styles:{...d.styles,[i]:{...paint,...v}}});
 function move(from:number,to:number){
  if(from===to||!enabled[to])return;
  const list=[...d.order];list.splice(list.indexOf(from),1);list.splice(d.order.indexOf(to),0,from);
  patch({order:list});
 }
 function persist(remove=false){
  try{
   const label=name.trim();
   if(!label)throw Error('ตั้งชื่อสูตรก่อน');
   const list=read(key),other=list.filter(row=>row.name!==label);
   if(remove&&other.length===list.length)throw Error('ไม่พบชื่อสูตรนี้');
   if(other.length!==list.length&&!confirm((remove?'ลบสูตร ':'บันทึกทับสูตร ')+label+'?'))return;
   const next=remove?other:[{name:label,recipe},...other];
   const raw=JSON.stringify(next);localStorage.setItem(key,raw);show(JSON.parse(raw));tell(remove?'ลบสูตรแล้ว':'บันทึกในเครื่องแล้ว ♡');
  }catch(e){tell(e instanceof DOMException?'บันทึกไม่ได้ ตรวจพื้นที่หรือสิทธิ์ของเบราว์เซอร์':(e as Error).message)}
 }
 return <details className="design88" open={initial}>
 <summary>🎀 แต่ง Footer · ธีมและสูตรของฉัน</summary>
 <small>เลือกธีมเพื่อเปลี่ยนสี ฟอนต์ โครงและการเคลื่อนไหว สีที่ตั้งแยกหมวดยังคงเดิม</small>
 <Look107 targets={targets} look={d.look107||{}} update={look107=>patch({look107})} theme={s.palette} shape={d.layout} choose={n=>change(d,n)} frame={layout=>patch({layout})}/>
 <label>ตอนเปิดกล่อง<select className="field" value={d.motion} onChange={e=>patch({motion:+e.target.value})}>{motions.map((x,n)=><option key={x} value={n}>{x}</option>)}</select></label>
 <h3>เรียงหมวดที่เปิดใช้</h3>
 <small>ลากที่ ⠿ หรือใช้ลูกศร แตะชื่อเพื่อแต่งแยกหมวด</small>
 {order.map((n,j)=><div className="d88-row" key={n} data-cat={n}>
 <button aria-label={'ลาก '+categories[n]} className="d88-grip"
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.classList.add('moving')}}
 onPointerMove={e=>{
  if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
  const el=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('.d88-row');
  if(el)move(n,Number(el.dataset.cat));
 }}
 onLostPointerCapture={e=>e.currentTarget.classList.remove('moving')}>⠿</button>
 <button aria-pressed={n===i} onClick={()=>pick(n)}>{categories[n]}{d.styles[n]?' ✦':''}</button>
 <button aria-label={'เลื่อนขึ้น '+categories[n]} disabled={!j} onClick={()=>move(n,order[j-1])}>↑</button>
 <button aria-label={'เลื่อนลง '+categories[n]} disabled={j===order.length-1} onClick={()=>move(n,order[j+1])}>↓</button>
 </div>)}
 {i!==undefined&&<fieldset><legend>แต่ง {categories[i]}</legend>
 <div className="d88-colors">{(['bg','ink','accent'] as const).map((k,j)=><label key={k}>{['พื้น','ข้อความ','สีเน้น'][j]}<input type="color" value={paint[k]} onChange={e=>style({[k]:e.target.value})}/></label>)}</div>
 <label>ฟอนต์หมวดนี้<select className="field" value={paint.font} onChange={e=>style({font:e.target.value})}><option value="">ตามธีม</option>{mindFonts.map(f=><option value={f.id} key={f.id}>{f.label}</option>)}</select></label>
 <label>กรอบ {paint.border} px<input type="range" min="0" max="3" value={paint.border} onChange={e=>style({border:+e.target.value})}/></label>
 <label>เงา {paint.shadow} px<input type="range" min="0" max="12" step="4" value={paint.shadow} onChange={e=>style({shadow:+e.target.value})}/></label>
 <button className="btn-glass" onClick={()=>{const styles={...d.styles};delete styles[i];patch({styles})}}>คืนค่าหมวดนี้ตามธีม</button>
 </fieldset>}
 <button className="btn-glass" onClick={()=>patch({order:base88.order})}>คืนลำดับเดิม</button>
 <h3>สูตร Footer ในเครื่องนี้</h3>
 <small>เก็บข้อมูลทุกหมวดรวมที่ปิดไว้และลิงก์รูปในเบราว์เซอร์นี้ เลือกสูตรเพื่อโหลดแทนงานที่เปิดอยู่</small>
 <select className="field" aria-label="เปิดสูตร Footer" value="" onChange={e=>{
 const item=saved[+e.target.value];
 if(!item||!confirm('เปิดสูตรนี้แทนงานที่กำลังแก้ไข?'))return;
 try{mind(...item.recipe);restore(item.recipe);title(item.name);tell('เปิดสูตรแล้ว')}catch{tell('ข้อมูลสูตรไม่สมบูรณ์')}
 }}><option disabled value="">เปิดสูตรที่บันทึก ({saved.length})</option>{saved.map((x,n)=><option value={n} key={x.name}>{x.name}</option>)}</select>
 <input className="field" aria-label="ชื่อสูตร Footer" placeholder="เช่น ชา · หลังฝนตก" maxLength={64} value={name} onChange={e=>{title(e.target.value);tell('')}}/>
 <div className="m81-list"><button className="jelly" disabled={!ready} onClick={()=>persist()}>บันทึกสูตร</button>
 <button className="btn-glass" disabled={!saved.some(x=>x.name===name.trim())} onClick={()=>persist(true)}>ลบสูตร</button></div>
 <small role="status">{msg}</small></details>
}
