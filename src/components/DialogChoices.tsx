import React,{useMemo,useState} from 'react';
import {FONTS,filterFonts,FONT_CATEGORIES,generateFontCss,getFontById,type FontCategory,type FontLang} from '../data/fonts';
import {choicesFor} from '../data/dialogPresets';
import {motions,trimStyle} from '../utils/dialogInk';
import {frames,type Voice,type Speaker} from '../utils/dialogStudio';
import {HslControls} from './HslControls';

type Props={side:Speaker;v:Voice;edit:(p:Partial<Voice>)=>void};
const sets={character:choicesFor('character'),user:choicesFor('user')};
const thumbnails=Object.entries(sets).map(([k,items])=>items.map(({id,style})=>
  '.jd-page .dv-swatch.'+k+'-'+id+'{'+trimStyle(style.variant!,style.tint!,k==='user')+'}').join('')).join('');

export function Library({v,side,edit,npc}:Props&{npc?:boolean}){
 const [filter,category]=useState(0);
 const [page,turn]=useState(0);
 const [term,query]=useState('');
 const items=sets[side].filter(p=>(filter===0||(filter===1)===(p.frame!=='inline'))&&
   (p.title+' '+p.start+p.end+' '+frames[p.frame]+' '+p.id).toLowerCase().includes(term.trim().toLowerCase()));
 const last=Math.max(0,Math.ceil(items.length/6)-1);
 const i=Math.min(page,last);
 const selected=sets[side].find(p=>Object.entries(p.style).every(([k,value])=>JSON.stringify(v[k as keyof Voice])===JSON.stringify(value)));
 return <div className="dv-library">
   <style>{thumbnails}</style>
   <div className="dv-heading"><strong>คลัง {npc?'NPC':side==='user'?'User':'Char'}</strong><span>{selected?'✓ '+selected.title:'ปรับเอง'}</span></div>
   <div className="dv-filter">{['ทั้งหมด 200','มีกล่อง 100','ไม่มีกล่อง 100'].map((n,j)=><button key={n} aria-pressed={j===filter} onClick={()=>{category(j);turn(0)}}>{n}</button>)}</div>
   <div className="dv-navigate">
    <input className="field" type="search" aria-label="ค้นหาแบบ" placeholder="ชื่อ เลข หรืออีโมจิ" value={term} onChange={e=>{query(e.target.value);turn(0)}}/>
    <button aria-label="หน้าก่อน" disabled={!i} onClick={()=>turn(i-1)}>‹</button>
    <span>{items.length?i+1:0}/{items.length?last+1:0}</span>
    <button aria-label="หน้าถัดไป" disabled={i>=last} onClick={()=>turn(i+1)}>›</button>
   </div>
   {items.length===0?<small>ไม่เจอแบบที่ค้นหา ลองล้างคำค้นหรือสลับหมวดนะ</small>:
   <div className="dv-grid">{items.slice(i*6,i*6+6).map(p=>{
    const {frame,style}=p, tint=style.tint!,ink=p.colors[0],right=side==='user';
    return <button key={p.id} type="button" className="dv-tile" aria-pressed={selected?.id===p.id} onClick={()=>edit(p.style)}>
     <span className={'dv-sample '+(right?'dv-right':'')} aria-hidden="true">
      <span className={'dv-swatch '+side+'-'+p.id+' dv-'+frame} style={{color:ink,borderColor:tint,backgroundColor:frame==='inline'?'transparent':tint+'33'}}>
       {p.start}<span style={{fontStyle:style.italic?'italic':'normal',fontWeight:style.weight,textShadow:style.look===1?'0 0 7px '+tint:'none',borderBottom:style.look===3?'2px solid '+tint:'none',backgroundColor:style.look===2?tint+'77':undefined}}>สวัสดี</span>{p.end}
      </span>
     </span>
     <span className="dv-title"><span>{String(p.id).padStart(2,'0')}</span>{p.title}{selected?.id===p.id?' ✓':''}</span>
     <span className="dv-band" style={{background:p.colors.length>1?'linear-gradient(90deg,'+p.colors.join(',')+')':ink}}/>
    </button>
   })}</div>}
   <small>แตะแบบเพื่อใช้สี ลาย ฟอนต์ และคำตกแต่ง แก้ข้อความเองได้ที่ “ตกแต่ง”</small>
 </div>
}

const palettes={character:['#ffe4a6','#d5baff','#9fefff'],user:['#aeffda','#ffdc98','#ffabc7']};
export function Palette({side,v,edit}:Props){
 const colors=[v.ink,...v.extra];
 const setCount=(n:number)=>edit({extra:palettes[side].slice(0,n-1).map((c,i)=>v.extra[i]||c),motion:n===1?0:v.motion});
 const setStop=(i:number,c:string)=>i===0?edit({ink:c}):edit({extra:v.extra.map((x,j)=>i===j+1?c:x)});
 return <>
  <div className="dv-heading"><strong>สีตัวอักษร</strong><span>{colors.length===1?'สีเดียว':'ไล่เฉด '+colors.length+' สี'}</span></div>
  <div className="dv-filter">{[1,2,3,4].map(n=><button key={n} aria-pressed={colors.length===n} onClick={()=>setCount(n)}>{n} สี</button>)}</div>
  <div className="dv-band" style={{background:colors.length===1?v.ink:'linear-gradient(90deg,'+colors.join(',')+')'}}/>
  <div className="dv-stops">{colors.map((col,i)=><label key={i}>
    <input aria-label={'สีตัวอักษร '+(i+1)} value={col} type="color" onChange={e=>setStop(i,e.target.value)}/><output>{col}</output>
   </label>)}</div>
  <details><summary>ปรับเฉดละเอียดด้วย HSL</summary>{colors.map((col,i)=><HslControls key={side+i} name={'สีที่ '+(i+1)} color={col} change={c=>setStop(i,c)}/>)}</details>
  <div className="dv-heading"><strong>สีวิ่ง</strong><span>10 แบบ</span></div>
  {colors.length===1&&<small>เลือกทิศทางแล้วระบบจะเพิ่มสีที่สองให้เลย</small>}
  <div className="dv-flow">{['ปิด',...motions.map(m=>m[0])].map((label,i)=><button key={i} aria-pressed={i===v.motion} onClick={()=>edit({motion:i,...(i&&colors.length===1?{extra:[palettes[side][0]]}:{})})}>{label}</button>)}</div>
  {v.motion!==0&&<label>เวลาต่อรอบ · {v.speed} วินาที<input type="range" min={1} max={12} step={.5} value={v.speed} onChange={e=>edit({speed:+e.target.value})}/></label>}
  <label className="jd-color"><input type="color" value={v.tint} onChange={e=>edit({tint:e.target.value})}/>สีกรอบและเอฟเฟกต์<output>{v.tint}</output></label>
  <HslControls key={side} name="สีกรอบ" color={v.tint} change={c=>edit({tint:c})}/>
 </>
}

export function FontLibrary({v,edit,active}:{v:Voice;edit:Props['edit'];active:boolean}){
 const [term,query]=useState('');
 const [lang,language]=useState<FontLang|'all'>('all');
 const [cat,category]=useState<FontCategory|'all'>('all');
 const [limit,more]=useState(24);
 const matches=useMemo(()=>filterFonts({search:term,category:cat,lang}),[term,cat,lang]);
 const list=useMemo(()=>matches.slice(0,limit),[matches,limit]);
 // Only add sources for rows in the open picker. Keep @imports above @font-face.
 const sheet=useMemo(()=>list.map(f=>generateFontCss(f).headCss).sort((a,b)=>Number(b.startsWith('@import'))-Number(a.startsWith('@import'))).join('\n'),[list]);
 const chosen=getFontById(v.font);
 return <div className="dv-library">
  {active&&<style>{sheet}</style>}
  <div className="dv-heading"><strong>ฟอนต์ที่เลือก</strong><span>{chosen?.label}</span></div>
  <input className="field" aria-label="ค้นหาฟอนต์" type="search" placeholder="ชื่อฟอนต์ไทยหรืออังกฤษ" value={term} onChange={e=>{query(e.target.value);more(24)}}/>
  <div className="dv-filter">{(['all','th','en'] as const).map((l,i)=><button key={l} aria-pressed={lang===l} onClick={()=>{language(l);more(24)}}>{['ทั้งหมด','ไทย','อังกฤษ'][i]}</button>)}</div>
  <label>หมวดฟอนต์<select className="field" value={cat} onChange={e=>{category(e.target.value as typeof cat);more(24)}}>{FONT_CATEGORIES.map(a=><option key={a.id} value={a.id}>{a.label}</option>)}</select></label>
  <small>พบ {matches.length} จาก {FONTS.length} ฟอนต์ · ตัวอย่างใช้ฟอนต์จริงเมื่อโหลดสำเร็จ</small>
  <div className="dv-fonts">{list.map(f=><button key={f.id} type="button" aria-pressed={v.font===f.id} onClick={()=>edit({font:f.id})}>
   <span>{f.label} {v.font===f.id?'✓':''}</span>
   <span lang={f.lang==='en'?'en':'th'} style={{fontFamily:"'"+f.family+"', "+f.fallback,fontSize:19+(f.sizeBoost||0),fontWeight:400}}>{f.lang==='en'?'Moonlight, my love':f.lang==='th'?'คืนนี้พระจันทร์สวยจัง':'คิดถึงนะ · Moonlight'}</span>
  </button>)}</div>
  {list.length<matches.length&&<button className="btn-glass" onClick={()=>more(limit+24)}>ดูฟอนต์เพิ่มอีก {Math.min(24,matches.length-limit)} แบบ</button>}
 </div>
}
