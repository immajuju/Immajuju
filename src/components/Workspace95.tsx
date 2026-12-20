import React,{useEffect,useState,useMemo,useRef} from 'react';
import {createPortal} from 'react-dom';
import type {Vault} from '../lib/vault';
import {combine,slots,order,type Outfit} from '../utils/vaultPack';
import {clean95,fonts95,next95,palette95,snapshot95,style95,type Look95} from '../utils/workspace95';
import {settings} from '../utils/masterPrompt';
import {scene93} from '../utils/scene93';
import {downloadRubiiStylePackJson} from '../utils/rubiiStylePack';
import {VaultPreview} from './VaultPreview';
import {MasterPrompt} from './MasterPrompt';
import {Character79} from './Character79';
import {Assets80} from './Assets80';
const blank=():Outfit=>({name:'',items:[],rounds:4});
const tabs=['ชิ้นงาน','ธีม','ตัวละคร','พรอมต์','ประวัติ'];
export function Workspace95({scope,vault,go}:{scope:string;vault:Vault;go:(s:string)=>void}){
 const {pieces,outfits}=vault;
 const key='immajuju.desk95.'+scope;
 const [draft,set]=useState<Outfit>(blank),[id,select]=useState(''),[base,baseline]=useState('');
 const [tab,page]=useState(0),[msg,tell]=useState(''),[search,find]=useState(''),[filter,only]=useState('');
 const [round,turn]=useState(1),[mini,fold]=useState(false),[dirty,mark]=useState(false);
 const [resume,offer]=useState(()=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}});
 const [events,enable]=useState(false);
 const [peek,view]=useState("");
 const root=useRef<HTMLDivElement>(null);
 const look=clean95(draft.look),s=settings(draft.master);
 useEffect(()=>{
  const v=window.visualViewport,old=document.body.style.overflow;
  const resize=()=>{if(root.current){root.current.dataset.keyboard=String((v?.height||innerHeight)<innerHeight*0.78);root.current.style.height=(v?.height||innerHeight)+'px';root.current.style.top=(v?.offsetTop||0)+'px'}};
  document.body.style.overflow='hidden';resize();v?.addEventListener('resize',resize);v?.addEventListener('scroll',resize);
  return ()=>{document.body.style.overflow=old;v?.removeEventListener('resize',resize);v?.removeEventListener('scroll',resize)};
 },[]);
 useEffect(()=>{
  if(!dirty)return;
  try{localStorage.setItem(key,JSON.stringify({id,base,draft:snapshot95(draft)}))}
  catch{tell('พื้นที่เต็ม · ร่างยังไม่บันทึก')}
 },[draft,id,base,dirty,key]);
 function clear(){offer(null);try{localStorage.removeItem(key)}catch{}}
 function patch(x:Partial<Outfit>){view("");set({...draft,...x});mark(true);tell('');offer(null)}
 function theme(x:Partial<Look95>){patch({look:{...look,...x}})}
 function load(k:string){
  if((dirty||resume)&&!confirm('ทิ้งการแก้ไขที่ยังไม่บันทึกแล้วเปิดชุดอื่น?'))return;
  enable(false);view("");clear();mark(false);select(k);baseline(k?JSON.stringify(outfits[k]):'');set(outfits[k]||blank());turn(1);tell('');page(0);only('');find('');
 }
 const selected=draft.items.map(k=>pieces[k]).filter(Boolean);
 const colors=useMemo(()=>palette95(selected),[draft.items,pieces]);
 const result=useMemo(()=>{
  try{
   const list=draft.items.map(k=>{if(!pieces[k])throw Error('ไม่พบชิ้นงาน ลองซิงก์หรือถอดชิ้นที่หาย');return style95(pieces[k],k,draft.look)});
   const z=combine(draft.name.trim()||'ตัวอย่าง',list,draft.rounds,settings(draft.master));
   return {...z,preview:{...z.pack,sample:scene93(z.blocks,Math.min(round,draft.rounds),draft.rounds,events).sample}};
  }catch(e){return {error:(e as Error).message,pack:undefined,preview:undefined,report:undefined,changes:undefined}}
 },[draft,pieces,round,events]);
 function store(copy=false){
  try{
   if(!draft.name.trim())throw Error('ตั้งชื่อบอทก่อน');
   if(selected.length!==draft.items.length)throw Error('ชิ้นงานยังไม่ครบ รอซิงก์หรือนำรายการที่หายออกก่อนบันทึก');
   const conflict=id&&base!==JSON.stringify(outfits[id]);
   const fork=copy||!!conflict;
   let name=draft.name.trim(),n=1;
   while(Object.entries(outfits).some(([k,o])=>(fork||k!==id)&&o.name===name))name=draft.name.trim()+' · '+(++n);
   const data=next95({...draft,name},fork?undefined:outfits[id]);
   const k=vault.save(data,fork||!id?undefined:id,fork||!id?undefined:base);
   select(k);baseline(JSON.stringify(data));set(data);mark(false);clear();
   tell(conflict?'พบรุ่นใหม่ เก็บงานนี้แยกเป็น '+name:'บันทึก '+name+' แล้ว');
  }catch(e){tell((e as Error).message)}
 }
 function toggle(k:string){
  const items=draft.items,first=!items.some(x=>pieces[x]?.slot==='summary');
  const n=pieces[k]?.pack.intro.match(/^Memory Studio · ([1-8])$/);
  patch({items:items.includes(k)?items.filter(x=>x!==k):[...items,k],rounds:!id&&first&&n?+n[1]:draft.rounds});
 }
 const current=outfits[id];
 const single=tab===0&&peek?pieces[peek]?.pack:undefined;
 const onList=Object.entries(pieces).filter(([k,p])=>(!filter||filter===p.slot)&&p.pack.name.toLowerCase().includes(search.trim().toLowerCase()));
 return createPortal(<div className="desk95" ref={root} role="dialog" aria-modal="true" aria-label="โต๊ะประจำบอท">
 <header><button onClick={()=>go('#/vault')}>‹ ตู้</button><strong className="dh-work">ห้องตัวละคร</strong>
 <select aria-label="เปิดบอท" value={id} onChange={e=>load(e.target.value)}><option value="">บอทใหม่</option>{Object.entries(outfits).map(([k,o])=><option key={k} value={k}>{o.name}</option>)}</select>
 <button onClick={()=>load('')} aria-label="สร้างบอทใหม่">＋</button>
 <button className="jelly" onClick={()=>store()}>บันทึก</button></header>
 <div className="w95body">
 <aside data-mini={mini}><small className="dh-sign">THE FITTING MIRROR　·　{draft.name||"ตัวละครใหม่"}</small>
 <div className="w95row"><button onClick={()=>fold(!mini)}>{mini?'เปิดพรีวิว':'ย่อพรีวิว'}</button>
 {single?<button onClick={()=>view('')}>กลับไปดูทั้งชุด</button>:<><select aria-label="รอบพรีวิว" value={Math.min(round,draft.rounds)} onChange={e=>turn(+e.target.value)}>{Array.from({length:draft.rounds},(_,i)=><option key={i} value={i+1}>รอบ {i+1} / {draft.rounds}</option>)}</select>
 <button onClick={()=>turn(Math.min(round,draft.rounds)%draft.rounds+1)}>ถัดไป ›</button></>}</div>
 {!mini&&(single?<VaultPreview pack={single}/>:result.preview?result.preview.sample.trim()?<VaultPreview pack={result.preview} allowEvents={events}/>:<div className="w95empty">ยังไม่มีการ์ดในรอบนี้</div>:<div className="w95empty">{draft.items.length?result.error:'เปิดลิ้นชักชิ้นงานแล้วเลือกของตกแต่งให้ตัวละคร'}</div>)}
 </aside>
 <section>
 <nav>{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>{view("");page(i)}}>{t}</button>)}</nav>
 <div className="w95edit" key={tab}>
 {resume?.draft&&<div className="w95row"><button onClick={()=>{select(resume.id);baseline(resume.base);set(resume.draft);mark(true);offer(null)}}>เปิดร่างล่าสุด · {resume.draft.name||'บอทใหม่'}</button><button onClick={clear}>ลบร่าง</button></div>}
 {tab===0&&<>
 {selected.some(x=>x.slot==='event')&&<label><input type="checkbox" checked={events} onChange={()=>{view('');enable(!events)}}/> จำลองเหตุการณ์ที่ผ่าน · อาจโหลดภาพ</label>}
 <label>ชื่อบอทหรือชุด<input maxLength={80} placeholder="เช่น คชา · คืนฝนตก" value={draft.name} onChange={e=>patch({name:e.target.value})}/></label>
 <div className="w95row"><b>บนโต๊ะ {draft.items.length} ชิ้น</b>
 <label>รอบสรุป <select value={draft.rounds} onChange={e=>{turn(1);patch({rounds:+e.target.value})}}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label></div>
 {draft.items.map((k,i)=><div key={k} className="w95row"><span>{pieces[k]?.pack.name||'ไม่พบชิ้นงาน'}</span>
 <button aria-label="เลื่อนขึ้น" disabled={!i} onClick={()=>{const items=draft.items.slice();items.splice(i,1);items.splice(i-1,0,k);patch({items})}}>↑</button>
 <button aria-label="ถอดชิ้นงาน" onClick={()=>toggle(k)}>×</button></div>)}
 <small>พรีวิวเรียงตามหมวด ลำดับที่เลือกใช้ภายในหมวดเดียวกัน</small>
 <div className="w95row"><input type="search" placeholder="ค้นในตู้" value={search} onChange={e=>find(e.target.value)}/>
 <select aria-label="กรองชิ้นงาน" value={filter} onChange={e=>only(e.target.value)}><option value="">ทุกหมวด</option>{order.map(k=><option key={k} value={k}>{slots[k]}</option>)}</select></div>
 {onList.map(([k,p])=><div className="w95row" key={k}><button className="w95item" aria-pressed={draft.items.includes(k)} onClick={()=>toggle(k)}>{draft.items.includes(k)?'✓':'＋'} {p.pack.name}<small>{slots[p.slot]}</small></button><button aria-pressed={peek===k} onClick={()=>{fold(false);view(peek===k?'':k)}}>ดูชิ้นนี้</button></div>)}
 {!onList.length&&<small>ไม่มีชิ้นงานที่ตรงกัน</small>}
 <button onClick={()=>go('#/sticker-box')}>ไปสร้างชิ้นงานในสตูดิโอ ›</button>
 </>}
 {tab===1&&<>
 <label>ฟอนต์ร่วม<select value={look.font} onChange={e=>theme({font:e.target.value})}><option value="">ตามต้นฉบับ</option>{fonts95.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
 <label><input type="checkbox" checked={look.still} onChange={()=>theme({still:!look.still})}/> หยุดแอนิเมชัน CSS ทั้งชุด</label>
 <b>คงธีมเดิมให้ชิ้นที่ติ๊กไว้</b>
 {draft.items.map(k=><label key={k}><input type="checkbox" checked={look.locks.includes(k)} onChange={()=>theme({locks:look.locks.includes(k)?look.locks.filter(x=>x!==k):[...look.locks,k]})}/> {pieces[k]?.pack.name}</label>)}
 <div className="w95row"><b>เปลี่ยนสีร่วม</b><button onClick={()=>theme({colors:{}})}>คืนสีเดิม</button></div>
 <small>แทนสี HEX ใน CSS ทุกจุดที่ใช้สีเดียวกัน คงความโปร่งใสเดิม</small>
 {colors.map(([k,n])=><div className="w95row" key={k}><span>{k} · {n} จุด</span><input aria-label={k} type="color" value={look.colors[k]||k} onChange={e=>theme({colors:{...look.colors,[k]:e.target.value}})}/><button onClick={()=>{const colors={...look.colors};delete colors[k];theme({colors})}}>คืน</button></div>)}
 </>}
 {tab===2&&<><Character79 s={s} patch={x=>patch({master:{...s,...x}})}/><Assets80 s={s} outfits={outfits} patch={x=>patch({master:{...s,...x}})}/></>}
 {tab===3&&<><MasterPrompt value={s} change={master=>patch({master})} report={result.report} outfits={outfits}/>{result.changes?.map((v,i)=><small key={i}>{v}</small>)}</>}
 {tab===4&&<>
 <button onClick={()=>store(true)}>บันทึกเป็นสำเนา</button>
 <small>เก็บ 5 รุ่นก่อนหน้า พร้อมสูตรและรายการอ้างอิงชิ้นงาน กู้แล้วกดบันทึกเพื่อยืนยัน</small>
 {current?.history?.map((h,i)=><button key={i} onClick={()=>{set(h.recipe);mark(true);turn(1);tell('เปิดรุ่นเดิมแล้ว กดบันทึกเพื่อใช้')}}>{h.recipe.name} · {h.recipe.items.length} ชิ้น · {new Date(h.at).toLocaleString('th-TH')}</button>)}
 {!!current?.history?.length&&<button onClick={()=>{if(confirm('ล้างประวัติชุดที่บันทึกไว้?'))try{const v={...current,history:[]};vault.save(v,id,base);baseline(JSON.stringify(v));tell('ล้างประวัติแล้ว')}catch(e){tell((e as Error).message)}}}>ล้างประวัติ</button>}
 </>}
 </div></section></div>
 <footer><small role="status">{msg||result.error||(dirty?'ร่างในเครื่อง · ':'')+vault.status}</small>
 <button className="jelly" disabled={!result.pack||!draft.name.trim()} onClick={()=>{if(result.pack)downloadRubiiStylePackJson(result.pack,draft.name)}}>ส่งออก .json</button></footer>
 </div>,document.body)
}
