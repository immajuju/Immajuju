import React,{useMemo,useState} from 'react';
import {EditDesk} from './EditDesk';
import {HslControls} from './HslControls';
import {FONTS} from '../data/fonts';
import {downloadRubiiStylePackJson,type RubiiStylePackV1} from '../utils/rubiiStylePack';
import {adaptMarks,chatDoc,initialPair,linkedStyle,looks,makeDialog,marks,samples,speakers,type Speaker,type Voice} from '../utils/dialogStudio';

type Go=(path:string)=>void;
const title={character:'Char · บอท',user:'User · ผู้เล่น'};
const planned=['Footer · ท้ายข้อความ','Sound FX · เอฟเฟกต์เสียง','Summary · สรุป 4–8 รอบ','NSFW · เนื้อหาเฉพาะ','Special · ปลดล็อกเควส'];
export function StudioMenu({go}:{go:Go}){
 return <section className="jd-menu">
  <header><small>IMMAJUJU　✧　STUDIO</small><h1 className="cute">ตู้สติ๊กเกอร์</h1><p>เลือกส่วนของแชตที่อยากแต่ง</p></header>
  <div className="jd-doors">
    <button onClick={()=>go('#/sticker-box/header')}><img src="/pearl/stickers.webp" alt=""/><span><small>HEADER</small><b>กล่องสถานะ</b>แต่งกล่องและสติ๊กเกอร์</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/dialog')}><img src="/pearl/wing.webp" alt=""/><span><small>CHAR + USER DIALOG</small><b>บทพูดอัตโนมัติ</b>แต่ง “คำพูด” และ 「บทสนทนา」</span><i>›</i></button>
  </div>
  <button className="btn-glass" onClick={()=>go('#/vault')}>👜 ตู้ของฉัน · เลือกชิ้นงานส่งออก</button>
  <details className="glass"><summary>ตู้ที่วางแผนไว้ · ยังไม่เปิดใช้งาน</summary>{planned.map(x=><p key={x}>{x}</p>)}</details>
 </section>
}

type Props={go:Go;save:(p:RubiiStylePackV1)=>void;notify:(msg:string,kind:'ok'|'err')=>void};
export function DialogStudio({go,save,notify}:Props){
 const [pair,setPair]=useState(initialPair);
 const [side,choose]=useState<Speaker>('character');
 const [room,setRoom]=useState(0);
 const [linked,sync]=useState(true);
 const [lines,write]=useState(samples);
 const [name,rename]=useState('เสียงของเรา');
 const [search,find]=useState('');
 const v=pair[side];
 const other=side==='user'?'character':'user';
 function edit(patch:Partial<Voice>){
   const next={...v,...patch};
   if(patch.mark!==undefined&&lines[side]===adaptMarks(samples[side],v.mark)){
     write({...lines,[side]:adaptMarks(samples[side],patch.mark)});
   }
   setPair({...pair,[side]:next,[other]:linked?linkedStyle(next,pair[other]):pair[other]});
 }
 const {pack,quota,error}=useMemo(()=>makeDialog(pair,name),[pair,name]);
 const doc=useMemo(()=>chatDoc(pack,lines,room),[pack,lines,room]);
 const controls=<div className="jd-switch">
   {speakers.map(k=><button key={k} aria-pressed={side===k} onClick={()=>{choose(k);find('')}}>{title[k]}</button>)}
   <button aria-pressed={linked} onClick={()=>{
     if(!linked)setPair({...pair,user:linkedStyle(pair.character,pair.user)});
     sync(!linked);
   }}>{linked?'🔗 ซิงก์อยู่':'แยกอิสระ'}</button>
 </div>;
 const fonts=FONTS.filter(f=>f.id===v.font||(f.label+' '+f.family).toLowerCase().includes(search.trim().toLowerCase()));
 const common=<label className="jd-check"><input type="checkbox" checked={v.enabled} disabled={!pair[other].enabled} onChange={e=>edit({enabled:e.target.checked})}/> เปิดใช้ฝั่ง {side==='user'?'User':'Char'}</label>;
 function copy(text:string){
   if(!navigator.clipboard){notify('เลือกข้อความในช่องเพื่อคัดลอก','err');return}
   navigator.clipboard.writeText(text).then(()=>notify('คัดลอกแล้ว','ok')).catch(()=>notify('เลือกข้อความในช่องเพื่อคัดลอก','err'));
 }
 return <div className="ju-sb-page jd-page">
  <div className="ju-sb-hero glass pearl">
    <h1 className="cute ju-sb-title">💬 Char + User Dialog</h1>
    <button className="btn-glass sm" onClick={()=>go('#/sticker-box')}>← เลือกตู้</button>
  </div>
  <EditDesk title="แต่งบทพูด" kind="sticker" tabs={['ลุค','สี','ฟอนต์','ลองพิมพ์','รับโค้ด']}
   bar={<div className="ed-options">{['กลางคืน','กลางวัน','วอลเปเปอร์'].map((x,i)=>
    <button key={x} aria-pressed={room===i} onClick={()=>setRoom(i)}>{x}</button>)}</div>}
   preview={<iframe title="พรีวิวบทสนทนา" sandbox="" referrerPolicy="no-referrer" srcDoc={doc}/>}>
   <section className="jd-form">{controls}
     <small>{linked?'ลุค ฟอนต์ และสัญลักษณ์เปลี่ยนพร้อมกัน สีและเครื่องหมายแยกฝั่ง':'แต่งแยกกันได้ · เปิดซิงก์เพื่อคัดลอกลุค Char ไป User'}</small>
     {common}
     <div className="jd-pills">{looks.map((x,i)=><button key={x} aria-pressed={v.look===i} onClick={()=>edit({look:i})}>{x}</button>)}</div>
     <label>จับคำพูดแบบไหน<select className="field" value={v.mark} onChange={e=>edit({mark:+e.target.value})}>{marks.map((s,i)=><option value={i} key={i}>{s}</option>)}</select></label>
     <div className="jd-two">{(['start','end'] as const).map(k=><label key={k}>{k==='start'?'สัญลักษณ์นำ':'สัญลักษณ์ท้าย'}<input className="field" maxLength={12} placeholder={k==='start'?'✦':'♡'} value={v[k]} onChange={e=>edit({[k]:e.target.value})}/></label>)}</div>
     <small>Display Regex จับเฉพาะคำพูดในบรรทัดเดียว เว้นเครื่องหมาย " ตรงและคำบรรยายไว้ตามเดิม</small>
     <button className="btn-glass sm" onClick={()=>{setPair(initialPair);sync(true);choose('character')}}>คืนลุคเริ่มต้นทั้งคู่</button>
   </section>
   <section className="jd-form">{controls}
     {!v.enabled&&common}
     <div className="jd-pills">{['โทนห้องมืด','โทนห้องสว่าง'].map((x,i)=><button key={i} onClick={()=>{
       const ink=i?(side==='character'?'#932351':'#234786'):initialPair[side].ink;edit({ink});
     }}>{x}</button>)}</div>
     {(['ink','tint'] as const).map((k,i)=>{const label=i?'สีเอฟเฟกต์':'สีตัวอักษร';return <div key={k}>
       <label className="jd-color"><input type="color" value={v[k]} onChange={e=>edit({[k]:e.target.value})}/>{label}<output>{v[k]}</output></label>
       <HslControls key={side+k} name={label} color={v[k]} change={c=>edit({[k]:c})}/>
     </div>})}
     {v.look===0?<small>ลุคหมึกใช้สีตัวอักษรอย่างเดียว</small>:<label>ความเข้มเอฟเฟกต์ · {v.strength}<input type="range" min="0" max="100" value={v.strength} onChange={e=>edit({strength:+e.target.value})}/></label>}
   </section>
   <section className="jd-form">{controls}
     {!v.enabled&&common}
     <small>คลัง {FONTS.length} ฟอนต์ · ใช้ {quota}/8 กฎฟอนต์</small>
     <input className="field" type="search" placeholder="ค้นหาฟอนต์ไทยหรืออังกฤษ" aria-label="ค้นหาฟอนต์" value={search} onChange={e=>find(e.target.value)}/>
     <label>ฟอนต์บทพูด<select className="field" value={v.font} onChange={e=>edit({font:e.target.value})}>{fonts.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
     <label>ขนาดพื้นฐาน · {v.size}px<input type="range" min="12" max="26" value={v.size} onChange={e=>edit({size:+e.target.value})}/></label>
     <div className="jd-pills">{[400,500,600,700].map(w=><button key={w} aria-pressed={v.weight===w} onClick={()=>edit({weight:w})}>{w}</button>)}
       <button aria-pressed={v.italic} onClick={()=>edit({italic:!v.italic})}>ตัวเอียง</button></div>
     {error&&<p role="alert">{error}</p>}
   </section>
   <section className="jd-form">
     {speakers.map(k=><label key={k}>{title[k]}{!pair[k].enabled?' · ปิดอยู่':''}
       <textarea className="field" rows={3} value={lines[k]} maxLength={2000} onChange={e=>write({...lines,[k]:e.target.value})}/></label>)}
     <div className="jd-pills">{['“…”','「…」'].map(x=><button key={x} onClick={()=>write({...lines,[side]:lines[side]+x[0]+'ลองพูดอีกครั้ง'+x[2]})}>เพิ่ม {x} ให้ {side==='character'?'Char':'User'}</button>)}</div>
     <small>ข้อความที่พิมพ์ใช้ลองในหน้านี้เท่านั้น ไฟล์และตู้ใช้บทสนทนาตัวอย่าง</small>
     <button className="btn-glass sm" onClick={()=>write({character:adaptMarks(samples.character,pair.character.mark),user:adaptMarks(samples.user,pair.user.mark)})}>คืนตัวอย่าง</button>
   </section>
   <section className="jd-form">
     <label>ชื่อชิ้นงาน<input className="field" value={name} maxLength={80} onChange={e=>rename(e.target.value)}/></label>
     <small>{pack.regex_rules.map(r=>r.target==='character'?'Char':'User').join(' + ')} · Display Regex · ฟอนต์ {quota}/8 กฎ</small>
     {error&&<p role="alert">{error}</p>}
     <button className="jelly" disabled={!!error} onClick={()=>save(pack)}>💾 เก็บเข้าตู้ของฉัน</button>
     <div className="jd-two"><button className="btn-glass sm" disabled={!!error} onClick={()=>{downloadRubiiStylePackJson(pack,pack.name);notify('สร้างไฟล์บทพูดแล้ว','ok')}}>ดาวน์โหลด .json</button>
     <button className="btn-glass sm" onClick={()=>go('#/vault')}>เปิดตู้ของฉัน →</button></div>
     <small>นำเข้าไฟล์ในสไตล์และ Regex ของ Rubii ได้เลย ไม่ต้องเพิ่ม Prompt หากมีตัวแต่งคำพูดเดิม ให้ปิดกฎที่จับคำพูดซ้ำกันก่อน</small>
     {!error&&<details><summary>ติดตั้งเอง · คัดลอกแยกช่อง</summary>
       {pack.regex_rules.map(r=><div key={r.target}><h3>{r.target} · Display</h3>
         {[r.expression,r.replacement].map((s,i)=><div key={i}><button className="btn-glass sm" onClick={()=>copy(s)}>คัดลอก {i?'Replacement':'Expression'}</button><textarea className="field" readOnly value={s}/></div>)}</div>)}
       <button className="btn-glass sm" onClick={()=>copy(pack.css)}>คัดลอก CSS กลาง</button><textarea className="field" readOnly value={pack.css}/>
     </details>}
   </section>
  </EditDesk>
 </div>
}
