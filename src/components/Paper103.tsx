import React,{useState} from 'react';
import {soundFonts} from '../utils/sound91';
import {generateFontCss} from '../data/fonts';
import {BG_PATTERN_THEMES} from '../data/bgPatternThemes';
import {borders101} from '../data/status101';
import {animations103,image103,type Paper103} from '../utils/paper103';

export function Fonts103({value,set}:{value:string;set:(v:string)=>void}){
 const [open,toggle]=useState(false),[q,search]=useState(''),[count,more]=useState(12);
 const chosen=soundFonts.find(f=>f.id===value);
 const list=soundFonts.filter(f=>(f.label+' '+f.family).toLowerCase().includes(q.trim().toLowerCase()));
 const page=list.slice(0,count);
 return <details className="paper103" onToggle={e=>toggle(e.currentTarget.open)}>
 <summary>ฟอนต์ · {chosen?.label}</summary>
 {open&&<><input className="field" aria-label="ค้นหาฟอนต์" placeholder="ค้นหาชื่อฟอนต์" value={q} onChange={e=>{search(e.target.value);more(12)}}/>
 <div className="fonts103">{page.map(f=><button className="btn-glass" type="button" key={f.id} aria-pressed={value===f.id} onClick={()=>set(f.id)}>
 <style>{generateFontCss(f).headCss}</style><small>{f.id===value?'✓ ':''}{f.label}</small>
 <span style={{fontFamily:"'"+f.family+"', "+f.fallback,fontSize:19+(f.sizeBoost||0),fontWeight:400}}>{f.lang==='en'?'Rainy night':f.lang==='th'?'ฟังเสียงฝนด้วยกัน':'ฟังเสียงฝน · Rain'}</span></button>)}</div>
 {!page.length&&<small>ไม่พบฟอนต์ที่ค้นหา</small>}
 {count<list.length&&<button className="btn-glass" onClick={()=>more(count+12)}>ดูเพิ่ม · เหลือ {list.length-count}</button>}</>}
 </details>
}
export function Image103({url,set,label}:{url:string;set:(v:string)=>void;label:string}){
 const [result,mark]=useState('');
 let valid=true;try{image103(url)}catch{valid=false}
 return <label>{label}<input className="field" type="url" maxLength={500} value={url} placeholder="https://…" onChange={e=>{set(e.target.value.trim());mark('')}}/>
 {url&&(valid?<><button type="button" className="btn-glass" onClick={()=>mark('load')}>ตรวจรูป</button>
 {result==='load'&&<img hidden referrerPolicy="no-referrer" src={url} onLoad={()=>mark('ok')} onError={()=>mark('bad')}/>}
 <small role="status">{result==='ok'?'โหลดภาพได้ในเบราว์เซอร์นี้':result==='bad'?'โหลดไม่สำเร็จ ภาพอาจไม่ขึ้นใน Rubii':result==='load'?'กำลังตรวจภาพ…':''}</small></>:<small role="alert">ภาพอาจไม่ขึ้น ใช้ลิงก์ HTTPS โดยตรง ไม่มีพารามิเตอร์</small>)}</label>
}
export function PaperEditor({a,set,event=false}:{a:Paper103;set:(v:Paper103)=>void;event?:boolean}){
 const patch=(x:Partial<Paper103>)=>set({...a,...x});
 function range(k:keyof Paper103,title:string,min:number,max:number){
 return <label>{title} · {k==='leading'?a.leading/10:a[k]}<input type="range" min={min} max={max} value={Number(a[k])} onChange={e=>patch({[k]:+e.target.value})}/></label>}
 return <>
 <Fonts103 value={a.font} set={font=>patch({font})}/>
 <details className="paper103"><summary>สีและพื้นหลัง</summary>
 <div className="inks103">{(['ink','accent','bg','edge'] as const).map((k,i)=><label key={k}>{['เนื้อหา','หัวข้อ','พื้น','ขอบ'][i]}<input type="color" value={a[k]} onChange={e=>patch({[k]:e.target.value})}/></label>)}</div>
 <label>ลายพื้นหลัง<select className="field" value={a.pattern} onChange={e=>patch({pattern:e.target.value,opacity:Math.min(a.opacity,75)})}><option value="">ไม่มีลาย</option>{BG_PATTERN_THEMES.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
 <Image103 label="ภาพพื้นหลัง" url={a.background} set={background=>patch({background})}/>
 {range('opacity','ความทึบของสีพื้น (%)',0,100)}
 <button className="btn-glass" onClick={()=>patch({background:'',pattern:'',opacity:0})}>พื้นหลังใส</button>
 </details>
 <details className="paper103"><summary>ตัวอักษรและระยะห่าง</summary>
 {range('titleSize','ขนาดหัวข้อ',12,30)}{range('size','ขนาดเนื้อหา',11,24)}{range('leading','ระยะบรรทัด',12,24)}{range('padding','ระยะขอบใน',4,30)}
 <label>จัดข้อความ<select className="field" value={a.align} onChange={e=>patch({align:e.target.value})}>{['left','center','right'].map((v,i)=><option key={v} value={v}>{['ซ้าย','กลาง','ขวา'][i]}</option>)}</select></label>
 {!event&&<label><input type="checkbox" checked={a.divider} onChange={()=>patch({divider:!a.divider})}/> เส้นคั่นแต่ละบันทึก</label>}</details>
 <details className="paper103"><summary>กรอบ เงา และการเคลื่อนไหว</summary>
 <label>เส้นกรอบ<select className="field" value={a.border} onChange={e=>patch({border:+e.target.value,width:Math.max(a.width,+e.target.value===2?3:1)})}>{['ไม่มี','เส้นเดี่ยว','เส้นคู่','แถบข้าง',...borders101.map(b=>b.label)].map((x,i)=><option key={i} value={i}>{x}</option>)}</select></label>
 {!!a.border&&range('width','ความหนา',a.border===2?3:1,8)}{range('radius','มุมโค้ง',0,40)}{range('shadow','เงา',0,28)}
 <label>ดุ๊กดิ๊ก<select className="field" value={a.motion} onChange={e=>patch({motion:+e.target.value})}>{['ปิด',...animations103].map((t,i)=><option key={i} value={i}>{t}</option>)}</select></label>
 {!!a.motion&&range('speed','ระยะเวลา (มิลลิวินาที)',600,5000)}</details>
 <details className="paper103"><summary>รูปภาพในการ์ด</summary>
 <Image103 label="ภาพประกอบ" url={a.photo} set={photo=>patch({photo})}/>
 <label>ตำแหน่ง<select className="field" value={a.position} onChange={e=>patch({position:+e.target.value})}><option value="0">ใต้ชื่อการ์ด</option><option value="1">ท้ายการ์ด</option></select></label>
 {range('height','ความสูงภาพ',60,320)}<small>ลิงก์รูปจะติดไปกับไฟล์ที่ส่งออก</small></details>
 </>
}
