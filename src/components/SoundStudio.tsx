import '../styles/music155.css';
import {generateFontCss} from '../data/fonts';
import {Fonts103} from './Paper103';
import React,{useEffect,useMemo,useState} from 'react';
import type {Vault} from '../lib/vault';
import {downloadRubiiStylePackJson} from '../utils/rubiiStylePack';
import {effects91,frequency91,sound91,start91,tones91,type Sound91} from '../utils/sound91';
export function SoundStudio({scope,vault,go}:{scope:string;vault:Vault;go:(path:string)=>void}){
 const storage='immajuju.sound91.'+scope;
 const [s,set]=useState<Sound91>(()=>{
  try{
   const v=JSON.parse(localStorage.getItem(storage)||'null');
   if(v?.items?.length===effects91.length){sound91(v);return v}
  }catch{}
  return {...start91,items:start91.items.map((x,n)=>({...x,color:tones91[2][n+1],speed:n===2?700:x.speed}))};
 });
 const [i,pick]=useState(2),[all,show]=useState(false),[light,day]=useState(true),[repeat,replay]=useState(0),[msg,tell]=useState(''),[saved,status]=useState('');
 const a=s.items[i],key=s.prefix+'_'+effects91[i][0];
 const result=useMemo(()=>{try{return {...sound91(s),error:''}}catch(e){return {pack:undefined,cards:[],error:(e as Error).message}}},[s]);
 const {pack,cards}=result;
 useEffect(()=>{if(!pack){status('ร่างยังไม่บันทึก');return}
  try{localStorage.setItem(storage,JSON.stringify(s));status('บันทึกร่างในเครื่องแล้ว')}catch{status('บันทึกร่างไม่ได้')}
 },[s,pack,storage]);
 function patch(v:Partial<Sound91>){past([...history.slice(-39),s]);future([]);set({...s,...v});tell('')}
 function edit(v:Partial<typeof a>){patch({items:s.items.map((item,n)=>n===i?{...item,...v}:item)})}
 const active=s.items.slice(0,i).filter(x=>x.on).length;
 const doc=pack?'<style>'+pack.css+'</style><style>@media(prefers-reduced-motion:reduce){*{animation:none!important}}body{padding:10px;margin:0;font:15px/1.9 system-ui;overflow-wrap:anywhere;background:'+(light?'#fffaf6;color:#38293a':'#292536;color:#fff5fc')+'}article{padding:9px 12px;border-radius:16px;margin-bottom:6px;background:#a181ab1c}</style>'+
 (all?cards:a.on?[cards[active]]:['ปิดเอฟเฟกต์นี้อยู่']).map(c=>'<article>'+c+'</article>').join(''):'';
 async function copy(text:string){try{await navigator.clipboard.writeText(text);tell('คัดลอกแล้ว ♡')}catch{tell('เลือกข้อความในช่องแล้วคัดลอกเองได้เลย')}}
 const [history,past]=useState<Sound91[]>([]),[next,future]=useState<Sound91[]>([])
 const [tab,change]=useState(0),[open,lift]=useState(false),[row,shift]=useState(0)
 const shelf=React.useRef<HTMLDivElement>(null)
 const art='/juju-v155/'
 const icons=['0','1','heart','3'].map(k=>art+k+'.webp').concat(['/juju-v1511/sound.webp','/juju-v150/moon.webp','/juju-v1511/events.webp'])
 const moving=a.motion&&!s.still
 const font=generateFontCss(s.font)
 const effect=effects91[i]
 const tag='<'+key+'>'+a.text.trim()+'</'+key+'>'
 const pale=parseInt(a.color.slice(1,3),16)*.3+parseInt(a.color.slice(3,5),16)*.6+parseInt(a.color.slice(5),16)*.1>164
 const style={'--tempo':a.speed+'ms','--conduct':Math.max(280,a.speed)+'ms','--from':effect[5],'--to':effect[6],'--ink':a.color,'--size':a.size/17,'--face':font.bodyFontFamily.replace(' !important','')} as React.CSSProperties
 // Decode the same DOM images that will be revealed, including on a cold cache.
 const box=React.useRef<HTMLDivElement>(null)
 const [ready,mark]=useState<'loading'|'ready'|'failed'>('loading')
 const [pending,queue]=useState(false)
 const [attempt,retry]=useState(0)
 const part=(name:string)=>art+name+'.webp'+(attempt?'?retry='+attempt:'')
 useEffect(()=>{
  let active=true
  const images=Array.from(box.current!.querySelectorAll<HTMLImageElement>('img[data-part]'))
  Promise.all(images.map(img=>img.decode())).then(()=>{
   if(active)mark('ready')
  }).catch(()=>{
   if(active){mark('failed');queue(false)}
  })
  return ()=>{active=false}
 },[attempt])
 useEffect(()=>{
  if(pending&&ready==='ready'){
   queue(false);lift(true);replay(r=>r+1);change(2)
  }
 },[pending,ready])
 function playAgain(){
  box.current?.querySelector('.inside155')?.getAnimations({subtree:true}).forEach(animation=>{animation.currentTime=0})
  replay(r=>r+1)
 }
 function wind(){
  if(open){playAgain();change(2);return}
  if(ready==='failed'){mark('loading');retry(n=>n+1)}
  queue(true)
 }
 function restore(back:boolean){
  const stack=back?history:next
  if(!stack.length)return
  set(stack[stack.length-1]);tell('')
  past(back?history.slice(0,-1):[...history,s])
  future(back?[...next,s]:next.slice(0,-1))
 }
 function save(){
  if(!pack)return
  try{localStorage.setItem(storage,JSON.stringify(s));tell('บันทึกในเครื่องแล้ว ♡')}catch{tell('บันทึกร่างไม่ได้')}
 }
 useEffect(()=>{if(tab===0)shift(i<4?0:3)},[tab])
 useEffect(()=>{if(shelf.current)shelf.current.scrollTop=0},[tab])
 const sample=<span key={repeat+'-'+i+'-'+a.speed+'-'+a.text} className="phrase155" data-pale={pale} data-long={a.text.length>8} data-fx={effect[0]}>{a.on?a.text:'ปิดเอฟเฟกต์'}</span>
 return <section className="music155" data-open={open} data-motion={moving} style={style}>
 <style>{font.headCss}</style>
 <div className="cab155">
 <header><button aria-label="กลับสมุดสติ๊กเกอร์" onClick={()=>go('#/sticker-box')}>‹ <span>สมุดสติ๊กเกอร์</span></button><h1>ห้องออกแบบเสียง</h1><button className="ruby" disabled={!pack} onClick={save}>บันทึก</button></header>
 <div className="name155"><input aria-label="ชื่อผลงาน" maxLength={60} value={s.name} onChange={e=>patch({name:e.target.value})}/><button aria-label="ย้อนกลับ" disabled={!history.length} onClick={()=>restore(true)}>↶</button><button aria-label="ทำซ้ำ" disabled={!next.length} onClick={()=>restore(false)}>↷</button></div>
 <div className="stage155">
 <div className="set155">
 <img className="ju" alt="" src={art+'ju.webp'}/>
 <img key={'goat'+repeat} className="goat" alt="" src={art+'goat.webp'}/>
 <div className="box155" ref={box}>
 <img className="mirror" alt="" data-part="" loading="eager" src={part('mirror')}/>
 <img className="base" alt="" data-part="" loading="eager" src={part('base')}/>
 <img className="lid" alt="" data-part="" loading="eager" src={part('lid')}/>
 <div className="inside155" aria-hidden="true">
 <div className="drum"><img alt="" data-part="" loading="eager" src={part('drum')}/></div>
 <img className="doll" alt="" data-part="" loading="eager" src={part('doll')}/>
 {['♪','♫','♬','♪'].map((n,j)=><i key={j} aria-hidden="true" style={{left:[4,34,76,92][j]+'%',animationDelay:.84+j*.52+'s'}}>{n}</i>)}
 </div>
 <button disabled={pending} key={'key'+repeat} className="key" aria-label="หมุนกุญแจ" onClick={wind}><img alt="" src={art+'key.webp'}/></button>
 <div className="plaque155" data-heart={i===2&&a.on&&a.text.length<8}>{sample}</div>
 {open&&<div className="play155 face155"><button onClick={playAgain}>↻ เล่นซ้ำ</button><button onClick={()=>lift(false)}>ปิดกล่อง</button></div>}
 </div>
 </div>
 {!open&&<div className="play155" aria-live="polite">
 {pending?<button onClick={()=>queue(false)}>กำลังโหลด · ยกเลิก</button>:
 <button className="ruby" onClick={wind}><img alt="" width="24" src="/juju-v155/key.webp"/> {ready==='failed'?'โหลดรูปไม่สำเร็จ · ลองอีกครั้ง':'ไขลานเปิดกล่อง'}</button>}
 </div>}
 </div>
 <nav aria-label="เครื่องมือเสียง">{['เอฟเฟกต์','ข้อความ','จังหวะ','ธีม','รับโค้ด'].map((t,j)=><button key={t} aria-pressed={tab===j} onClick={()=>change(j)}>{t}</button>)}</nav>
 <div className="drawer155" ref={shelf}>
 <div className="pane155" key={tab}>
 {tab===0&&<>
 <div className="choose155"><button aria-label="เอฟเฟกต์ก่อนหน้า" disabled={!row} onClick={()=>shift(0)}>‹</button>เลือกเอฟเฟกต์ <small>{i+1} / 7</small><button aria-label="เอฟเฟกต์ถัดไป" disabled={!!row} onClick={()=>shift(3)}>›</button></div>
 <div className="cards155" key={row}>{effects91.map(([id,label],j)=>j>=row&&j<row+4&&<button key={id} aria-pressed={i===j} onClick={()=>{pick(j);replay(r=>r+1);show(false);tell('')}}>
 <img alt="" src={icons[j]}/><span>{label}{!s.items[j].on?' · ปิด':''}</span></button>)}</div></>}
 {tab===1&&<>
 <label>{effect[1]} <input aria-label="วลีตัวอย่าง" value={a.text} maxLength={80} onChange={e=>edit({text:e.target.value})}/></label>
 <label>สีข้อความ · {a.color}<input type="color" value={a.color} onChange={e=>edit({color:e.target.value})}/></label>
 <label>ขนาด {a.size} px<input type="range" min="12" max="28" value={a.size} onChange={e=>edit({size:+e.target.value})}/></label>
 <Fonts103 value={s.font} set={font=>patch({font})}/></>}
 {tab===2&&<>
 <h2>♫　{effect[1]}　♫</h2>
 <div className="row155">ระยะเวลาต่อจังหวะ <output>{a.speed} ms</output>
 <label><input type="checkbox" checked={moving} disabled={s.still} onChange={()=>edit({motion:!a.motion})}/>เคลื่อนไหว</label></div>
 <label>เร็ว<input aria-label="ระยะเวลาต่อจังหวะ" type="range" min="60" max="2000" step="10" disabled={!moving} value={a.speed} onChange={e=>edit({speed:+e.target.value})}/>ช้า</label>
 <label><input type="checkbox" checked={s.still} onChange={()=>patch({still:!s.still})}/> ปิดการเคลื่อนไหวทั้งชุด</label></>}
 {tab===3&&<><h2>โทนสีทั้งชุด</h2><div className="row155">{tones91.map(([label,...colors],n)=><button key={label} onClick={()=>{patch({items:s.items.map((x,j)=>({...x,color:colors[j]}))});day(n===2);show(true)}}>{label}<div>{colors.map(c=><span key={c} style={{color:c}}>●</span>)}</div></button>)}</div></>}
 {tab===4&&<>
 <div className="row155">เลือกส่งออก {s.items.filter(x=>x.on).length} / 7 <button onClick={()=>go('#/vault')}>ตู้ของฉัน ›</button></div>
 <div className="row155">{effects91.map(([id,label],j)=><label key={id}><input type="checkbox" checked={s.items[j].on} onChange={()=>patch({items:s.items.map((t,n)=>j===n?{...t,on:!t.on}:t)})}/>{label}</label>)}</div>
 {a.on&&pack&&<label><input aria-label="แท็กตัวอย่าง" readOnly value={tag}/><button onClick={()=>copy(tag)}>คัดลอกแท็ก</button></label>}
 <label>Prefix<input className="field" value={s.prefix} maxLength={10} onChange={e=>patch({prefix:e.target.value})}/></label>
 <label>ความถี่ในพรอมต์<select className="field" value={s.frequency} onChange={e=>patch({frequency:+e.target.value})}>{frequency91.map((v,n)=><option key={v} value={n}>{v}</option>)}</select></label>
 {pack&&<details open><summary>พรอมต์กำกับ Sound FX</summary>
 <textarea className="field" rows={7} readOnly value={pack.prompt}/>
 <button className="btn-glass" onClick={()=>copy(pack.prompt)}>คัดลอกพรอมต์</button>
 <small>ถ้ารวมชิ้นงานในตู้ ให้ใช้ Master Prompt ของชุดเพื่อให้ชื่อแท็กตรงกับ Prefix ล่าสุด</small></details>}
 </>}
 {(tab===3||tab===4)&&<>
 <div className="row155"><button onClick={()=>show(!all)}>{all?'ดูชิ้นเดียว':'ดูทั้งหมด'}</button><button onClick={()=>replay(repeat+1)}>↻ เล่นซ้ำ</button><button onClick={()=>day(!light)}>{light?'☾ มืด':'☀ สว่าง'}</button></div>
 {pack&&<iframe title="ตัวอย่าง Sound FX" sandbox="" referrerPolicy="no-referrer" key={repeat} srcDoc={doc}/>}</>}
 </div></div>
 <footer><button disabled={!pack} onClick={()=>{if(pack)try{vault.save({slot:'dialog',pack});tell('เก็บในหมวดบทพูดแล้ว ♡')}catch(e){tell((e as Error).message)}}}>เก็บเข้าตู้</button>
 <button className="ruby" disabled={!pack} onClick={()=>pack&&downloadRubiiStylePackJson(pack,pack.name)}>ส่งออก JSON</button></footer>
 <small role="status">{result.error||msg||saved}{pack&&!msg&&' · เอฟเฟกต์ข้อความ ไม่มีเสียงจริง'}</small>
 </div></section>
}
