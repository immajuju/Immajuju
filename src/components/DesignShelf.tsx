import React,{useState,useRef} from 'react';
import {deleteDesign,dnaLooks,readPalette,readDesigns,writeDesign,type DesignKit,type DesignRecipe} from '../utils/designKit';

export function DNA({apply}:{apply:(kit:Partial<DesignKit>)=>void}){
 const [colors,setColors]=useState<string[]>([]);
 const [message,setMessage]=useState('');
 const counter=useRef(0);
 return <div className="mi-stack">
  <label className="mi-upload">✦ เลือกรูปตัวละคร
   <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={async e=>{
     const file=e.target.files?.[0];if(!file)return;
     e.target.value='';
     const n=++counter.current;setMessage('กำลังอ่านสี…');setColors([]);
     try{
       const result=await readPalette(file);
       if(counter.current===n){setColors(result);setMessage('เลือกโทนด้านล่างเพื่อใช้สีและคู่ฟอนต์')}
     }catch(error){if(counter.current===n)setMessage(error instanceof Error && error.name==='Error'?error.message:'อ่านรูปไม่ได้ ลองใช้ JPG หรือ PNG')}
   }}/>
  </label>
  <small>อ่านสีในเครื่อง ไม่อัปโหลดรูป · สูงสุด 16 MB</small>
  <output aria-live="polite">{message}</output>
  {!!colors.length&&<>
    <div className="mi-swatches">{colors.map(h=><span key={h}><i style={{background:h}}/>{h}</span>)}</div>
    {dnaLooks(colors).map(({name,...kit})=><button type="button" className="mi-look" key={name} onClick={()=>apply(kit)}>
      <span>{name}<small>{kit.heading} + {kit.body}</small></span>
      <span className="mi-swatches">{kit.palette.map((h,i)=><i key={i} style={{background:h}}/>)}</span>
    </button>)}
  </>}
 </div>
}

export function DesignShelf({current,load,invalid}:{current:Omit<DesignRecipe,'name'|'id'>;load:(row:DesignRecipe)=>void;invalid?:boolean}){
 const [rows,setRows]=useState(readDesigns);
 const [name,setName]=useState('');
 const [msg,setMsg]=useState('');
 return <div className="mi-stack">
   <small>เปิดในงานเดิมเพื่อแก้ต่อ หรือใช้สี ฟอนต์ และเอฟเฟกต์กับงานอื่น รูปพื้นหลังที่เป็นลิงก์จะติดไปด้วย</small>
   <div className="mi-line">
    <input aria-label="ชื่อสูตรกลาง" value={name} placeholder="ชื่อสูตร เช่น ชา · รุ่งสาง" maxLength={60} onChange={e=>setName(e.target.value)}/>
    <button type="button" disabled={invalid||!name.trim()} onClick={()=>{
     try{setRows(writeDesign({...current,name:name.trim()}));setMsg('บันทึกไว้ในเบราว์เซอร์นี้แล้ว');setName('')}
     catch{setMsg('บันทึกไม่ได้ ลองตรวจพื้นที่ว่างในเครื่อง')}
    }}>บันทึก</button>
   </div>
   <output aria-live="polite">{msg}</output>
   {rows.map(row=><div className="mi-line" key={row.id}>
    <button type="button" className="mi-look" onClick={()=>{load(row);setMsg('ใช้สูตร '+row.name+' แล้ว')}}>
      <span>{row.name}<small>{row.source===current.source&&row.edits?'เปิดงานนี้':'ใช้ธีม'} · {row.source}</small></span>
      <span className="mi-swatches">{row.kit.palette.slice(0,3).map((h,i)=><i key={i} style={{background:h}}/>)}</span>
    </button>
    <button type="button" aria-label={'ลบสูตร '+row.name} onClick={()=>{
      if(confirm('ลบสูตร '+row.name+' จากเครื่องนี้?'))try{setRows(deleteDesign(row.id));setMsg('ลบแล้ว')}catch{setMsg('ลบไม่ได้')}
    }}>ลบ</button>
   </div>)}
 </div>
}
