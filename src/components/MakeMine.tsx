import { useTypingViewport, LiveFrame, SizeButtons, type DeskMode } from './EditDesk';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import type { CodeEntry } from '../data/seedData';
import {FONTS} from '../data/fonts';
import {imageLink,mapPalette,type DesignKit} from '../utils/designKit';
import {compileMine,emptyDraft,mineFields,mineProblem,type MineDraft} from '../utils/makeMine';
import {DNA,DesignShelf} from './DesignShelf';

function MobileFrame({doc,width}:{doc:string;width:number}){
 const ref=useRef<HTMLDivElement>(null);
 const [size,setSize]=useState([300,220]);
 useEffect(()=>{
   const ro=new ResizeObserver(([e])=>setSize([e.contentRect.width,e.contentRect.height]));
   ro.observe(ref.current!);return ()=>ro.disconnect();
 },[]);
 const scale=Math.min(1,Math.max(1,size[0])/width);
 return <div ref={ref} className="mi-screen">
   <LiveFrame title="ตัวอย่าง Make It Mine" doc={doc}
    style={{width,height:Math.floor(size[1]/scale),transform:'scale('+scale+')',left:Math.max(0,(size[0]-width)/2)}}/>
 </div>
}
type Props={initialTab?:number;code:CodeEntry;initial?:MineDraft;preview:(code:CodeEntry,mode:'dark'|'light')=>string;onClose:()=>void;onApply:(draft?:MineDraft)=>void};
const tabs=['ดูดสี','สีและฟอนต์','รูปและคำ','เอฟเฟกต์','สูตรกลาง'];
export function MakeMine({code,initial,preview,onClose,onApply,initialTab=0}:Props){
 const dialog=useRef<HTMLDialogElement>(null);
 useTypingViewport(dialog);
 const [draft,setDraft]=useState(initial||emptyDraft);
 const {kit,edits}=draft;
 const [tab,setTab]=useState(initialTab);
 const [mode,setMode]=useState<'dark'|'light'>('dark');
 const [width,setWidth]=useState(390);
 const [before,setBefore]=useState(false);
 const [size,setSize]=useState<DeskMode>('split');
 const expanded=size==='large';
 const scrolls=useRef<number[]>([]);
 React.useLayoutEffect(()=>{
   const pane=dialog.current?.querySelector('.mi-scroll');
   if(pane)pane.scrollTop=scrolls.current[tab]||0;
 },[tab,expanded]);
 const [search,setSearch]=useState('');
 const [notice,setNotice]=useState('');
 const [version,setVersion]=useState(0);
 const fields=useMemo(()=>mineFields(code),[code]);
 const result=useMemo(()=>compileMine(code,draft),[code,draft]);
 const invalidImage=[kit.artwork,...Object.values(edits.images)].some(v=>v&&!imageLink(v));
 const problem=mineProblem(result);
 const error=invalidImage?'ตรวจลิงก์รูป ใช้ URL ที่ขึ้นต้นด้วย https://':problem?'พบคำสั่งที่ไม่ผ่านกฎ Rubii ในงานนี้ · '+problem:'';
 const doc=useMemo(()=>preview(before?code:result,mode),[before,code,result,mode,preview]);
 useEffect(()=>{
   const el=dialog.current!;el.showModal();
   const old=document.body.style.overflow;document.body.style.overflow='hidden';
   return()=>{el.close();document.body.style.overflow=old};
 },[]);
 const colors=fields.colors.map(x=>x.hex);
 const palette=colors.map(c=>edits.colors[c]||c);
 const adjust=(patch:Partial<DesignKit>)=>{setBefore(false);setDraft({...draft,kit:{...kit,...patch}})};
 const change=(group:keyof typeof edits,key:string,value:string)=>{
   const map={...edits[group]};
   if(!value||value===key)delete map[key];else map[key]=value;
   setBefore(false);
   setDraft({kit:group==='colors'?{...kit,palette:colors.map(c=>map[c]||c)}:kit,edits:{...edits,[group]:map}});
 };
 const applyKit=(next:Partial<DesignKit>)=>{
   setBefore(false);
   const mapped=next.palette?.length?mapPalette(colors,next.palette):{};
   setDraft({kit:{...kit,...next},edits:{...edits,colors:mapped}});
   setNotice('ใช้ธีมแล้ว ปรับสีและฟอนต์ต่อได้');
 };
 const editGroup=(group:keyof typeof edits)=>{
   setBefore(false);setDraft({kit:group==='colors'?{...kit,palette:[]}:kit,edits:{...edits,[group]:{}}});
 };
 const slider=(key:'opacity'|'radius'|'glow'|'seconds',label:string,max:number,unit:string,min=0,step=1)=>
  <label className="mi-slider">{label} <output>{kit[key]===null?'เดิม':kit[key]+unit}</output>
   <input type="range" aria-label={label} min={min} max={max} step={step} value={kit[key]??0} onChange={e=>adjust({[key]:+e.target.value})}/>
  </label>;
 return <dialog className="mi-dialog" aria-label="แต่งเป็นของฉัน" ref={dialog} onCancel={onClose}>
  <header className="mi-line"><div><small>MAKE IT MINE ✦</small><h2>แต่งเป็นของฉัน</h2></div>
   <button type="button" onClick={onClose}>ปิด</button></header>
  <div className={'mi-work mi-'+size+(expanded?' mi-expanded':'')}>
   <section className="mi-stage">
    <div className="mi-widths" role="group" aria-label="ความกว้างพรีวิว">
     {[320,360,375,390,414,430,768,820].map(w=><button key={w} aria-pressed={width===w} onClick={()=>setWidth(w)}>{w}</button>)}
    </div>
    <MobileFrame key={version} doc={doc} width={width}/>
    <div className="mi-actions">
     <small>{width}px</small>
     <button onClick={()=>setMode(mode==='dark'?'light':'dark')}>{mode==='dark'?'☀ สว่าง':'☾ มืด'}</button>
     <button aria-pressed={before} onClick={()=>setBefore(!before)}>{before?'ดูที่แต่ง':'ดูต้นฉบับ'}</button>
     <button aria-label="เล่นใหม่" onClick={()=>setVersion(version+1)}>↻</button>
     <SizeButtons mode={size} change={v=>{
       if(!expanded)scrolls.current[tab]=dialog.current?.querySelector('.mi-scroll')?.scrollTop||0;
       setSize(v);
     }}/>
    </div>
   </section>
   <section className="mi-editor" hidden={expanded}>
    <div className="mi-tabs">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>{scrolls.current[tab]=dialog.current?.querySelector('.mi-scroll')?.scrollTop||0;setTab(i);setNotice('')}}>{t}</button>)}</div>
    <div className="mi-scroll">
     <div hidden={tab!==0}>
      <h3>Character DNA</h3>
      <DNA apply={applyKit}/><output aria-live="polite">{notice}</output>
     </div>
     {tab===1&&<div className="mi-stack">
      <div className="mi-line"><h3>สีที่พบ · {colors.length}</h3><button onClick={()=>editGroup('colors')}>คืนสีเดิม</button></div>
      <div className="mi-colors">{fields.colors.map(({hex,label},i)=>
       <label key={hex}><input type="color" aria-label={label} value={palette[i]} onChange={e=>change('colors',hex,e.target.value)}/>{palette[i]}</label>)}</div>
      {(['heading','body'] as const).map(key=><label key={key}>{key==='heading'?'ฟอนต์หัวข้อ':'ฟอนต์เนื้อหา'}
       <select value={kit[key]} onChange={e=>adjust({[key]:e.target.value})}><option value="">ตามต้นแบบ</option>
        {FONTS.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select>
      </label>)}
     </div>}
     {tab===2&&<div className="mi-stack">
      <div className="mi-line"><h3>รูปและ GIF · {fields.images.length}</h3><button onClick={()=>{editGroup('images');setDraft(d=>({...d,kit:{...d.kit,artwork:'',hideImages:false}}))}}>คืนรูปเดิม</button></div>
      {fields.images.length>0&&<label><input type="checkbox" checked={!!kit.hideImages} onChange={e=>adjust({hideImages:e.target.checked})}/> ซ่อนรูปและแกลเลอรี</label>}
      <label>ลิงก์พื้นหลัง<input type="url" placeholder="https://…" value={kit.artwork} onChange={e=>adjust({artwork:e.target.value.trim()})}/></label>
      {fields.images.map(({url,label})=><label key={url}>{label}<input type="url" placeholder={url} value={edits.images[url]??''} onChange={e=>change('images',url,e.target.value.trim())}/></label>)}
      <div className="mi-line"><h3>ข้อความ · {fields.texts.length}</h3><button onClick={()=>editGroup('texts')}>คืนข้อความ</button></div>
      {fields.texts.length>6&&<input type="search" placeholder="ค้นคำในต้นแบบ" value={search} onChange={e=>setSearch(e.target.value)}/>}
      {fields.texts.filter(t=>t.original.includes(search)).map(({original,label})=><label key={original}>{label}
       <textarea rows={2} placeholder={original} value={edits.texts[original]??''} onChange={e=>change('texts',original,e.target.value)}/></label>)}
      {!fields.texts.length&&<small>ไม่พบข้อความคงที่ที่แก้ได้ ข้อความจากบอทจะเปลี่ยนตามบทสนทนา</small>}
     </div>}
     {tab===3&&<div className="mi-stack">
      <div className="mi-line"><h3>การเคลื่อนไหว</h3><button onClick={()=>adjust({motion:'original',seconds:2,radius:null,opacity:100,glow:null})}>คืนเอฟเฟกต์</button></div>
      <select aria-label="แอนิเมชัน" value={kit.motion} onChange={e=>adjust({motion:e.target.value as DesignKit['motion']})}>
       {['original','none','float','pulse','jelly','flicker'].map((v,i)=><option key={v} value={v}>{['ตามต้นแบบ','ปิดการเคลื่อนไหว','ลอยเบา ๆ','เงาชีพจร','เด้งนุ่ม','กะพริบ'][i]}</option>)}
      </select>
      {!['none','original'].includes(kit.motion)&&slider('seconds','เวลาต่อรอบ',4,' วิ',.8,.1)}
      {slider('radius','ความมน',32,'px')}{slider('glow','แสงฟุ้ง',36,'px')}{slider('opacity','ความทึบทั้งชิ้น',100,'%',35)}
     </div>}
     <div hidden={tab!==4}><DesignShelf current={{source:code.slug,kit:{...kit,palette:kit.palette.length?kit.palette:palette},edits}} invalid={!!error} load={r=>{
       if(r.source===code.slug&&r.edits){setDraft({kit:r.kit,edits:r.edits});setBefore(false)}
       else applyKit({...r.kit,hideImages:false})
     }}/></div>
    </div>
   </section>
  </div>
  {error&&<small role="alert">{error}</small>}
  <footer className="mi-line">
   <button onClick={()=>{setDraft(emptyDraft);setNotice('');setBefore(false)}}>คืนค่าทั้งหมด</button>
   <button className="mi-primary" disabled={!!error} onClick={()=>onApply(draft===emptyDraft?undefined:draft)}>ใช้กับโค้ดนี้ →</button>
  </footer>
 </dialog>
}
